/**
 * EVEN Realities G2 Bridge
 * Manages BLE communication with the G2 smart glasses.
 * Supports four modes: Web Bluetooth API, Even Hub SDK, MentraOS SDK, and Phone Relay.
 */

import type { HUDScreen } from './hud-formatter';

// ─── Web Bluetooth type shims (not in default lib.dom.d.ts) ─────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type BLEDevice = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type BLECharacteristic = any;

/** Helper to access navigator.bluetooth which is not in standard TS types. */
function getWebBluetooth(): any {
  return (navigator as any).bluetooth;
}

// ─── Types ─────────────────

/** Connection mode for the G2 bridge. */
export type G2ConnectionMode = 'web-bluetooth' | 'even-hub-sdk' | 'mentra-sdk' | 'relay';

/** Connection status of the bridge (includes 'reconnecting' for auto-reconnect). */
export type G2ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';

/** TouchBar event from the G2 glasses. */
export interface TouchBarEvent {
  type: 'tap' | 'double-tap' | 'triple-tap' | 'long-press' | 'long-press-release';
  side: 'left' | 'right';
  rawSubcmd: number;
  timestamp: number;
}

/** Options for the phone relay connection. */
export interface RelayOptions {
  strategy: 'websocket' | 'supabase-realtime' | 'phone-only';
  phoneIp?: string;
  phonePort?: number;
  supabaseChannel?: string;
  onRelayStatus?: (status: 'disconnected' | 'connecting' | 'connected' | 'error') => void;
}

/** Options for initializing the G2 bridge. */
export interface EvenG2BridgeOptions {
  mode: G2ConnectionMode;
  relayOptions?: RelayOptions;
  onConnectionChange?: (status: G2ConnectionStatus) => void;
  onTouchBarEvent?: (event: TouchBarEvent) => void;
  onMicData?: (audioChunk: Uint8Array, seq: number) => void;
  onError?: (error: Error) => void;
}

// ─── BLE Constants ─────────────────

/** G2 BLE Service UUID (primary UART-like service). */
const G2_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
/** G2 TX Characteristic (glasses -> phone, notify). */
const G2_TX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
/** G2 RX Characteristic (phone -> glasses, write). */
const G2_RX_CHAR_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';

/** Packet header marker. */
const HEADER_MARKER = 0xAA;

/** Command IDs. */
const CMD_TEXT = 0x4E;
const CMD_MIC_CONTROL = 0x0E;
const CMD_TOUCHBAR = 0xF5;
const CMD_MIC_DATA = 0xF1;

/** Newscreen status values. */
const NEWSCREEN_TEXT_SHOW_NEW = 0x71; // New content + Text Show mode
const NEWSCREEN_TEXT_SHOW_DONE = 0x41; // Last page + display done

/** CRC-16/CCITT polynomial and init. */
const CRC16_INIT = 0xFFFF;
const CRC16_POLY = 0x1021;

/** Max BLE payload per packet (conservative). */
const MAX_BLE_PAYLOAD = 180;

/** Lines per BLE packet for text sending (split screens into 2 packets: 3+2). */
const LINES_PER_PACKET_1 = 3;

/** Reconnection constants. */
const RECONNECT_MAX_ATTEMPTS = 5;
const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 30000;

/** Heartbeat interval in ms. */
const HEARTBEAT_INTERVAL_MS = 5000;

// ─── CRC Calculation ─────────────────

/**
 * Calculate CRC-16/CCITT over the given data.
 * Init: 0xFFFF, Polynomial: 0x1021, little-endian output.
 */
function crc16ccitt(data: Uint8Array): number {
  let crc = CRC16_INIT;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i] << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = ((crc << 1) ^ CRC16_POLY) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  return crc;
}

// ─── Packet Building ─────────────────

/**
 * Build a G2 BLE packet with the full header, service, payload, and CRC.
 *
 * Format: [AA] [21] [seq] [len] [01] [01] [svc_hi] [svc_lo] [payload...] [crc_lo] [crc_hi]
 */
function buildPacket(
  seq: number,
  serviceId: number,
  payload: Uint8Array
): Uint8Array {
  const headerLen = 8;
  const totalLen = headerLen + payload.length + 2;
  const packet = new Uint8Array(totalLen);

  packet[0] = HEADER_MARKER;
  packet[1] = 0x21;
  packet[2] = seq & 0xFF;
  packet[3] = (payload.length + 4) & 0xFF;
  packet[4] = 0x01;
  packet[5] = 0x01;
  packet[6] = (serviceId >> 8) & 0xFF;
  packet[7] = serviceId & 0xFF;

  packet.set(payload, headerLen);

  // CRC over payload only (skip the 8-byte header)
  const crcData = packet.slice(headerLen, headerLen + payload.length);
  const crc = crc16ccitt(crcData);
  packet[headerLen + payload.length] = crc & 0xFF;
  packet[headerLen + payload.length + 1] = (crc >> 8) & 0xFF;

  return packet;
}

/** Encode text to bytes (UTF-8). */
function textToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/**
 * Build a 0x4E text command payload.
 */
function buildTextPayload(
  cmdSeq: number,
  totalPackets: number,
  currentPacket: number,
  newscreen: number,
  newCharPos: number,
  pageNum: number,
  maxPages: number,
  textData: Uint8Array
): Uint8Array {
  const payload = new Uint8Array(9 + textData.length);
  payload[0] = CMD_TEXT;
  payload[1] = cmdSeq & 0xFF;
  payload[2] = totalPackets & 0xFF;
  payload[3] = currentPacket & 0xFF;
  payload[4] = newscreen & 0xFF;
  payload[5] = (newCharPos >> 8) & 0xFF;
  payload[6] = newCharPos & 0xFF;
  payload[7] = pageNum & 0xFF;
  payload[8] = maxPages & 0xFF;
  payload.set(textData, 9);
  return payload;
}

// ─── TouchBar Event Parsing ─────────────────

/**
 * Parse a TouchBar notification into a TouchBarEvent.
 */
function parseTouchBarEvent(data: Uint8Array, side: 'left' | 'right'): TouchBarEvent | null {
  if (data.length < 2 || data[0] !== CMD_TOUCHBAR) return null;
  const subcmd = data[1];

  const base = { side, rawSubcmd: subcmd, timestamp: Date.now() };

  switch (subcmd) {
    case 0x00:
      return { ...base, type: 'double-tap' };
    case 0x01:
      return { ...base, type: 'tap' };
    case 0x04:
    case 0x05:
      return { ...base, type: 'triple-tap' };
    case 0x17:
      return { ...base, type: 'long-press', side: 'left' };
    case 0x18:
      return { ...base, type: 'long-press-release' };
    default:
      return null;
  }
}

// ─── EvenG2Bridge Class ─────────────────

/**
 * Bridge class for communication with EVEN Realities G2 glasses.
 * Handles BLE connection, text display, mic control, TouchBar events,
 * and automatic reconnection with exponential backoff.
 */
export class EvenG2Bridge {
  private options: EvenG2BridgeOptions;
  private status: G2ConnectionStatus = 'disconnected';
  private seq: number = 0;
  private touchBarListeners: Array<(event: TouchBarEvent) => void> = [];

  // Web Bluetooth mode
  private leftDevice: BluetoothDevice | null = null;
  private rightDevice: BluetoothDevice | null = null;
  private leftRxChar: BluetoothRemoteGATTCharacteristic | null = null;
  private rightRxChar: BluetoothRemoteGATTCharacteristic | null = null;
  private leftTxChar: BluetoothRemoteGATTCharacteristic | null = null;
  private rightTxChar: BluetoothRemoteGATTCharacteristic | null = null;

  // Even Hub SDK / Mentra SDK mode
  private externalSession: {
    sendText?: (text: string) => void;
    showTextWall?: (text: string) => void;
    disconnect?: () => void;
  } | null = null;

  // Relay mode
  private relay: import('./even-g2-relay').EvenG2Relay | null = null;

  private destroyed = false;

  // Reconnection state
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  // Heartbeat
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  // Last sent screens for reconnection re-send
  private lastSentScreens: HUDScreen[] | null = null;
  private lastSentPage = 0;

  constructor(options: EvenG2BridgeOptions) {
    this.options = options;

    if (options.onTouchBarEvent) {
      this.touchBarListeners.push(options.onTouchBarEvent);
    }
  }

  /** Get the current connection status. */
  getConnectionStatus(): G2ConnectionStatus {
    return this.status;
  }

  /** Update status and notify listeners. */
  private setStatus(status: G2ConnectionStatus): void {
    this.status = status;
    this.options.onConnectionChange?.(status);
  }

  /** Get next sequence number (0-255 wrapping). */
  private nextSeq(): number {
    this.seq = (this.seq + 1) & 0xFF;
    return this.seq;
  }

  // ─── Connection ─────────────────

  /** Connect to the G2 glasses using the configured mode. */
  async connect(): Promise<void> {
    if (this.destroyed) throw new Error('Bridge has been destroyed');
    if (this.status === 'connected' || this.status === 'connecting') return;

    this.setStatus('connecting');

    try {
      switch (this.options.mode) {
        case 'web-bluetooth':
          await this.connectWebBluetooth();
          break;
        case 'even-hub-sdk':
          await this.connectEvenHub();
          break;
        case 'mentra-sdk':
          await this.connectMentra();
          break;
        case 'relay':
          await this.connectRelay();
          break;
      }
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      this.setStatus('connected');
    } catch (err) {
      this.setStatus('error');
      throw err;
    }
  }

  /** Disconnect from the G2 glasses. */
  async disconnect(): Promise<void> {
    this.stopReconnect();
    this.stopHeartbeat();

    try {
      if (this.options.mode === 'web-bluetooth') {
        this.leftDevice?.gatt?.disconnect();
        this.rightDevice?.gatt?.disconnect();
        this.leftDevice = null;
        this.rightDevice = null;
        this.leftRxChar = null;
        this.rightRxChar = null;
        this.leftTxChar = null;
        this.rightTxChar = null;
      } else if (this.options.mode === 'relay') {
        this.relay?.disconnect();
        this.relay = null;
      } else {
        this.externalSession?.disconnect?.();
        this.externalSession = null;
      }
    } finally {
      this.setStatus('disconnected');
    }
  }

  /** Destroy the bridge, cleaning up all resources. */
  destroy(): void {
    this.destroyed = true;
    this.touchBarListeners = [];
    this.stopReconnect();
    this.stopHeartbeat();
    this.disconnect();
  }

  // ─── Heartbeat ─────────────────

  private startHeartbeat(): void {
    this.stopHeartbeat();
    // Heartbeat keeps the connection alive; for Web Bluetooth this is a no-op ping
    this.heartbeatTimer = setInterval(() => {
      // Connection health check — if GATT is disconnected, trigger reconnect
      if (this.options.mode === 'web-bluetooth') {
        const leftConnected = this.leftDevice?.gatt?.connected ?? false;
        const rightConnected = this.rightDevice?.gatt?.connected ?? false;
        if (!leftConnected || !rightConnected) {
          if (this.status === 'connected') {
            this.handleDisconnection();
          }
        }
      }
    }, HEARTBEAT_INTERVAL_MS);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // ─── Auto-Reconnection ─────────────────

  private handleDisconnection(): void {
    if (this.destroyed) return;

    this.stopHeartbeat();

    if (this.reconnectAttempts < RECONNECT_MAX_ATTEMPTS) {
      this.setStatus('reconnecting');
      this.scheduleReconnect();
    } else {
      this.setStatus('error');
      this.options.onError?.(new Error('Max reconnection attempts reached'));
    }
  }

  private scheduleReconnect(): void {
    const delayMs = Math.min(
      RECONNECT_BASE_DELAY_MS * Math.pow(2, this.reconnectAttempts),
      RECONNECT_MAX_DELAY_MS
    );
    this.reconnectAttempts++;

    this.reconnectTimer = setTimeout(async () => {
      if (this.destroyed) return;

      try {
        // For Web Bluetooth, we can try to reconnect to known devices
        if (this.options.mode === 'web-bluetooth' && this.leftDevice?.gatt && this.rightDevice?.gatt) {
          await this.leftDevice.gatt.connect();
          await this.rightDevice.gatt.connect();
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.setStatus('connected');

          // Re-send last displayed screen
          if (this.lastSentScreens && this.lastSentScreens.length > 0) {
            const page = Math.min(this.lastSentPage, this.lastSentScreens.length - 1);
            await this.sendSingleScreen(this.lastSentScreens[page]);
          }
        } else {
          // For SDK modes or if devices are gone, try full reconnect
          await this.connect();
        }
      } catch {
        this.handleDisconnection();
      }
    }, delayMs);
  }

  private stopReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnectAttempts = 0;
  }

  // ─── Web Bluetooth Connection ─────────────────

  private async connectWebBluetooth(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.bluetooth) {
      throw new Error('Web Bluetooth API not available in this browser');
    }

    // Request left glasses
    const leftDevice = await navigator.bluetooth.requestDevice({
      filters: [{ services: [G2_SERVICE_UUID] }],
      optionalServices: [G2_SERVICE_UUID],
    });
    this.leftDevice = leftDevice;

    const leftServer = await leftDevice.gatt!.connect();
    const leftService = await leftServer.getPrimaryService(G2_SERVICE_UUID);
    this.leftRxChar = await leftService.getCharacteristic(G2_RX_CHAR_UUID);
    this.leftTxChar = await leftService.getCharacteristic(G2_TX_CHAR_UUID);

    await this.leftTxChar.startNotifications();
    this.leftTxChar.addEventListener('characteristicvaluechanged', (event: Event) => {
      const target = event.target as BluetoothRemoteGATTCharacteristic;
      const value = target.value;
      if (value) {
        this.handleNotification(new Uint8Array(value.buffer), 'left');
      }
    });

    // Request right glasses
    const rightDevice = await navigator.bluetooth.requestDevice({
      filters: [{ services: [G2_SERVICE_UUID] }],
      optionalServices: [G2_SERVICE_UUID],
    });
    this.rightDevice = rightDevice;

    const rightServer = await rightDevice.gatt!.connect();
    const rightService = await rightServer.getPrimaryService(G2_SERVICE_UUID);
    this.rightRxChar = await rightService.getCharacteristic(G2_RX_CHAR_UUID);
    this.rightTxChar = await rightService.getCharacteristic(G2_TX_CHAR_UUID);

    await this.rightTxChar.startNotifications();
    this.rightTxChar.addEventListener('characteristicvaluechanged', (event: Event) => {
      const target = event.target as BluetoothRemoteGATTCharacteristic;
      const value = target.value;
      if (value) {
        this.handleNotification(new Uint8Array(value.buffer), 'right');
      }
    });

    // Listen for disconnections — trigger auto-reconnect
    leftDevice.addEventListener('gattserverdisconnected', () => {
      if (!this.destroyed) this.handleDisconnection();
    });
    rightDevice.addEventListener('gattserverdisconnected', () => {
      if (!this.destroyed) this.handleDisconnection();
    });
  }

  // ─── Even Hub SDK Connection ─────────────────

  private async connectEvenHub(): Promise<void> {
    try {
      const moduleName = '@evenrealities/even_hub_sdk';
      const evenHub = await (Function('m', 'return import(m)')(moduleName));
      const session = await evenHub.connect();
      this.externalSession = {
        sendText: (text: string) => session.sendText(text),
        disconnect: () => session.disconnect(),
      };
    } catch {
      throw new Error(
        'Even Hub SDK not available. Install @evenrealities/even_hub_sdk or use web-bluetooth mode.'
      );
    }
  }

  // ─── Mentra SDK Connection ─────────────────

  private async connectMentra(): Promise<void> {
    try {
      const moduleName = '@mentra/sdk';
      const mentra = await (Function('m', 'return import(m)')(moduleName));
      const session = await mentra.createSession();

      this.externalSession = {
        showTextWall: (text: string) => session.layouts.showTextWall(text),
        disconnect: () => session.disconnect(),
      };

      if (session.events?.onTranscription) {
        session.events.onTranscription((_data: { text: string }) => {
          // Handled through Mentra's transcription pipeline
        });
      }
    } catch {
      throw new Error(
        'Mentra SDK not available. Install @mentra/sdk or use web-bluetooth mode.'
      );
    }
  }

  // ─── Phone Relay Connection ─────────────────

  private async connectRelay(): Promise<void> {
    const { EvenG2Relay } = await import('./even-g2-relay');
    const relayOpts = this.options.relayOptions ?? { strategy: 'supabase-realtime' as const };
    this.relay = new EvenG2Relay({
      ...relayOpts,
      onRelayStatus: (status) => {
        relayOpts.onRelayStatus?.(status);
        if (status === 'error') {
          this.handleDisconnection();
        }
      },
    });
    await this.relay.connect();
  }

  // ─── Notification Handling ─────────────────

  private handleNotification(data: Uint8Array, side: 'left' | 'right'): void {
    if (data.length < 2) return;

    if (data[0] === CMD_TOUCHBAR) {
      const event = parseTouchBarEvent(data, side);
      if (event) {
        this.touchBarListeners.forEach(cb => cb(event));
      }
      return;
    }

    if (data[0] === CMD_MIC_DATA && data.length > 2) {
      const seq = data[1];
      const audioChunk = data.slice(2);
      this.options.onMicData?.(audioChunk, seq);
      return;
    }
  }

  // ─── Display ─────────────────

  /**
   * Send an array of HUDScreens to the G2 display.
   * Implements the 0x4E protocol with dual BLE sequencing.
   */
  async sendToHUD(screens: HUDScreen[]): Promise<void> {
    if (this.status !== 'connected' || screens.length === 0) return;

    this.lastSentScreens = screens;
    this.lastSentPage = 0;

    if (this.options.mode === 'relay' && this.relay) {
      await this.relay.sendScreens(screens);
      return;
    }

    if (this.options.mode !== 'web-bluetooth') {
      const fullText = screens
        .map(s => s.lines.join('\n'))
        .join('\n---\n');

      if (this.externalSession?.showTextWall) {
        this.externalSession.showTextWall(fullText);
      } else if (this.externalSession?.sendText) {
        this.externalSession.sendText(fullText);
      }
      return;
    }

    for (let i = 0; i < screens.length; i++) {
      const isLast = i === screens.length - 1;
      await this.sendScreenBLE(screens[i], i, screens.length, isLast);
      if (!isLast) await delay(100);
    }
  }

  /**
   * Send a single screen to the HUD (for page-by-page navigation).
   */
  async sendSingleScreen(screen: HUDScreen): Promise<void> {
    if (this.status !== 'connected') return;

    this.lastSentPage = screen.pageNum;

    if (this.options.mode === 'relay' && this.relay) {
      await this.relay.sendSingleScreen(screen);
      return;
    }

    if (this.options.mode !== 'web-bluetooth') {
      const text = screen.lines.join('\n');
      if (this.externalSession?.showTextWall) {
        this.externalSession.showTextWall(text);
      } else if (this.externalSession?.sendText) {
        this.externalSession.sendText(text);
      }
      return;
    }

    const isLast = screen.pageNum === screen.totalPages - 1;
    await this.sendScreenBLE(screen, screen.pageNum, screen.totalPages, isLast);
  }

  /**
   * Clear the HUD display (return to dashboard).
   */
  async clearHUD(): Promise<void> {
    if (this.status !== 'connected') return;

    this.lastSentScreens = null;
    this.lastSentPage = 0;

    if (this.options.mode === 'relay' && this.relay) {
      await this.relay.clearHUD();
      return;
    }

    if (this.options.mode !== 'web-bluetooth') {
      if (this.externalSession?.showTextWall) {
        this.externalSession.showTextWall('');
      }
      return;
    }

    const emptyPayload = buildTextPayload(
      this.nextSeq(), 1, 0, NEWSCREEN_TEXT_SHOW_DONE, 0, 0, 1, new Uint8Array(0)
    );
    const packet = buildPacket(this.nextSeq(), 0x5401, emptyPayload);
    await this.sendDualBLE(packet);
  }

  // ─── BLE Screen Sending ─────────────────

  private async sendScreenBLE(
    screen: HUDScreen,
    pageNum: number,
    totalPages: number,
    isLastPage: boolean
  ): Promise<void> {
    const lineTexts = screen.lines.map(l => l || '');

    const firstLines = lineTexts.slice(0, LINES_PER_PACKET_1).join('\n');
    const secondLines = lineTexts.slice(LINES_PER_PACKET_1).join('\n');

    const totalPackets = secondLines.length > 0 ? 2 : 1;
    const cmdSeq = this.nextSeq();
    const newscreen = isLastPage ? NEWSCREEN_TEXT_SHOW_DONE : NEWSCREEN_TEXT_SHOW_NEW;

    const payload1 = buildTextPayload(
      cmdSeq, totalPackets, 0, newscreen, 0, pageNum, totalPages, textToBytes(firstLines)
    );
    const packet1 = buildPacket(this.nextSeq(), 0x5401, payload1);
    await this.sendDualBLE(packet1);

    if (totalPackets === 2) {
      const charPos = firstLines.length;
      const payload2 = buildTextPayload(
        cmdSeq, totalPackets, 1, newscreen, charPos, pageNum, totalPages, textToBytes(secondLines)
      );
      const packet2 = buildPacket(this.nextSeq(), 0x5401, payload2);
      await this.sendDualBLE(packet2);
    }
  }

  /**
   * Send a packet to both BLE channels: left first, wait ACK, then right.
   */
  private async sendDualBLE(packet: Uint8Array): Promise<void> {
    if (!this.leftRxChar || !this.rightRxChar) {
      throw new Error('BLE characteristics not available');
    }

    await this.writeCharacteristic(this.leftRxChar, packet);
    await this.waitForAck('left', 2000);
    await this.writeCharacteristic(this.rightRxChar, packet);
  }

  private async writeCharacteristic(
    char: BluetoothRemoteGATTCharacteristic,
    data: Uint8Array
  ): Promise<void> {
    for (let offset = 0; offset < data.length; offset += MAX_BLE_PAYLOAD) {
      const chunk = data.slice(offset, offset + MAX_BLE_PAYLOAD);
      await char.writeValueWithResponse(chunk);
    }
  }

  /**
   * Wait for an ACK from the specified side.
   * Listens for a 0xC9 success response on the TX characteristic.
   * Falls back to timeout if no ACK is received (degraded mode — don't block).
   */
  private waitForAck(side: 'left' | 'right', timeoutMs: number): Promise<void> {
    return new Promise((resolve) => {
      const txChar = side === 'left' ? this.leftTxChar : this.rightTxChar;
      if (!txChar) { resolve(); return; }

      let resolved = false;

      const onNotification = (event: Event) => {
        if (resolved) return;
        const target = event.target as BluetoothRemoteGATTCharacteristic;
        const value = target.value;
        if (value) {
          const data = new Uint8Array(value.buffer);
          // Check for ACK response (0xC9 = success)
          if (data.length >= 2 && data[1] === 0xC9) {
            resolved = true;
            txChar.removeEventListener('characteristicvaluechanged', onNotification);
            clearTimeout(timer);
            resolve();
          }
        }
      };

      txChar.addEventListener('characteristicvaluechanged', onNotification);

      const timer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          txChar.removeEventListener('characteristicvaluechanged', onNotification);
          // Timeout — resolve anyway (degraded mode, don't block sending)
          resolve();
        }
      }, timeoutMs);
    });
  }

  // ─── Microphone ─────────────────

  /** Start the G2 built-in microphone stream (right side only). */
  async startMicStream(): Promise<void> {
    if (this.status !== 'connected') {
      throw new Error('Not connected to G2');
    }

    if (this.options.mode !== 'web-bluetooth') return;

    if (!this.rightRxChar) {
      throw new Error('Right BLE characteristic not available');
    }

    const payload = new Uint8Array([CMD_MIC_CONTROL, 0x01]);
    const packet = buildPacket(this.nextSeq(), 0x5401, payload);
    await this.writeCharacteristic(this.rightRxChar, packet);
  }

  /** Stop the G2 microphone stream. */
  async stopMicStream(): Promise<void> {
    if (this.status !== 'connected') return;
    if (this.options.mode !== 'web-bluetooth') return;
    if (!this.rightRxChar) return;

    const payload = new Uint8Array([CMD_MIC_CONTROL, 0x00]);
    const packet = buildPacket(this.nextSeq(), 0x5401, payload);
    await this.writeCharacteristic(this.rightRxChar, packet);
  }

  // ─── TouchBar Events ─────────────────

  /** Register a listener for TouchBar events. Returns an unsubscribe function. */
  onTouchBarEvent(callback: (event: TouchBarEvent) => void): () => void {
    this.touchBarListeners.push(callback);
    return () => {
      this.touchBarListeners = this.touchBarListeners.filter(cb => cb !== callback);
    };
  }
}

// ─── Helpers ─────────────────

/** Simple async delay. */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Detect the best available connection mode.
 *
 * On mobile (Android/iOS) with Web Bluetooth → 'web-bluetooth'
 *   (the phone connects directly to G2 via BLE).
 * On desktop → 'relay' because the G2 is likely already connected
 *   to the phone and invisible in BLE (single-connection limitation).
 * Fallback → 'even-hub-sdk'.
 */
export function detectAvailableMode(): G2ConnectionMode {
  const isMobile = typeof navigator !== 'undefined'
    && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile && typeof navigator !== 'undefined' && !!navigator.bluetooth) {
    return 'web-bluetooth';
  }

  if (!isMobile && typeof navigator !== 'undefined') {
    return 'relay';
  }

  return 'even-hub-sdk';
}

/** Check if Web Bluetooth API is available in the current browser. */
export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.bluetooth;
}
