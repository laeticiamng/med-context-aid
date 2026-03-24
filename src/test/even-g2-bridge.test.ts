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
    _listeners: listeners,
    _simulateNotification(data: Uint8Array) {
      const buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      listeners.forEach(l => l({ target: { value: { buffer } } }));
    },
  };
}

function createMockBLEDevice(rxChar: ReturnType<typeof createMockCharacteristic>, txChar: ReturnType<typeof createMockCharacteristic>) {
  const disconnectListeners: Array<() => void> = [];
  return {
    gatt: {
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

// ─── Tests ─────────────────

describe('EvenG2Bridge', () => {
  beforeEach(() => {
    // Reset bluetooth mock - delete the property entirely
    delete (navigator as Record<string, unknown>).bluetooth;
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
    it('returns web-bluetooth when available', () => {
      Object.defineProperty(navigator, 'bluetooth', {
        value: {},
        writable: true,
        configurable: true,
      });
      expect(detectAvailableMode()).toBe('web-bluetooth');
    });

    it('falls back to even-hub-sdk when bluetooth not available', () => {
      expect(detectAvailableMode()).toBe('even-hub-sdk');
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
      expect(onConnectionChange).toHaveBeenCalledWith(true);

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
      expect(onConnectionChange).toHaveBeenCalledWith(false);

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
      const screens: HUDScreen[] = [
        { lines: ['Test'], pageNum: 0, totalPages: 1, title: 'Test' },
      ];
      // Should not throw
      await bridge.sendToHUD(screens);
      bridge.destroy();
    });

    it('sends packets via dual BLE when connected', async () => {
      const { leftRx, rightRx } = setupMockBluetooth();

      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.connect();

      const screens: HUDScreen[] = [
        {
          lines: ['SDD 42 - Douleur', 'Thoracique aigue', 'Resume rapide', 'de la fiche', 'medicale'],
          pageNum: 0,
          totalPages: 1,
          title: 'SDD 42',
        },
      ];

      await bridge.sendToHUD(screens);

      // Both sides should have received data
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

      const screens: HUDScreen[] = [
        { lines: ['Test line'], pageNum: 0, totalPages: 1, title: 'Test' },
      ];

      await bridge.sendToHUD(screens);

      // Verify left was called before right
      const firstLeft = callOrder.indexOf('left');
      const firstRight = callOrder.indexOf('right');
      expect(firstLeft).toBeLessThan(firstRight);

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
  });

  describe('clearHUD', () => {
    it('does nothing when not connected', async () => {
      const bridge = new EvenG2Bridge({ mode: 'web-bluetooth' });
      await bridge.clearHUD(); // Should not throw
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

      // Reset call counts after connection
      leftRx.writeValueWithResponse.mockClear();
      rightRx.writeValueWithResponse.mockClear();

      await bridge.startMicStream();

      // Mic command should only go to right side
      expect(rightRx.writeValueWithResponse).toHaveBeenCalled();
      expect(leftRx.writeValueWithResponse).not.toHaveBeenCalled();

      bridge.destroy();
    });
  });
});
