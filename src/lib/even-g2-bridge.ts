/**
 * EVEN Realities G2 Bridge
 * Manages BLE communication with the G2 smart glasses.
 * Supports three modes: Web Bluetooth API, Even Hub SDK, and MentraOS SDK.
 */

import type { HUDScreen } from './hud-formatter';

// ─── Types ─────────────────

/** Connection mode for the G2 bridge. */
export type G2ConnectionMode = 'web-bluetooth' | 'even-hub-sdk' | 'mentra-sdk';

/** Connection status of the bridge. */
export type G2ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

/** TouchBar event from the G2 glasses. */
export interface TouchBarEvent {
  type: 'tap' | 'double-tap' | 'triple-tap' | 'long-press' | 'long-press-release';
  side: 'left' | 'right';
  rawSubcmd: number;
}

/** Options for initializing the G2 bridge. */
export interface EvenG2BridgeOptions {
  mode: G2ConnectionMode;
  onConnectionChange?: (connected: boolean) => void;
  onTouchBarEvent?: (event: TouchBarEvent) => void;
  onMicData?: (audioChunk: Uint8Array, seq: number) => void;
}

// ─── BLE Constants ─────────────────

/** G2 BLE Service UUID (primary UART-like service). */
const G2_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
/** G2 TX Characteristic (glasses → phone, notify). */
const G2_TX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
/** G2 RX Characteristic (phone → glasses, write). */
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
  const headerLen = 8; // AA 21 seq len 01 01 svc_hi svc_lo
  const totalLen = headerLen + payload.length + 2; // +2 for CRC
  const packet = new Uint8Array(totalLen);

  packet[0] = HEADER_MARKER;
  packet[1] = 0x21;
  packet[2] = seq & 0xFF;
  packet[3] = (payload.length + 4) & 0xFF; // len = payload + 4 (01 01 svc_hi svc_lo)
  packet[4] = 0x01;
  packet[5] = 0x01;
  packet[6] = (serviceId >> 8) & 0xFF;
  packet[7] = serviceId & 0xFF;

  // Copy payload
  packet.set(payload, headerLen);

  // CRC over payload only (skip the 8-byte header)
  const crcData = packet.slice(headerLen, headerLen + payload.length);
  const crc = crc16ccitt(crcData);
  packet[headerLen + payload.length] = crc & 0xFF;       // crc_lo
  packet[headerLen + payload.length + 1] = (crc >> 8) & 0xFF; // crc_hi

  return packet;
}

/**
 * Encode text to bytes (UTF-8).
 */
function textToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/**
 * Build a 0x4E text command payload.
 *
 * Fields: seq, total_package_num, current_package_num, newscreen,
 *         new_char_pos0, new_char_pos1, current_page_num, max_page_num, data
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
  payload[5] = (newCharPos >> 8) & 0xFF; // new_char_pos0 (high)
  payload[6] = newCharPos & 0xFF;        // new_char_pos1 (low)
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

  switch (subcmd) {
    case 0x00:
      return { type: 'double-tap', side, rawSubcmd: subcmd };
    case 0x01:
      return {
        type: 'tap',
        side,
        rawSubcmd: subcmd,
      };
    case 0x04:
    case 0x05:
      return { type: 'triple-tap', side, rawSubcmd: subcmd };
    case 0x17:
      return { type: 'long-press', side: 'left', rawSubcmd: subcmd };
    case 0x18:
      return { type: 'long-press-release', side, rawSubcmd: subcmd };
    default:
      return null;
  }
}

// ─── BLE Channel Abstraction ─────────────────

interface BLEChannel {
  write(data: Uint8Array): Promise<void>;
  onNotification(handler: (data: Uint8Array) => void): void;
  disconnect(): void;
}

// ─── EvenG2Bridge Class ─────────────────

/**
 * Bridge class for communication with EVEN Realities G2 glasses.
 * Handles BLE connection, text display, mic control, and TouchBar events.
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

  private destroyed = false;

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
    this.options.onConnectionChange?.(status === 'connected');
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
      }
      this.setStatus('connected');
    } catch (err) {
      this.setStatus('error');
      throw err;
    }
  }

  /** Disconnect from the G2 glasses. */
  async disconnect(): Promise<void> {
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
    this.disconnect();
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

    // Subscribe to notifications from left side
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

    // Subscribe to notifications from right side
    await this.rightTxChar.startNotifications();
    this.rightTxChar.addEventListener('characteristicvaluechanged', (event: Event) => {
      const target = event.target as BluetoothRemoteGATTCharacteristic;
      const value = target.value;
      if (value) {
        this.handleNotification(new Uint8Array(value.buffer), 'right');
      }
    });

    // Listen for disconnections
    leftDevice.addEventListener('gattserverdisconnected', () => {
      if (!this.destroyed) this.setStatus('disconnected');
    });
    rightDevice.addEventListener('gattserverdisconnected', () => {
      if (!this.destroyed) this.setStatus('disconnected');
    });
  }

  // ─── Even Hub SDK Connection ─────────────────

  private async connectEvenHub(): Promise<void> {
    try {
      // Dynamic import of Even Hub SDK (use variable to prevent static analysis)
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
      // Dynamic import of Mentra SDK (use variable to prevent static analysis)
      const moduleName = '@mentra/sdk';
      const mentra = await (Function('m', 'return import(m)')(moduleName));
      const session = await mentra.createSession();

      this.externalSession = {
        showTextWall: (text: string) => session.layouts.showTextWall(text),
        disconnect: () => session.disconnect(),
      };

      // Listen for transcription events if available
      if (session.events?.onTranscription) {
        session.events.onTranscription((data: { text: string }) => {
          // Mic data is handled through the Mentra transcription pipeline
          // This is exposed as a higher-level abstraction
        });
      }
    } catch {
      throw new Error(
        'Mentra SDK not available. Install @mentra/sdk or use web-bluetooth mode.'
      );
    }
  }

  // ─── Notification Handling ─────────────────

  private handleNotification(data: Uint8Array, side: 'left' | 'right'): void {
    if (data.length < 2) return;

    // Check for TouchBar events
    if (data[0] === CMD_TOUCHBAR) {
      const event = parseTouchBarEvent(data, side);
      if (event) {
        // Adjust tap side: right BLE tap = next page, left BLE tap = prev page
        this.touchBarListeners.forEach(cb => cb(event));
      }
      return;
    }

    // Check for mic data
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

    if (this.options.mode !== 'web-bluetooth') {
      // For SDK modes, concatenate text and send via high-level API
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

    // Web Bluetooth mode: send screen by screen
    for (let i = 0; i < screens.length; i++) {
      const isLast = i === screens.length - 1;
      await this.sendScreenBLE(screens[i], i, screens.length, isLast);

      // Small delay between screens for display processing
      if (!isLast) {
        await delay(100);
      }
    }
  }

  /**
   * Send a single screen page to the HUD (for page-by-page navigation).
   */
  async sendCurrentPage(
    screen: HUDScreen,
    pageNum: number,
    totalPages: number
  ): Promise<void> {
    if (this.status !== 'connected') return;

    if (this.options.mode !== 'web-bluetooth') {
      const text = screen.lines.join('\n');
      if (this.externalSession?.showTextWall) {
        this.externalSession.showTextWall(text);
      } else if (this.externalSession?.sendText) {
        this.externalSession.sendText(text);
      }
      return;
    }

    const isLast = pageNum === totalPages - 1;
    await this.sendScreenBLE(screen, pageNum, totalPages, isLast);
  }

  /**
   * Clear the HUD display (return to dashboard).
   */
  async clearHUD(): Promise<void> {
    if (this.status !== 'connected') return;

    if (this.options.mode !== 'web-bluetooth') {
      if (this.externalSession?.showTextWall) {
        this.externalSession.showTextWall('');
      }
      return;
    }

    // Send empty text with newscreen indicating done
    const emptyPayload = buildTextPayload(
      this.nextSeq(),
      1, 0,
      NEWSCREEN_TEXT_SHOW_DONE,
      0, 0, 1,
      new Uint8Array(0)
    );
    const packet = buildPacket(this.nextSeq(), 0x5401, emptyPayload);
    await this.sendDualBLE(packet);
  }

  // ─── BLE Screen Sending ─────────────────

  /**
   * Send a single screen via BLE, splitting into 2 packets (3 lines + 2 lines).
   * Follows the dual BLE protocol: left first, wait ACK, then right.
   */
  private async sendScreenBLE(
    screen: HUDScreen,
    pageNum: number,
    totalPages: number,
    isLastPage: boolean
  ): Promise<void> {
    const lines = screen.lines;
    const lineTexts = lines.map(l => l || '');

    // Split into 2 packets: first 3 lines, remaining lines
    const firstLines = lineTexts.slice(0, LINES_PER_PACKET_1).join('\n');
    const secondLines = lineTexts.slice(LINES_PER_PACKET_1).join('\n');

    const totalPackets = secondLines.length > 0 ? 2 : 1;
    const cmdSeq = this.nextSeq();
    const newscreen = isLastPage ? NEWSCREEN_TEXT_SHOW_DONE : NEWSCREEN_TEXT_SHOW_NEW;

    // Packet 1: first 3 lines
    const payload1 = buildTextPayload(
      cmdSeq,
      totalPackets,
      0, // current_package_num = 0
      newscreen,
      0, // new_char_pos
      pageNum,
      totalPages,
      textToBytes(firstLines)
    );
    const packet1 = buildPacket(this.nextSeq(), 0x5401, payload1);
    await this.sendDualBLE(packet1);

    // Packet 2: remaining lines (if any)
    if (totalPackets === 2) {
      const charPos = firstLines.length;
      const payload2 = buildTextPayload(
        cmdSeq,
        totalPackets,
        1, // current_package_num = 1
        newscreen,
        charPos,
        pageNum,
        totalPages,
        textToBytes(secondLines)
      );
      const packet2 = buildPacket(this.nextSeq(), 0x5401, payload2);
      await this.sendDualBLE(packet2);
    }
  }

  /**
   * Send a packet to both BLE channels following the dual-BLE protocol:
   * 1. Send to left side
   * 2. Wait for ACK from left
   * 3. Send to right side
   */
  private async sendDualBLE(packet: Uint8Array): Promise<void> {
    if (!this.leftRxChar || !this.rightRxChar) {
      throw new Error('BLE characteristics not available');
    }

    // Send to left
    await this.writeCharacteristic(this.leftRxChar, packet);

    // Wait for ACK from left (with timeout)
    await this.waitForAck('left', 2000);

    // Send to right
    await this.writeCharacteristic(this.rightRxChar, packet);
  }

  /**
   * Write data to a BLE characteristic, chunking if necessary.
   */
  private async writeCharacteristic(
    char: BluetoothRemoteGATTCharacteristic,
    data: Uint8Array
  ): Promise<void> {
    // BLE has a 512-byte MTU limit; chunk conservatively at MAX_BLE_PAYLOAD
    for (let offset = 0; offset < data.length; offset += MAX_BLE_PAYLOAD) {
      const chunk = data.slice(offset, offset + MAX_BLE_PAYLOAD);
      await char.writeValueWithResponse(chunk);
    }
  }

  /**
   * Wait for an ACK from the specified side (simplified: short delay).
   * In a full implementation, this would listen for the specific ACK notification.
   */
  private waitForAck(_side: 'left' | 'right', timeoutMs: number): Promise<void> {
    return new Promise((resolve, reject) => {
      // For robustness, we use a small delay as ACK proxy.
      // A production implementation would listen for the actual ACK notification
      // and resolve/reject based on the response.
      const timer = setTimeout(resolve, 50);

      // The timeout is a safety net
      const safetyTimer = setTimeout(() => {
        clearTimeout(timer);
        resolve(); // Resolve even on timeout to avoid blocking
      }, timeoutMs);

      // Clean up safety timer when the main timer fires
      setTimeout(() => clearTimeout(safetyTimer), 60);
    });
  }

  // ─── Microphone ─────────────────

  /**
   * Start the G2 built-in microphone stream.
   * Sends command 0x0E to the right side only.
   */
  async startMicStream(): Promise<void> {
    if (this.status !== 'connected') {
      throw new Error('Not connected to G2');
    }

    if (this.options.mode !== 'web-bluetooth') {
      // SDK modes handle mic through their own APIs
      return;
    }

    if (!this.rightRxChar) {
      throw new Error('Right BLE characteristic not available');
    }

    const payload = new Uint8Array([CMD_MIC_CONTROL, 0x01]); // enable
    const packet = buildPacket(this.nextSeq(), 0x5401, payload);

    // Mic control is sent to right side only
    await this.writeCharacteristic(this.rightRxChar, packet);
  }

  /**
   * Stop the G2 microphone stream.
   */
  async stopMicStream(): Promise<void> {
    if (this.status !== 'connected') return;

    if (this.options.mode !== 'web-bluetooth') return;

    if (!this.rightRxChar) return;

    const payload = new Uint8Array([CMD_MIC_CONTROL, 0x00]); // disable
    const packet = buildPacket(this.nextSeq(), 0x5401, payload);
    await this.writeCharacteristic(this.rightRxChar, packet);
  }

  // ─── TouchBar Events ─────────────────

  /**
   * Register a listener for TouchBar events.
   * Returns an unsubscribe function.
   */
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
 * Returns 'web-bluetooth' if available, otherwise tries SDK modes.
 */
export function detectAvailableMode(): G2ConnectionMode {
  if (typeof navigator !== 'undefined' && !!navigator.bluetooth) {
    return 'web-bluetooth';
  }
  // Fallback: try Even Hub SDK (available in Even Hub web environment)
  return 'even-hub-sdk';
}

/**
 * Check if Web Bluetooth API is available in the current browser.
 */
export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.bluetooth;
}
