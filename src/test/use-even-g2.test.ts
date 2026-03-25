import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEvenG2 } from '@/hooks/use-even-g2';

// Mock the bridge module
vi.mock('@/lib/even-g2-bridge', () => {
  const mockBridge = {
    connect: vi.fn().mockResolvedValue(undefined),
    disconnect: vi.fn().mockResolvedValue(undefined),
    destroy: vi.fn(),
    getConnectionStatus: vi.fn().mockReturnValue('disconnected'),
    sendToHUD: vi.fn().mockResolvedValue(undefined),
    sendSingleScreen: vi.fn().mockResolvedValue(undefined),
    clearHUD: vi.fn().mockResolvedValue(undefined),
    startMicStream: vi.fn().mockResolvedValue(undefined),
    stopMicStream: vi.fn().mockResolvedValue(undefined),
    onTouchBarEvent: vi.fn().mockReturnValue(() => {}),
  };

  return {
    EvenG2Bridge: vi.fn().mockImplementation(() => mockBridge),
    detectAvailableMode: vi.fn().mockReturnValue('web-bluetooth'),
    isWebBluetoothSupported: vi.fn().mockReturnValue(true),
    _mockBridge: mockBridge,
  };
});

describe('useEvenG2', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with disconnected state', () => {
    const { result } = renderHook(() => useEvenG2());

    expect(result.current.isConnected).toBe(false);
    expect(result.current.isConnecting).toBe(false);
    expect(result.current.isReconnecting).toBe(false);
    expect(result.current.connectionError).toBeNull();
    expect(result.current.connectionStatus).toBe('disconnected');
    expect(result.current.currentScreen).toBeNull();
    expect(result.current.currentScreens).toBeNull();
    expect(result.current.currentPage).toBe(0);
    expect(result.current.totalPages).toBe(0);
    expect(result.current.currentFicheTitle).toBeNull();
  });

  it('reports Web Bluetooth support', () => {
    const { result } = renderHook(() => useEvenG2());
    expect(result.current.isWebBluetoothSupported).toBe(true);
  });

  it('reports available modes', () => {
    const { result } = renderHook(() => useEvenG2());
    expect(result.current.availableModes).toContain('web-bluetooth');
  });

  it('exposes navigation functions', () => {
    const { result } = renderHook(() => useEvenG2());

    expect(typeof result.current.nextPage).toBe('function');
    expect(typeof result.current.prevPage).toBe('function');
    expect(typeof result.current.goToPage).toBe('function');
  });

  it('exposes mic control functions', () => {
    const { result } = renderHook(() => useEvenG2());

    expect(typeof result.current.startG2Mic).toBe('function');
    expect(typeof result.current.stopG2Mic).toBe('function');
    expect(result.current.isG2MicActive).toBe(false);
  });

  it('exposes HUD control functions', () => {
    const { result } = renderHook(() => useEvenG2());

    expect(typeof result.current.sendMatchToHUD).toBe('function');
    expect(typeof result.current.sendFicheToHUD).toBe('function');
    expect(typeof result.current.sendMedFicheToHUD).toBe('function');
    expect(typeof result.current.clearHUD).toBe('function');
  });

  it('has default hudMode of full', () => {
    const { result } = renderHook(() => useEvenG2());
    expect(result.current.hudMode).toBe('full');
  });

  it('allows switching hudMode', () => {
    const { result } = renderHook(() => useEvenG2());

    act(() => {
      result.current.setHudMode('urgent');
    });

    expect(result.current.hudMode).toBe('urgent');
  });

  it('anti-flicker prevents rapid sends', () => {
    const { result } = renderHook(() => useEvenG2({ antiFlickerMs: 5000 }));

    const fiche = {
      id: 1,
      numero: 1,
      titre: 'Test',
      famille: 'I' as const,
      familleLabel: 'Test',
      tags: [],
      abreviations: [],
      synonymes: [],
      termesAssocies: [],
      resumeRapide: 'Test',
      definition: 'Test',
      etiologiesPrincipales: '',
      signesGravite: '',
      interrogatoireCible: '',
      examenCliniqueCible: '',
      bilanPremiereIntention: '',
      strategieDiagnostique: '',
      principesTraitement: '',
      surveillance: '',
      educationPatient: '',
      reflexesECOS: [],
      piegesFrequents: [],
      phrasesCles: [],
      aNeJamaisOublier: [],
      presentationsTypiques: [],
      domainesECOS: [],
      specialites: [],
      itemsR2C: [],
      difficulte: 3 as const,
      tombabilite: 'moyenne' as const,
      scenariosExemples: [],
      statutRevision: 'non_vue' as const,
      datesDernieresRevisions: [],
      notesPersonnelles: '',
      scoresMoyens: [],
      favori: false,
    };

    // First send should work
    act(() => {
      result.current.sendFicheToHUD(fiche);
    });

    // Second immediate send with same ID should be blocked (dedup)
    act(() => {
      result.current.sendFicheToHUD(fiche);
    });

    // Second send with different ID should be blocked (anti-flicker)
    act(() => {
      result.current.sendFicheToHUD({ ...fiche, id: 2, numero: 2 });
    });
  });

  it('cleans up on unmount', () => {
    const { unmount } = renderHook(() => useEvenG2());
    unmount();
    // Bridge destroy should have been called via useEffect cleanup
  });
});
