/**
 * React hook for integrating EVEN Realities G2 glasses with MedContext.
 * Provides connection management, HUD display, navigation, mic control,
 * and urgency mode switching.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  EvenG2Bridge,
  detectAvailableMode,
  isWebBluetoothSupported,
  type G2ConnectionMode,
  type G2ConnectionStatus,
  type TouchBarEvent,
  type RelayOptions,
} from '@/lib/even-g2-bridge';
import {
  formatFicheSDD,
  formatMedFiche,
  formatUrgent,
  type HUDScreen,
  type HUDFormatterOptions,
} from '@/lib/hud-formatter';
import type { FicheSDD } from '@/lib/ecos-types';
import type { MedFiche } from '@/lib/db';
import type { MatchResult } from '@/lib/matching';

/** HUD display mode. */
export type HUDMode = 'full' | 'urgent';

/** Options for the useEvenG2 hook. */
export interface UseEvenG2Options {
  /** Automatically send fiche to HUD when a new match is detected (default true). */
  autoSendOnMatch: boolean;
  /** Anti-flicker delay in milliseconds (default 3000). */
  antiFlickerMs: number;
  /** Preferred connection mode. Auto-detected if not specified. */
  preferredMode?: G2ConnectionMode;
  /** Language for HUD formatting (default 'fr'). */
  language?: 'fr' | 'en' | 'de';
  /** HUD display mode (default 'full'). 'urgent' shows only critical sections. */
  hudMode?: HUDMode;
  /** Auto-page delay in ms. 0 = manual navigation only (default 0). */
  autoPageDelay?: number;
  /** Relay options for 'relay' connection mode. */
  relayOptions?: RelayOptions;
}

/** Return type of the useEvenG2 hook. */
export interface UseEvenG2Return {
  /** Whether the G2 is connected. */
  isConnected: boolean;
  /** Whether a connection attempt is in progress. */
  isConnecting: boolean;
  /** Whether a reconnection attempt is in progress. */
  isReconnecting: boolean;
  /** Connection error message, if any. */
  connectionError: string | null;
  /** Raw connection status. */
  connectionStatus: G2ConnectionStatus;
  /** Connect to the G2 glasses. */
  connect: () => Promise<void>;
  /** Disconnect from the G2 glasses. */
  disconnect: () => Promise<void>;

  /** All HUD screens for the current fiche. */
  currentScreens: HUDScreen[] | null;
  /** The currently displayed HUD screen. */
  currentScreen: HUDScreen | null;
  /** Current page index (0-based). */
  currentPage: number;
  /** Total number of pages for the current fiche. */
  totalPages: number;
  /** Title of the currently displayed fiche. */
  currentFicheTitle: string | null;

  /** Navigate to the next page. */
  nextPage: () => void;
  /** Navigate to the previous page. */
  prevPage: () => void;
  /** Navigate to a specific page. */
  goToPage: (page: number) => void;

  /** Send a MatchResult to the HUD. Determines fiche type and formats accordingly. */
  sendMatchToHUD: (match: MatchResult) => void;
  /** Send a FicheSDD to the HUD. */
  sendFicheToHUD: (fiche: FicheSDD) => void;
  /** Send a MedFiche to the HUD. */
  sendMedFicheToHUD: (fiche: MedFiche) => void;
  /** Clear the HUD display. */
  clearHUD: () => void;

  /** Whether the G2 built-in mic is active. */
  isG2MicActive: boolean;
  /** Start the G2 mic stream. */
  startG2Mic: () => Promise<void>;
  /** Stop the G2 mic stream. */
  stopG2Mic: () => Promise<void>;

  /** Current HUD mode ('full' or 'urgent'). */
  hudMode: HUDMode;
  /** Switch HUD display mode. */
  setHudMode: (mode: HUDMode) => void;

  /** Alias for sendMatchToHUD — used by ConsultationMode. */
  sendMatchToG2: (match: MatchResult) => void;
  /** Send a test screen to verify the HUD is working. */
  sendTestScreen: () => void;

  /** Whether Web Bluetooth is supported in this browser. */
  isWebBluetoothSupported: boolean;
  /** Available connection modes in the current environment. */
  availableModes: G2ConnectionMode[];
}

const DEFAULT_OPTIONS: UseEvenG2Options = {
  autoSendOnMatch: true,
  antiFlickerMs: 3000,
  language: 'fr',
  hudMode: 'full',
  autoPageDelay: 0,
};

/**
 * Hook for integrating EVEN G2 glasses into MedContext components.
 *
 * Features:
 * - Connection management with auto-reconnection
 * - HUD display with anti-flicker and dedup
 * - TouchBar navigation (tap right=next, tap left=prev, double-tap=clear, long-press=toggle mode)
 * - Urgency mode (only critical sections)
 * - Mic control
 */
export function useEvenG2(options?: Partial<UseEvenG2Options>): UseEvenG2Return {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Connection state
  const [connectionStatus, setConnectionStatus] = useState<G2ConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Display state
  const [screens, setScreens] = useState<HUDScreen[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [currentScreen, setCurrentScreen] = useState<HUDScreen | null>(null);
  const [currentFicheTitle, setCurrentFicheTitle] = useState<string | null>(null);

  // HUD mode
  const [hudMode, setHudModeState] = useState<HUDMode>(opts.hudMode || 'full');

  // Mic state
  const [isG2MicActive, setIsG2MicActive] = useState(false);

  // Refs
  const bridgeRef = useRef<EvenG2Bridge | null>(null);
  const lastSendTimeRef = useRef<number>(0);
  const lastFicheIdRef = useRef<number | null>(null);
  const screensRef = useRef<HUDScreen[]>([]);
  const hudModeRef = useRef<HUDMode>(hudMode);

  // Keep refs in sync
  screensRef.current = screens;
  hudModeRef.current = hudMode;

  // HUD formatter options
  const formatterOptions: Partial<HUDFormatterOptions> = {
    language: opts.language,
    stripEmoji: true,
  };

  // Detect available modes
  const availableModes: G2ConnectionMode[] = [];
  if (isWebBluetoothSupported()) availableModes.push('web-bluetooth');
  availableModes.push('relay', 'even-hub-sdk', 'mentra-sdk');

  // ─── Bridge lifecycle ─────────────────

  useEffect(() => {
    return () => {
      bridgeRef.current?.destroy();
      bridgeRef.current = null;
    };
  }, []);

  // ─── Connection ─────────────────

  const connect = useCallback(async () => {
    if (bridgeRef.current?.getConnectionStatus() === 'connected') return;

    setConnectionError(null);

    const mode = opts.preferredMode || detectAvailableMode();

    const bridge = new EvenG2Bridge({
      mode,
      relayOptions: opts.relayOptions,
      onConnectionChange: (status: G2ConnectionStatus) => {
        setConnectionStatus(status);
        if (status === 'disconnected' || status === 'error') {
          setIsG2MicActive(false);
        }
      },
      onTouchBarEvent: (event: TouchBarEvent) => {
        handleTouchBarEvent(event);
      },
      onMicData: (_audioChunk, _seq) => {
        // Audio chunks received but STT pipeline not yet integrated.
        // Future: send to Whisper/Deepgram and update transcript.
      },
      onError: (error: Error) => {
        setConnectionError(error.message);
      },
    });

    bridgeRef.current = bridge;
    setConnectionStatus('connecting');

    try {
      await bridge.connect();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      setConnectionError(message);
      setConnectionStatus('error');
    }
  }, [opts.preferredMode]);

  const disconnect = useCallback(async () => {
    if (bridgeRef.current) {
      await bridgeRef.current.disconnect();
      bridgeRef.current.destroy();
      bridgeRef.current = null;
    }
    setConnectionStatus('disconnected');
    setIsG2MicActive(false);
    setScreens([]);
    setCurrentPage(0);
    setCurrentScreen(null);
    setCurrentFicheTitle(null);
    lastFicheIdRef.current = null;
  }, []);

  // ─── TouchBar Navigation ─────────────────

  const handleTouchBarEvent = useCallback((event: TouchBarEvent) => {
    switch (event.type) {
      case 'tap':
        if (event.side === 'right') {
          navigateToPage(currentPage + 1);
        } else {
          navigateToPage(currentPage - 1);
        }
        break;
      case 'double-tap':
        clearHUDInternal();
        break;
      case 'long-press':
        // Long-press left toggles HUD mode
        if (event.side === 'left') {
          const newMode = hudModeRef.current === 'full' ? 'urgent' : 'full';
          setHudModeState(newMode);
        }
        break;
    }
  }, [currentPage]);

  // ─── HUD Mode ─────────────────

  const setHudMode = useCallback((mode: HUDMode) => {
    setHudModeState(mode);
  }, []);

  // ─── Page Navigation ─────────────────

  const navigateToPage = useCallback((page: number) => {
    const currentScreens = screensRef.current;
    if (currentScreens.length === 0) return;

    const clampedPage = Math.max(0, Math.min(page, currentScreens.length - 1));
    setCurrentPage(clampedPage);
    setCurrentScreen(currentScreens[clampedPage]);

    const bridge = bridgeRef.current;
    if (bridge?.getConnectionStatus() === 'connected') {
      bridge.sendSingleScreen(currentScreens[clampedPage]);
    }
  }, []);

  const nextPage = useCallback(() => {
    navigateToPage(currentPage + 1);
  }, [currentPage, navigateToPage]);

  const prevPage = useCallback(() => {
    navigateToPage(currentPage - 1);
  }, [currentPage, navigateToPage]);

  const goToPage = useCallback((page: number) => {
    navigateToPage(page);
  }, [navigateToPage]);

  // ─── HUD Display ─────────────────

  const sendScreensToHUD = useCallback((newScreens: HUDScreen[], ficheTitle: string) => {
    if (newScreens.length === 0) return;

    setScreens(newScreens);
    setCurrentPage(0);
    setCurrentScreen(newScreens[0]);
    setCurrentFicheTitle(ficheTitle);

    const bridge = bridgeRef.current;
    if (bridge?.getConnectionStatus() === 'connected') {
      bridge.sendToHUD(newScreens);
    }
  }, []);

  const sendFicheToHUD = useCallback((fiche: FicheSDD) => {
    // Anti-flicker check
    const now = Date.now();
    if (now - lastSendTimeRef.current < opts.antiFlickerMs) return;

    // Dedup: same fiche => don't re-send
    if (fiche.id !== undefined && fiche.id === lastFicheIdRef.current) return;

    lastSendTimeRef.current = now;
    lastFicheIdRef.current = fiche.id ?? null;

    const hudScreens = hudModeRef.current === 'urgent'
      ? formatUrgent(fiche, formatterOptions)
      : formatFicheSDD(fiche, formatterOptions);

    sendScreensToHUD(hudScreens, `SDD ${fiche.numero} - ${fiche.titre}`);
  }, [opts.antiFlickerMs, formatterOptions, sendScreensToHUD]);

  const sendMedFicheToHUD = useCallback((fiche: MedFiche) => {
    const now = Date.now();
    if (now - lastSendTimeRef.current < opts.antiFlickerMs) return;

    if (fiche.id !== undefined && fiche.id === lastFicheIdRef.current) return;

    lastSendTimeRef.current = now;
    lastFicheIdRef.current = fiche.id ?? null;

    const hudScreens = formatMedFiche(fiche, formatterOptions);
    sendScreensToHUD(hudScreens, fiche.titre);
  }, [opts.antiFlickerMs, formatterOptions, sendScreensToHUD]);

  const sendMatchToHUD = useCallback((match: MatchResult) => {
    if (match.sddFiche) {
      sendFicheToHUD(match.sddFiche);
    } else {
      sendMedFicheToHUD(match.fiche);
    }
  }, [sendFicheToHUD, sendMedFicheToHUD]);

  const clearHUDInternal = useCallback(() => {
    setScreens([]);
    setCurrentPage(0);
    setCurrentScreen(null);
    setCurrentFicheTitle(null);
    lastFicheIdRef.current = null;

    const bridge = bridgeRef.current;
    if (bridge?.getConnectionStatus() === 'connected') {
      bridge.clearHUD();
    }
  }, []);

  // ─── Test Screen ─────────────────

  const sendTestScreen = useCallback(() => {
    const testScreen: HUDScreen = {
      lines: ['MedContext', 'Test HUD OK', '─────────', new Date().toLocaleTimeString('fr-FR'), ''],
      pageNum: 0,
      totalPages: 1,
      title: 'Test',
      section: 'test',
      priority: 'normal',
    };
    sendScreensToHUD([testScreen], 'Test');
  }, [sendScreensToHUD]);

  // ─── Mic Control ─────────────────

  const startG2Mic = useCallback(async () => {
    const bridge = bridgeRef.current;
    if (!bridge || bridge.getConnectionStatus() !== 'connected') return;

    try {
      await bridge.startMicStream();
      setIsG2MicActive(true);
    } catch {
      setIsG2MicActive(false);
    }
  }, []);

  const stopG2Mic = useCallback(async () => {
    const bridge = bridgeRef.current;
    if (!bridge) return;

    try {
      await bridge.stopMicStream();
    } finally {
      setIsG2MicActive(false);
    }
  }, []);

  return {
    isConnected: connectionStatus === 'connected',
    isConnecting: connectionStatus === 'connecting',
    isReconnecting: connectionStatus === 'reconnecting',
    connectionError,
    connectionStatus,
    connect,
    disconnect,

    currentScreens: screens.length > 0 ? screens : null,
    currentScreen,
    currentPage,
    totalPages: screens.length,
    currentFicheTitle,

    nextPage,
    prevPage,
    goToPage,

    sendMatchToHUD,
    sendFicheToHUD,
    sendMedFicheToHUD,
    clearHUD: clearHUDInternal,

    isG2MicActive,
    startG2Mic,
    stopG2Mic,

    hudMode,
    setHudMode,

    sendMatchToG2: sendMatchToHUD,
    sendTestScreen,

    isWebBluetoothSupported: isWebBluetoothSupported(),
    availableModes,
  };
}
