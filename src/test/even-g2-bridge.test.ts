import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EvenG2Bridge, isWebBluetoothSupported, detectAvailableMode } from '@/lib/even-g2-bridge';
import type { HUDScreen } from '@/lib/hud-formatter';

// ─── Mock Web Bluetooth ─────────────────

function createMockCharacteristic() {
  const listeners: Array<(event: { target: { value: { buffer: ArrayBuffer } } }) => void> = [];
  return {
    writeValueWithResponse: vi.fn().mockResolvedValue(undefined),
    startNotifications: vi.fn().mockResolvedValue(undefined),
    addEventListener: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (event === 'characteristicvaluechanged') {
        listeners.push(handler as (event: { target: { value: { buffer: ArrayBuffer } } }) => void);
      }
    }),
    removeEventListener: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (event === 'characteristicvaluechanged') {
        const idx = listeners.indexOf(handler as (event: { target: { value: { buffer: ArrayBuffer } } }) => void);
        if (idx >= 0) listeners.splice(idx, 1);
      }
    }),
    _listeners: listeners,
    _simulateNotification(data: Uint8Array) {
      const buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
      listeners.forEach(l => l({ target: { value: { buffer } } }));
    },
  };
}

function createMockBLEDevice(rxChar: ReturnType<typeof createMockCharacteristic>, txChar: ReturnType<typeof createMockCharacteristic>) {
  const disconnectListeners: Array<() => void> = [];
  return {
    gatt: {
      connected: true,
      connect: vi.fn().mockResolvedValue({
        getPrimaryService: vi.fn().mockResolvedValue({
          getCharacteristic: vi.fn((uuid: string) => {
            if (uuid.includes('0002')) return Promise.resolve(rxChar);
            return Promise.resolve(txChar);
          }),
        }),
      }),
      disconnect: vi.fn(),
    },
    addEventListener: vi.fn((event: string, handler: () => void) => {
      if (event === 'gattserverdisconnected') {
        disconnectListeners.push(handler);
      }
    }),
    _disconnectListeners: disconnectListeners,
  };
}

function setupMockBluetooth() {
  const leftRx = createMockCharacteristic();
  const leftTx = createMockCharacteristic();
  const rightRx = createMockCharacteristic();
  const rightTx = createMockCharacteristic();

  const leftDevice = createMockBLEDevice(leftRx, leftTx);
  const rightDevice = createMockBLEDevice(rightRx, rightTx);

  let callCount = 0;
  const mockBluetooth = {
    requestDevice: vi.fn(() => {
      callCount++;
      return Promise.resolve(callCount === 1 ? leftDevice : rightDevice);
    }),
  };

  Object.defineProperty(navigator, 'bluetooth', {
    value: mockBluetooth,
    writable: true,
    configurable: true,
  });

  return { leftRx, leftTx, rightRx, rightTx, leftDevice, rightDevice, mockBluetooth };
}

function makeScreen(overrides?: Partial<HUDScreen>): HUDScreen {
  return {
    lines: ['SDD 42 - Douleur', 'Thoracique aigue', 'Resume rapide', 'de la fiche', 'medicale'],
    pageNum: 0,
    totalPages: 1,
    title: 'SDD 42',
    section: 'resume',
    priority: 'high',
    ...overrides,
  };
}

// ─── Tests ─────────────────

describe('EvenG2Bridge', () => {
  beforeEach(() => {
    delete (navigator as unknown as Record<string, unknown>).bluetooth;
  });

  describe('isWebBluetoothSupported', () => {
    it('returns false when bluetooth not available', () => {
      expect(isWebBluetoothSupported()).toBe(false);
    });

    it('returns true when bluetooth is available', () => {
      Object.defineProperty(navigator, 'bluetooth', {
        value: {},
        writable: true,
        configurable: true,
      });
      expect(isWebBluetoothSupported()).toBe(true);
    });
  });

  describe('detectAvailableMode', () => {
    it('returns relay on desktop even with bluetooth (G2 single-connection BLE)', () => {
      Object.defineProperty(navigator, 'bluetooth', {
        value: {},
        writable: true,
        configurable: true,
      });
      // Desktop UA (no mobile) → relay mode because G2 is likely on phone
      expect(detectAvailableMode()).toBe('relay');
    });

    it('returns web-bluetooth on mobile with bluetooth', () => {
      Object.defineProperty(navigator, 'bluetooth', {
        value: {},
        writable: true,
        configurable: true,
      });
      // Simulate mobile UA
      const origUA = navigator.userAgent;
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36',
        writable: true,
        configurable: true,
      });
      expect(detectAvailableMode()).toBe('web-bluetooth');
      Object.defineProperty(navigator, 'userAgent', {
        value: origUA,
        writable: true,
        configurable: true,
      });
    });

    it('falls back to even-hub-sdk when bluetooth not available on mobile', () => {
      // No bluetooth + mobile-like but no BLE
      const origUA = navigator.userAgent;
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36',
        writable: true,
        configurable: true,
      });
      expect(detectAvailableMode()).toBe('even-hub-sdk');
      Object.defineProperty(navigator, 'userAgent', {
        value: origUA,
        writable: true,
        configurable: true,
      });
    });
  });

  describe('connection lifecycle', () => {
    it('starts in disconnected state', () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      expect(bridge.getConnectionStatus()).toBe('disconnected');
      bridge.destroy();
    });

    it('throws when connecting without Web Bluetooth', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await expect(bridge.connect()).rejects.toThrow('Web Bluetooth API not available');
      expect(bridge.getConnectionStatus()).toBe('error');
      bridge.destroy();
    });

    it('connects successfully with mock bluetooth', async () => {
      setupMockBluetooth();

      const onConnectionChange = vi.fn();
      const bridge = new EvenG2Bridge({
        mode: 'web-bluetooth',
        onConnectionChange,
      });

      await bridge.connect();
      expect(bridge.getConnectionStatus()).toBe('connected');
      expect(onConnectionChange).toHaveBeenCalledWith('connected');

      bridge.destroy();
    });

    it('disconnects and updates status', async () => {
      setupMockBluetooth();

      const onConnectionChange = vi.fn();
      const bridge = new EvenG2Bridge({
        mode: 'web-bluetooth',
        onConnectionChange,
      });

      await bridge.connect();
      await bridge.disconnect();

      expect(bridge.getConnectionStatus()).toBe('disconnected');
      expect(onConnectionChange).toHaveBeenCalledWith('disconnected');

      bridge.destroy();
    });

    it('throws after destroy', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      bridge.destroy();
      await expect(bridge.connect()).rejects.toThrow('Bridge has been destroyed');
    });
  });

  describe('sendToHUD', () => {
    it('does nothing when not connected', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      const screens = [makeScreen()];
      await bridge.sendToHUD(screens);
      bridge.destroy();
    });

    it('sends packets via dual BLE when connected', async () => {
      const { leftRx, rightRx } = setupMockBluetooth();

      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.connect();

      await bridge.sendToHUD([makeScreen()]);

      expect(leftRx.writeValueWithResponse).toHaveBeenCalled();
      expect(rightRx.writeValueWithResponse).toHaveBeenCalled();

      bridge.destroy();
    });

    it('sends left before right (dual BLE protocol)', async () => {
      const { leftRx, rightRx } = setupMockBluetooth();

      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.connect();

      const callOrder: string[] = [];
      leftRx.writeValueWithResponse.mockImplementation(() => {
        callOrder.push('left');
        return Promise.resolve();
      });
      rightRx.writeValueWithResponse.mockImplementation(() => {
        callOrder.push('right');
        return Promise.resolve();
      });

      await bridge.sendToHUD([makeScreen()]);

      const firstLeft = callOrder.indexOf('left');
      const firstRight = callOrder.indexOf('right');
      expect(firstLeft).toBeLessThan(firstRight);

      bridge.destroy();
    });
  });

  describe('sendSingleScreen', () => {
    it('does nothing when not connected', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.sendSingleScreen(makeScreen());
      bridge.destroy();
    });
  });

  describe('TouchBar events', () => {
    it('registers and unregisters listeners', () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      const callback = vi.fn();

      const unsubscribe = bridge.onTouchBarEvent(callback);
      expect(typeof unsubscribe).toBe('function');

      unsubscribe();
      bridge.destroy();
    });

    it('includes timestamp in touch events', async () => {
      const { leftTx } = setupMockBluetooth();

      const events: { timestamp: number }[] = [];
      const bridge = new EvenG2Bridge({
        mode: 'web-bluetooth',
        onTouchBarEvent: (event) => events.push(event),
      });

      await bridge.connect();

      // Simulate a TouchBar tap notification
      const tapData = new Uint8Array([0xF5, 0x01]);
      leftTx._simulateNotification(tapData);

      expect(events.length).toBe(1);
      expect(events[0].timestamp).toBeGreaterThan(0);

      bridge.destroy();
    });
  });

  describe('clearHUD', () => {
    it('does nothing when not connected', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.clearHUD();
      bridge.destroy();
    });
  });

  describe('mic control', () => {
    it('throws when not connected', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await expect(bridge.startMicStream()).rejects.toThrow('Not connected');
      bridge.destroy();
    });

    it('sends mic enable to right side only', async () => {
      const { leftRx, rightRx } = setupMockBluetooth();

      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.connect();

      leftRx.writeValueWithResponse.mockClear();
      rightRx.writeValueWithResponse.mockClear();

      await bridge.startMicStream();

      expect(rightRx.writeValueWithResponse).toHaveBeenCalled();
      expect(leftRx.writeValueWithResponse).not.toHaveBeenCalled();

      bridge.destroy();
    });
  });
});
