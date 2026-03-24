/**
 * React hook for integrating EVEN Realities G2 glasses with MedContext.
 * Provides connection management, HUD display, navigation, and mic control.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  EvenG2Bridge,
  detectAvailableMode,
  isWebBluetoothSupported,
  type G2ConnectionMode,
  type G2ConnectionStatus,
  type TouchBarEvent,
} from '@/lib/even-g2-bridge';
import {
  formatFicheSDD,
  formatMedFiche,
  type HUDScreen,
  type HUDFormatterOptions,
} from '@/lib/hud-formatter';
import type { FicheSDD } from '@/lib/ecos-types';
import type { MedFiche } from '@/lib/db';
import type { MatchResult } from '@/lib/matching';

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
}

/** Return type of the useEvenG2 hook. */
export interface UseEvenG2Return {
  /** Whether the G2 is connected. */
  isConnected: boolean;
  /** Whether a connection attempt is in progress. */
  isConnecting: boolean;
  /** Connection error message, if any. */
  connectionError: string | null;
  /** Connect to the G2 glasses. */
  connect: () => Promise<void>;
  /** Disconnect from the G2 glasses. */
  disconnect: () => Promise<void>;

  /** The currently displayed HUD screen. */
  currentScreen: HUDScreen | null;
  /** Current page index (0-based). */
  currentPage: number;
  /** Total number of pages for the current fiche. */
  totalPages: number;

  /** Navigate to the next page. */
  nextPage: () => void;
  /** Navigate to the previous page. */
  prevPage: () => void;
  /** Navigate to a specific page. */
  goToPage: (page: number) => void;

  /** Send a FicheSDD or MedFiche to the HUD. */
  sendFicheToHUD: (fiche: FicheSDD | MedFiche) => void;
  /** Send a MatchResult to the HUD (extracts the appropriate fiche type). */
  sendMatchResultToHUD: (match: MatchResult) => void;
  /** Clear the HUD display. */
  clearHUD: () => void;

  /** Whether the G2 built-in mic is active. */
  isG2MicActive: boolean;
  /** Start the G2 mic stream. */
  startG2Mic: () => Promise<void>;
  /** Stop the G2 mic stream. */
  stopG2Mic: () => Promise<void>;
  /** Transcript from G2 mic (if STT pipeline is configured). */
  g2Transcript: string;

  /** Whether Web Bluetooth is supported in this browser. */
  isWebBluetoothSupported: boolean;
}

const DEFAULT_OPTIONS: UseEvenG2Options = {
  autoSendOnMatch: true,
  antiFlickerMs: 3000,
  language: 'fr',
};

/**
 * Hook for integrating EVEN G2 glasses into MedContext components.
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

  // Mic state
  const [isG2MicActive, setIsG2MicActive] = useState(false);
  const [g2Transcript, setG2Transcript] = useState('');

  // Refs
  const bridgeRef = useRef<EvenG2Bridge | null>(null);
  const lastSendTimeRef = useRef<number>(0);
  const screensRef = useRef<HUDScreen[]>([]);

  // Keep screensRef in sync
  screensRef.current = screens;

  // HUD formatter options
  const formatterOptions: Partial<HUDFormatterOptions> = {
    language: opts.language,
    stripEmoji: true,
  };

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
      onConnectionChange: (connected) => {
        setConnectionStatus(connected ? 'connected' : 'disconnected');
        if (!connected) {
          setIsG2MicActive(false);
        }
      },
      onTouchBarEvent: (event: TouchBarEvent) => {
        handleTouchBarEvent(event);
      },
      onMicData: (_audioChunk, _seq) => {
        // In a full implementation, audio chunks would be sent to a STT service
        // (Whisper API, Deepgram, etc.) and the transcript would be updated.
        // For now, mic data is received but STT pipeline is not yet integrated.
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
  }, []);

  // ─── TouchBar Navigation ─────────────────

  const handleTouchBarEvent = useCallback((event: TouchBarEvent) => {
    switch (event.type) {
      case 'tap':
        if (event.side === 'right') {
          // Right tap = next page
          navigateToPage(currentPage + 1);
        } else {
          // Left tap = previous page
          navigateToPage(currentPage - 1);
        }
        break;
      case 'double-tap':
        // Double-tap = clear / return to dashboard
        clearHUDInternal();
        break;
    }
  }, [currentPage]);

  // ─── Page Navigation ─────────────────

  const navigateToPage = useCallback((page: number) => {
    const currentScreens = screensRef.current;
    if (currentScreens.length === 0) return;

    const clampedPage = Math.max(0, Math.min(page, currentScreens.length - 1));
    setCurrentPage(clampedPage);
    setCurrentScreen(currentScreens[clampedPage]);

    // Send the page to the HUD
    const bridge = bridgeRef.current;
    if (bridge?.getConnectionStatus() === 'connected') {
      bridge.sendCurrentPage(
        currentScreens[clampedPage],
        clampedPage,
        currentScreens.length
      );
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

  const sendScreensToHUD = useCallback((newScreens: HUDScreen[]) => {
    if (newScreens.length === 0) return;

    setScreens(newScreens);
    setCurrentPage(0);
    setCurrentScreen(newScreens[0]);

    const bridge = bridgeRef.current;
    if (bridge?.getConnectionStatus() === 'connected') {
      bridge.sendToHUD(newScreens);
    }
  }, []);

  const sendFicheToHUD = useCallback((fiche: FicheSDD | MedFiche) => {
    // Anti-flicker check
    const now = Date.now();
    if (now - lastSendTimeRef.current < opts.antiFlickerMs) return;
    lastSendTimeRef.current = now;

    // Determine fiche type and format
    const isSDD = 'numero' in fiche && 'famille' in fiche;
    const hudScreens = isSDD
      ? formatFicheSDD(fiche as FicheSDD, formatterOptions)
      : formatMedFiche(fiche as MedFiche, formatterOptions);

    sendScreensToHUD(hudScreens);
  }, [opts.antiFlickerMs, formatterOptions, sendScreensToHUD]);

  const sendMatchResultToHUD = useCallback((match: MatchResult) => {
    if (match.sddFiche) {
      sendFicheToHUD(match.sddFiche);
    } else {
      sendFicheToHUD(match.fiche);
    }
  }, [sendFicheToHUD]);

  const clearHUDInternal = useCallback(() => {
    setScreens([]);
    setCurrentPage(0);
    setCurrentScreen(null);

    const bridge = bridgeRef.current;
    if (bridge?.getConnectionStatus() === 'connected') {
      bridge.clearHUD();
    }
  }, []);

  // ─── Mic Control ─────────────────

  const startG2Mic = useCallback(async () => {
    const bridge = bridgeRef.current;
    if (!bridge || bridge.getConnectionStatus() !== 'connected') return;

    try {
      await bridge.startMicStream();
      setIsG2MicActive(true);
    } catch (err) {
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
    connectionError,
    connect,
    disconnect,

    currentScreen,
    currentPage,
    totalPages: screens.length,

    nextPage,
    prevPage,
    goToPage,

    sendFicheToHUD,
    sendMatchResultToHUD,
    clearHUD: clearHUDInternal,

    isG2MicActive,
    startG2Mic,
    stopG2Mic,
    g2Transcript,

    isWebBluetoothSupported: isWebBluetoothSupported(),
  };
}
