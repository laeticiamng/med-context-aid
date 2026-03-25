/**
 * EVEN G2 Phone Relay Bridge
 *
 * Sends HUD data to the G2 glasses via the phone as intermediary.
 * Solves the BLE single-connection limitation: when G2 is connected to
 * the phone, desktop browsers cannot see the glasses.
 *
 * Architecture:
 *   Desktop browser <-> WebSocket (LAN) or Supabase Realtime <-> Phone <-> BLE <-> G2
 *
 * Three strategies:
 *   A) websocket      — Phone runs a WebSocket server on LAN. Lowest latency.
 *   B) supabase-realtime — Both devices use a Supabase Realtime channel. Works across networks.
 *   C) phone-only     — MedContext runs on the phone directly. Desktop is monitoring dashboard.
 */

import type { HUDScreen } from './hud-formatter';
import type { RelayOptions } from './even-g2-bridge';

type RelayStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

const DEFAULT_WS_PORT = 8765;
const RECONNECT_DELAY_MS = 3000;
const HEARTBEAT_INTERVAL_MS = 10000;

export class EvenG2Relay {
  private options: RelayOptions;
  private status: RelayStatus = 'disconnected';
  private ws: WebSocket | null = null;
  private supabaseChannel: ReturnType<Awaited<typeof import('@/integrations/supabase/client')>['supabase']['channel']> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  constructor(options: RelayOptions) {
    this.options = options;
  }

  getStatus(): RelayStatus {
    return this.status;
  }

  private setStatus(status: RelayStatus): void {
    this.status = status;
    this.options.onRelayStatus?.(status);
  }

  // ─── Connect ─────────────────

  async connect(): Promise<void> {
    if (this.destroyed) throw new Error('Relay has been destroyed');
    if (this.status === 'connected' || this.status === 'connecting') return;

    this.setStatus('connecting');

    try {
      switch (this.options.strategy) {
        case 'websocket':
          await this.connectWebSocket();
          break;
        case 'supabase-realtime':
          await this.connectSupabaseRealtime();
          break;
        case 'phone-only':
          // Phone-only mode doesn't need a relay connection.
          // The phone runs MedContext directly and connects to G2 via BLE.
          break;
      }
      this.setStatus('connected');
      this.startHeartbeat();
    } catch (err) {
      this.setStatus('error');
      throw err;
    }
  }

  disconnect(): void {
    this.destroyed = true;
    this.stopHeartbeat();
    this.stopReconnect();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    if (this.supabaseChannel) {
      import('@/integrations/supabase/client').then(({ supabase }) => {
        if (this.supabaseChannel) {
          supabase.removeChannel(this.supabaseChannel);
          this.supabaseChannel = null;
        }
      });
    }

    this.setStatus('disconnected');
  }

  // ─── WebSocket Strategy ─────────────────

  private connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      const ip = this.options.phoneIp;
      const port = this.options.phonePort ?? DEFAULT_WS_PORT;

      if (!ip) {
        reject(new Error('Phone IP address is required for WebSocket relay'));
        return;
      }

      const url = `ws://${ip}:${port}`;
      this.ws = new WebSocket(url);

      const timeout = setTimeout(() => {
        if (this.ws?.readyState !== WebSocket.OPEN) {
          this.ws?.close();
          reject(new Error(`WebSocket connection timeout to ${url}`));
        }
      }, 5000);

      this.ws.onopen = () => {
        clearTimeout(timeout);
        resolve();
      };

      this.ws.onerror = () => {
        clearTimeout(timeout);
        reject(new Error(`Failed to connect to relay at ${url}`));
      };

      this.ws.onclose = () => {
        if (!this.destroyed && this.status === 'connected') {
          this.setStatus('error');
          this.scheduleReconnect();
        }
      };

      this.ws.onmessage = (event) => {
        this.handleRelayMessage(event.data);
      };
    });
  }

  // ─── Supabase Realtime Strategy ─────────────────

  private async connectSupabaseRealtime(): Promise<void> {
    const { supabase } = await import('@/integrations/supabase/client');
    const channelName = this.options.supabaseChannel ?? 'g2-relay-default';

    this.supabaseChannel = supabase.channel(channelName, {
      config: { broadcast: { self: false } },
    });

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Supabase Realtime channel subscription timeout'));
      }, 10000);

      this.supabaseChannel!
        .on('broadcast', { event: 'relay-ack' }, (payload) => {
          this.handleRelayMessage(JSON.stringify(payload));
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            clearTimeout(timeout);
            resolve();
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            clearTimeout(timeout);
            reject(new Error(`Supabase channel error: ${status}`));
          }
        });
    });
  }

  // ─── Sending Data ─────────────────

  async sendScreens(screens: HUDScreen[]): Promise<void> {
    if (this.status !== 'connected') return;
    await this.sendMessage({
      type: 'screens',
      data: screens,
      timestamp: Date.now(),
    });
  }

  async sendSingleScreen(screen: HUDScreen): Promise<void> {
    if (this.status !== 'connected') return;
    await this.sendMessage({
      type: 'single-screen',
      data: screen,
      timestamp: Date.now(),
    });
  }

  async clearHUD(): Promise<void> {
    if (this.status !== 'connected') return;
    await this.sendMessage({
      type: 'clear',
      timestamp: Date.now(),
    });
  }

  private async sendMessage(message: Record<string, unknown>): Promise<void> {
    const json = JSON.stringify(message);

    if (this.options.strategy === 'websocket' && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(json);
      return;
    }

    if (this.options.strategy === 'supabase-realtime' && this.supabaseChannel) {
      await this.supabaseChannel.send({
        type: 'broadcast',
        event: 'hud-update',
        payload: message,
      });
      return;
    }

    // phone-only: no-op, phone handles everything locally
  }

  // ─── Incoming Messages ─────────────────

  private handleRelayMessage(data: string): void {
    try {
      const msg = JSON.parse(data);
      // Handle ACK/status from the phone relay
      if (msg.type === 'status' && msg.connected === false) {
        this.setStatus('error');
      }
    } catch {
      // Ignore unparseable messages
    }
  }

  // ─── Heartbeat ─────────────────

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.options.strategy === 'websocket' && this.ws) {
        if (this.ws.readyState !== WebSocket.OPEN) {
          this.setStatus('error');
          this.scheduleReconnect();
          return;
        }
        this.ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      }
    }, HEARTBEAT_INTERVAL_MS);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // ─── Reconnection ─────────────────

  private scheduleReconnect(): void {
    if (this.destroyed) return;
    this.stopReconnect();
    this.reconnectTimer = setTimeout(async () => {
      if (this.destroyed) return;
      try {
        await this.connect();
      } catch {
        // Will retry via heartbeat
      }
    }, RECONNECT_DELAY_MS);
  }

  private stopReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
