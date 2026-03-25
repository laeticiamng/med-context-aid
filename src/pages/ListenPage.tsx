import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { db, MedFiche, MatchSource } from '@/lib/db';
import { useSddSeed } from '@/hooks/use-sdd-seed';
import { matchText, MatchResult } from '@/lib/matching';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { Mic, MicOff, Pin, PinOff, Settings, Keyboard, X, GraduationCap, Monitor, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useEvenG2 } from '@/hooks/use-even-g2';
import { EvenG2Controls } from '@/components/EvenG2Controls';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { OnboardingTutorial } from '@/components/OnboardingTutorial';
import { ConsultationMode } from '@/components/ConsultationMode';
import { EvenG2Guide } from '@/components/EvenG2Guide';
import { Stethoscope } from 'lucide-react';

// ─── Settings defaults ─────────────────
const DEFAULTS = {
  confidenceThreshold: 30,
  refreshRate: 2,     // seconds
  bufferSize: 3,      // sentences
  antiFlicker: 3,     // seconds
  lang: 'fr-FR',
};

export default function ListenPage() {
  const navigate = useNavigate();
  const sddReady = useSddSeed();
  // Settings
  const [threshold, setThreshold] = useState(DEFAULTS.confidenceThreshold);
  const [refreshRate, setRefreshRate] = useState(DEFAULTS.refreshRate);
  const [bufferSize, setBufferSize] = useState(DEFAULTS.bufferSize);
  const [antiFlicker, setAntiFlicker] = useState(DEFAULTS.antiFlicker);
  const [lang, setLang] = useState(DEFAULTS.lang);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [matchSource, setMatchSource] = useState<MatchSource>('both');

  // EVEN G2 integration
  const g2 = useEvenG2({
    autoSendOnMatch: true,
    antiFlickerMs: antiFlicker * 1000,
    language: lang.startsWith('fr') ? 'fr' : lang.startsWith('de') ? 'de' : 'en',
  });

  // Matching state
  const [currentMatch, setCurrentMatch] = useState<MatchResult | null>(null);
  const [pinned, setPinned] = useState(false);
  const [sentences, setSentences] = useState<string[]>([]);
  const [manualMode, setManualMode] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [pageView, setPageView] = useState<'listen' | 'consultation'>('listen');
  const [guideOpen, setGuideOpen] = useState(false);
  const lastChangeRef = useRef<number>(0);
  const lastMatchIdRef = useRef<number | null>(null);
  const matchIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionIdRef = useRef<number | null>(null);
  const sessionFichesRef = useRef<{ ficheId: number; titre: string; timestamp: Date }[]>([]);

  // Medical words for highlighting
  const [medWords, setMedWords] = useState<Set<string>>(new Set());
  useEffect(() => {
    db.invertedIndex.orderBy('word').uniqueKeys().then(keys => {
      setMedWords(new Set(keys as string[]));
    });
  }, []);

  // G2: Sync current match to HUD
  useEffect(() => {
    if (!g2.isConnected || !currentMatch) return;
    g2.sendMatchToHUD(currentMatch);
  }, [g2.isConnected, currentMatch]);

  const ficheCount = useLiveQuery(() => db.fiches.count()) ?? 0;
  const sddCount = useLiveQuery(() => db.fichesSDD.count()) ?? 0;

  // Speech recognition
  const handleSpeechResult = useCallback((text: string, isFinal: boolean) => {
    if (isFinal) {
      setSentences(prev => {
        const next = [...prev, text];
        // Keep only last N*2 sentences for display but use bufferSize for matching
        return next.slice(-20);
      });
    }
  }, []);

  const { isListening, isSupported, start, stop, transcript, interimTranscript } = useSpeechRecognition({
    lang,
    onResult: handleSpeechResult,
    onError: (err) => {
      if (err === 'not-allowed') {
        toast.error('Permission microphone refusée. Veuillez autoriser l\'accès au microphone.');
      }
    },
  });

  // ─── Matching logic ─────────────────
  const runMatching = useCallback(async (textOverride?: string, skipAntiFlicker = false) => {
    if (pinned) return;

    const text = textOverride || sentences.slice(-bufferSize).join(' ') + ' ' + interimTranscript;
    if (!text.trim()) return;

    const results = await matchText(text, matchSource);
    if (results.length === 0) {
      // Only clear if no flicker protection
      if (skipAntiFlicker || Date.now() - lastChangeRef.current > antiFlicker * 1000) {
        setCurrentMatch(null);
        lastMatchIdRef.current = null;
      }
      return;
    }

    const best = results[0];
    if (best.confidence < threshold) {
      if (skipAntiFlicker || Date.now() - lastChangeRef.current > antiFlicker * 1000) {
        setCurrentMatch(null);
        lastMatchIdRef.current = null;
      }
      return;
    }

    // Anti-flickering: only change if different fiche AND enough time passed
    if (best.fiche.id !== lastMatchIdRef.current) {
      if (!skipAntiFlicker && Date.now() - lastChangeRef.current < antiFlicker * 1000) {
        return; // Don't change yet
      }
      lastChangeRef.current = Date.now();
      lastMatchIdRef.current = best.fiche.id!;
      // Track in session
      if (sessionIdRef.current) {
        sessionFichesRef.current.push({
          ficheId: best.fiche.id!,
          titre: best.fiche.titre,
          timestamp: new Date(),
        });
      }
      // Increment hits
      db.fiches.update(best.fiche.id!, { hits: best.fiche.hits + 1 });
    }

    setCurrentMatch(best);
  }, [pinned, sentences, interimTranscript, bufferSize, threshold, antiFlicker, matchSource]);

  // Periodic matching
  useEffect(() => {
    if (!isListening && !manualMode) return;
    matchIntervalRef.current = setInterval(() => {
      runMatching();
    }, refreshRate * 1000);
    return () => {
      if (matchIntervalRef.current) clearInterval(matchIntervalRef.current);
    };
  }, [isListening, manualMode, runMatching, refreshRate]);

  // Session management
  const handleStart = useCallback(async () => {
    const id = await db.sessions.add({
      startedAt: new Date(),
      transcription: '',
      fichesDisplayed: [],
    });
    sessionIdRef.current = id as number;
    sessionFichesRef.current = [];
    setSentences([]);
    setCurrentMatch(null);
    lastMatchIdRef.current = null;
    setPinned(false);
    start();
  }, [start]);

  const handleStop = useCallback(async () => {
    stop();
    if (sessionIdRef.current) {
      await db.sessions.update(sessionIdRef.current, {
        endedAt: new Date(),
        transcription: sentences.join(' '),
        fichesDisplayed: sessionFichesRef.current,
        duration: Math.round((Date.now() - (await db.sessions.get(sessionIdRef.current))!.startedAt.getTime()) / 1000),
      });
      sessionIdRef.current = null;
    }
  }, [stop, sentences]);

  // Manual mode matching
  const handleManualSearch = useCallback(() => {
    if (manualInput.trim()) {
      runMatching(manualInput, true);
    }
  }, [manualInput, runMatching]);

  // ─── Highlight medical words in text ─────────────────
  const highlightText = useCallback((text: string) => {
    if (!text || medWords.size === 0) return <span>{text}</span>;
    const words = text.split(/(\s+)/);
    return words.map((word, i) => {
      const normalized = word.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
      if (normalized.length >= 2 && medWords.has(normalized)) {
        return <span key={i} className="text-[hsl(var(--mc-glow))] font-semibold">{word}</span>;
      }
      return <span key={i}>{word}</span>;
    });
  }, [medWords]);

  // Confidence bar color
  const confidenceColor = currentMatch
    ? currentMatch.confidence >= 80 ? 'bg-[hsl(var(--mc-confidence-high))]'
      : currentMatch.confidence >= 50 ? 'bg-[hsl(var(--mc-confidence-mid))]'
      : 'bg-[hsl(var(--mc-confidence-low))]'
    : '';

  if (!sddReady) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 min-h-0 gap-4 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <div className="text-center space-y-1">
          <p className="text-sm font-medium">Chargement des données médicales…</p>
          <p className="text-xs text-muted-foreground">Initialisation de l'index de recherche</p>
        </div>
        <div className="w-full max-w-xs space-y-3 mt-4">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-8 w-3/4 mx-auto rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex flex-col flex-1 min-h-0 relative",
      isListening && "border-2 animate-border-pulse rounded-lg"
    )}>
      <Helmet><title>Consultation — MedContext</title><meta name="robots" content="noindex" /></Helmet>
      <OnboardingTutorial />

      {/* Mode toggle: Listen / Consultation */}
      <div className="shrink-0 px-4 pt-2 flex items-center gap-2">
        <Button
          size="sm"
          variant={pageView === 'listen' ? 'default' : 'outline'}
          className="gap-1 text-xs h-7"
          onClick={() => setPageView('listen')}
        >
          <Mic className="h-3 w-3" /> Écoute
        </Button>
        <Button
          size="sm"
          variant={pageView === 'consultation' ? 'default' : 'outline'}
          className="gap-1 text-xs h-7"
          onClick={() => setPageView('consultation')}
        >
          <Stethoscope className="h-3 w-3" /> Consultation
        </Button>
      </div>

      {/* Consultation mode */}
      {pageView === 'consultation' ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          <ConsultationMode language={lang.startsWith('fr') ? 'fr' : lang.startsWith('de') ? 'de' : 'en'} />
        </div>
      ) : (
      <>
      {/* ─── Zone 1: Sujet détecté (top) ─── */}
      <div className="shrink-0 px-4 py-3 border-b border-border min-h-[15vh] flex flex-col justify-center gap-2">
        {/* Source toggle */}
        <div className="flex flex-col items-center gap-1">
          <ToggleGroup type="single" value={matchSource} onValueChange={v => v && setMatchSource(v as MatchSource)} className="self-center">
            <ToggleGroupItem value="fiches" className="text-xs px-3 h-7">Mes fiches</ToggleGroupItem>
            <ToggleGroupItem value="ecos" className="text-xs px-3 h-7">356 situations</ToggleGroupItem>
            <ToggleGroupItem value="both" className="text-xs px-3 h-7">Tout</ToggleGroupItem>
          </ToggleGroup>
          <p className="text-[10px] text-muted-foreground">Source de recherche : vos fiches personnelles, les 356 situations officielles, ou les deux</p>
        </div>
        {currentMatch ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Sujet détecté</p>
                <h2 className="text-lg font-bold leading-tight truncate">{currentMatch.fiche.titre}</h2>
              </div>
              <Button
                size="icon"
                variant={pinned ? 'default' : 'outline'}
                className="shrink-0 h-8 w-8"
                onClick={() => setPinned(!pinned)}
              >
                {pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs rounded-full bg-secondary px-2 py-0.5">{currentMatch.fiche.categorie}</span>
              {currentMatch.sourceType === 'sdd' && <span className="text-xs rounded-full bg-primary/15 text-primary px-2 py-0.5">ECOS</span>}
              <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                <div className={cn("h-full rounded-full transition-all duration-500", confidenceColor)} style={{ width: `${currentMatch.confidence}%` }} />
              </div>
              <span className="text-xs font-mono text-muted-foreground">{currentMatch.confidence}%</span>
            </div>
            {/* Cross-navigation buttons */}
            {currentMatch.sourceType === 'sdd' && currentMatch.sddFiche && (
              <div className="flex gap-1.5">
                <Button size="sm" variant="outline" className="gap-1 text-xs h-7" onClick={() => navigate(`/ecos?sdd=${currentMatch.sddFiche!.numero}`)}>
                  <GraduationCap className="h-3 w-3" /> Voir la situation
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs h-7" onClick={() => navigate(`/teleprompter?sdd=${currentMatch.sddFiche!.numero}`)}>
                  <Monitor className="h-3 w-3" /> Téléprompteur
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <p className="text-muted-foreground text-sm">
              {isListening ? 'En écoute... En attente de mots-clés médicaux' : ficheCount === 0 ? 'Aucune fiche en base' : 'Appuyez sur le bouton pour démarrer l\'écoute'}
            </p>
          </div>
        )}
      </div>

      {/* ─── Zone 2: Fiche contextuelle (middle) ─── */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4">
          {currentMatch ? (
            <div className="space-y-3">
              {currentMatch.fiche.resumeRapide && (
                <div className="rounded-md bg-secondary/50 p-3 border border-border">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Résumé rapide</p>
                  <p className="text-sm leading-relaxed">{currentMatch.fiche.resumeRapide}</p>
                </div>
              )}
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {currentMatch.fiche.contenu}
              </div>
              {currentMatch.matchedWords.length > 0 && (
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-1">Mots matchés</p>
                  <div className="flex flex-wrap gap-1">
                    {currentMatch.matchedWords.map(w => (
                      <span key={w} className="text-[10px] rounded-full bg-[hsl(var(--mc-glow)/0.15)] text-[hsl(var(--mc-glow))] px-1.5 py-0.5">{w}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
        ) : (
          <div className="flex items-center justify-center h-full min-h-[30vh]">
            {isListening ? (
              <p className="text-muted-foreground text-sm text-center">Aucune fiche pertinente détectée</p>
            ) : manualMode ? (
              <p className="text-muted-foreground text-sm text-center">Tapez des mots-clés ci-dessous</p>
            ) : (
              <div className="text-center space-y-4 max-w-xs mx-auto">
                <p className="text-muted-foreground text-sm font-medium">
                  {sddCount > 0 && <>{sddCount} situations</>}
                  {ficheCount > 0 && sddCount > 0 && ' + '}
                  {ficheCount > 0 && <>{ficheCount} fiche{ficheCount > 1 ? 's' : ''} perso</>}
                  {ficheCount === 0 && sddCount === 0 && 'Aucune fiche en base'}
                  {(ficheCount > 0 || sddCount > 0) && ' disponibles'}
                </p>
                <div className="space-y-3 text-left">
                  <div className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">1</span>
                    <p className="text-xs text-muted-foreground">Appuyez sur le <strong className="text-foreground">bouton micro</strong> en bas de l'écran</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">2</span>
                    <p className="text-xs text-muted-foreground">Parlez naturellement — MedContext <strong className="text-foreground">détecte automatiquement</strong> le sujet médical</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">3</span>
                    <p className="text-xs text-muted-foreground">La <strong className="text-foreground">fiche correspondante</strong> s'affiche ici en temps réel</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          )}
        </div>
      </ScrollArea>

      {/* ─── Zone 3: Transcription live (bottom) ─── */}
      <div className="shrink-0 border-t border-border bg-card">
        <div className="px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isListening && <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />}
            <span className="text-xs text-muted-foreground">
              {isListening ? 'Transcription en direct' : manualMode ? 'Mode hors-ligne' : 'Transcription'}
            </span>
          </div>
          <div className="flex gap-1">
            {!isSupported && !manualMode && (
              <Button size="sm" variant="outline" className="gap-1 text-xs h-7" onClick={() => setManualMode(true)}>
                <Keyboard className="h-3 w-3" /> Mode manuel
              </Button>
            )}
            {isSupported && !isListening && (
              <Button size="sm" variant="outline" className="gap-1 text-xs h-7" onClick={() => setManualMode(!manualMode)}>
                <Keyboard className="h-3 w-3" /> {manualMode ? 'Vocal' : 'Manuel'}
              </Button>
            )}
            <EvenG2Controls g2={g2} compact />
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setSettingsOpen(true)}>
              <Settings className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {manualMode ? (
          <div className="px-4 pb-3">
            <div className="flex gap-2">
              <Input
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleManualSearch()}
                placeholder="Tapez des mots-clés médicaux..."
                className="text-sm"
              />
              <Button size="sm" onClick={handleManualSearch}>Chercher</Button>
            </div>
          </div>
        ) : (
          <ScrollArea className="h-[20vh] px-4 pb-3">
            <div className="space-y-1 text-sm">
              {sentences.map((s, i) => (
                <p key={i} className="leading-relaxed">{highlightText(s)}</p>
              ))}
              {interimTranscript && (
                <p className="text-muted-foreground italic">{highlightText(interimTranscript)}</p>
              )}
              {sentences.length === 0 && !interimTranscript && (
                <p className="text-muted-foreground text-xs">
                  {isListening ? 'Parlez pour commencer la transcription...' : 'La transcription apparaîtra ici'}
                </p>
              )}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* ─── FAB Start/Stop ─── */}
      {!manualMode && (
        <button
          onClick={isListening ? handleStop : handleStart}
          className={cn(
            "fixed bottom-20 right-4 z-50 h-14 w-14 rounded-full flex items-center justify-center shadow-lg transition-all",
            "bg-[hsl(var(--mc-glow))] text-[hsl(var(--background))]",
            isListening && "animate-mic-pulse"
          )}
          aria-label={isListening ? "Arrêter l'écoute" : "Démarrer l'écoute"}
        >
          {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
      )}

      </>
      )}

      {/* G2 Connection Guide */}
      <EvenG2Guide
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onSelectMobile={() => g2.connect()}
        onSelectDesktopRelay={() => g2.connect()}
        onSelectDesktopDirect={() => g2.connect()}
      />

      {/* ─── Settings Dialog ─── */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Paramètres d'écoute</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div>
              <Label className="text-sm">Précision minimale : {threshold}%</Label>
              <p className="text-xs text-muted-foreground mb-1">Plus la valeur est haute, plus le match doit être précis</p>
              <Slider min={0} max={100} step={5} value={[threshold]} onValueChange={v => setThreshold(v[0])} />
            </div>
            <div>
              <Label className="text-sm">Vitesse d'analyse : {refreshRate}s</Label>
              <p className="text-xs text-muted-foreground mb-1">Intervalle entre chaque analyse des mots détectés</p>
              <Slider min={1} max={5} step={0.5} value={[refreshRate]} onValueChange={v => setRefreshRate(v[0])} />
            </div>
            <div>
              <Label className="text-sm">Mémoire de contexte : {bufferSize} phrases</Label>
              <p className="text-xs text-muted-foreground mb-1">Nombre de phrases prises en compte pour la détection</p>
              <Slider min={1} max={10} step={1} value={[bufferSize]} onValueChange={v => setBufferSize(v[0])} />
            </div>
            <div>
              <Label className="text-sm">Stabilité d'affichage : {antiFlicker}s</Label>
              <p className="text-xs text-muted-foreground mb-1">Délai avant de changer de fiche (évite les changements trop rapides)</p>
              <Slider min={1} max={10} step={1} value={[antiFlicker]} onValueChange={v => setAntiFlicker(v[0])} />
            </div>
            <div>
              <Label className="text-sm">Langue</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                value={lang}
                onChange={e => setLang(e.target.value)}
              >
                <option value="fr-FR">Français</option>
                <option value="en-US">English</option>
              </select>
            </div>
            {g2.isConnected && (
              <>
                <div>
                  <Label className="text-sm">Source audio</Label>
                  <p className="text-xs text-muted-foreground mb-1">Choisir le microphone pour la reconnaissance vocale</p>
                  <ToggleGroup type="single" value={g2.isG2MicActive ? 'g2' : 'phone'} onValueChange={v => {
                    if (v === 'g2' && !g2.isG2MicActive) g2.startG2Mic();
                    if (v === 'phone' && g2.isG2MicActive) g2.stopG2Mic();
                  }}>
                    <ToggleGroupItem value="phone" className="text-xs px-3 h-7">Micro telephone</ToggleGroupItem>
                    <ToggleGroupItem value="g2" className="text-xs px-3 h-7">Micro EVEN G2</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div>
                  <Label className="text-sm">Mode HUD</Label>
                  <p className="text-xs text-muted-foreground mb-1">Complet affiche toutes les sections, Urgence uniquement signes de gravite et TTT</p>
                  <ToggleGroup type="single" value={g2.hudMode} onValueChange={v => v && g2.setHudMode(v as 'full' | 'urgent')}>
                    <ToggleGroupItem value="full" className="text-xs px-3 h-7">Complet</ToggleGroupItem>
                    <ToggleGroupItem value="urgent" className="text-xs px-3 h-7">Urgence</ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
