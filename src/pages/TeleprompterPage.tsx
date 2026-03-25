import { useState, useEffect, useRef, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { db, MedFiche } from '@/lib/db';
import { FicheSDD, getFamilleColor } from '@/lib/ecos-types';
import { useSddSeed } from '@/hooks/use-sdd-seed';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Play, Pause, Mic, MicOff, Maximize, Minimize, Search,
  ChevronLeft, Settings, Type, Gauge, X, Zap, GraduationCap, FileText,
} from 'lucide-react';
import { cn, extractNumericPrefix } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import EcosFlashReview from '@/components/ecos/EcosFlashReview';
import { useEvenG2 } from '@/hooks/use-even-g2';
import { EvenG2Controls } from '@/components/EvenG2Controls';
import { Glasses } from 'lucide-react';

type PageMode = 'teleprompter' | 'flash';
type ScrollMode = 'manual' | 'auto' | 'vocal';

interface TeleprompterContent {
  titre: string;
  contenu: string;
  resumeRapide?: string;
  source: 'fiche' | 'sdd';
}

function sddToContent(sdd: FicheSDD): TeleprompterContent {
  const sections = [
    sdd.resumeRapide && `📋 RÉSUMÉ\n${sdd.resumeRapide}`,
    sdd.definition && `📖 DÉFINITION\n${sdd.definition}`,
    sdd.interrogatoireCible && `💬 SI ON ME DEMANDE D'INTERROGER...\n${sdd.interrogatoireCible}`,
    sdd.examenCliniqueCible && `🩺 SI ON ME DEMANDE D'EXAMINER...\n${sdd.examenCliniqueCible}`,
    sdd.bilanPremiereIntention && `🔬 SI ON ME DEMANDE UN BILAN...\n${sdd.bilanPremiereIntention}`,
    sdd.strategieDiagnostique && `🧠 SI ON ME DEMANDE UN DIAGNOSTIC...\n${sdd.strategieDiagnostique}`,
    sdd.principesTraitement && `💊 SI ON ME DEMANDE DE TRAITER...\n${sdd.principesTraitement}`,
    sdd.urgenceVitale && `⚡ URGENCE VITALE\n${sdd.urgenceVitale}`,
    sdd.reflexesECOS?.length > 0 && `⚡ RÉFLEXES ECOS\n${sdd.reflexesECOS.map(r => `✓ ${r}`).join('\n')}`,
    sdd.phrasesCles?.length > 0 && `💎 PHRASES CLÉS\n${sdd.phrasesCles.map(p => `• ${p}`).join('\n')}`,
    sdd.piegesFrequents?.length > 0 && `⚠️ PIÈGES\n${sdd.piegesFrequents.map(p => `✗ ${p}`).join('\n')}`,
  ].filter(Boolean).join('\n\n');

  return {
    titre: `SDD ${sdd.numero} — ${sdd.titre}`,
    contenu: sections,
    resumeRapide: sdd.resumeRapide,
    source: 'sdd',
  };
}

export default function TeleprompterPage() {
  const [searchParams] = useSearchParams();
  const sddReady = useSddSeed();
  const [pageMode, setPageMode] = useState<PageMode>('teleprompter');
  const fiches = useLiveQuery(() => db.fiches.toArray()) ?? [];
  const fichesSDD = useLiveQuery(() => db.fichesSDD.orderBy('numero').toArray()) ?? [];
  const [selectedContent, setSelectedContent] = useState<TeleprompterContent | null>(null);
  const [scrollMode, setScrollMode] = useState<ScrollMode>('manual');
  const [speed, setSpeed] = useState(140);
  const [fontSize, setFontSize] = useState(24);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [search, setSearch] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [contentSource, setContentSource] = useState<'fiches' | 'sdd'>('sdd');

  const contentRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // G2 integration
  const g2 = useEvenG2({ autoSendOnMatch: false, antiFlickerMs: 1000 });
  const [g2Only, setG2Only] = useState(false);

  // Handle URL param ?sdd=NUM
  useEffect(() => {
    const sddNum = searchParams.get('sdd');
    if (sddNum && fichesSDD.length > 0) {
      const sdd = fichesSDD.find(f => f.numero === Number(sddNum));
      if (sdd) {
        setSelectedContent(sddToContent(sdd));
        setContentSource('sdd');
      }
    }
  }, [searchParams, fichesSDD]);

  // Vocal sync
  const { isListening, start: startMic, stop: stopMic, transcript } = useSpeechRecognition({
    lang: 'fr-FR',
  });

  // Sort fiches numerically if they have number prefix, otherwise alphabetically
  const sortedFiches = [...fiches].sort((a, b) => {
    const na = extractNumericPrefix(a.titre);
    const nb = extractNumericPrefix(b.titre);
    if (na !== Infinity && nb !== Infinity) return na - nb;
    if (na !== Infinity) return -1;
    if (nb !== Infinity) return 1;
    return a.titre.localeCompare(b.titre);
  });

  // Filter content
  const filteredFiches = sortedFiches.filter(f => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return f.titre.toLowerCase().includes(q) || f.categorie.toLowerCase().includes(q) ||
      f.tags.some(t => t.toLowerCase().includes(q));
  });

  const filteredSDD = fichesSDD.filter(f => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return f.numero.toString().includes(q) ||
      f.titre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) ||
      f.specialites.some(s => s.toLowerCase().includes(q));
  });

  // Auto-scroll logic
  const scrollStep = useCallback((timestamp: number) => {
    if (!contentRef.current || !isPlaying) return;
    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    const delta = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;
    const pxPerMs = (speed / 60 / 1000) * fontSize * 0.35;
    contentRef.current.scrollTop += pxPerMs * delta;
    scrollAnimRef.current = requestAnimationFrame(scrollStep);
  }, [isPlaying, speed, fontSize]);

  useEffect(() => {
    if (scrollMode === 'auto' && isPlaying) {
      lastTimeRef.current = 0;
      scrollAnimRef.current = requestAnimationFrame(scrollStep);
    }
    return () => {
      if (scrollAnimRef.current) cancelAnimationFrame(scrollAnimRef.current);
    };
  }, [scrollMode, isPlaying, scrollStep]);

  useEffect(() => {
    if (scrollMode !== 'vocal' || !isListening || !contentRef.current || !selectedContent) return;
    const words = transcript.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    if (words.length === 0) return;
    const lastWord = words[words.length - 1];
    const content = selectedContent.contenu.toLowerCase();
    const idx = content.indexOf(lastWord);
    if (idx > -1) {
      const ratio = idx / content.length;
      contentRef.current.scrollTop = ratio * contentRef.current.scrollHeight;
    }
  }, [transcript, scrollMode, isListening, selectedContent]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const handlePlay = () => {
    if (scrollMode === 'vocal') {
      if (isListening) { stopMic(); setIsPlaying(false); }
      else { startMic(); setIsPlaying(true); }
    } else if (scrollMode === 'auto') {
      setIsPlaying(!isPlaying);
    }
  };

  const selectFiche = (f: MedFiche) => {
    setSelectedContent({
      titre: f.titre,
      contenu: f.contenu,
      resumeRapide: f.resumeRapide,
      source: 'fiche',
    });
    db.fiches.update(f.id!, { hits: f.hits + 1 });
    if (contentRef.current) contentRef.current.scrollTop = 0;
  };

  const selectSDD = (sdd: FicheSDD) => {
    setSelectedContent(sddToContent(sdd));
    if (contentRef.current) contentRef.current.scrollTop = 0;
    // Send to G2 if connected
    if (g2.isConnected) {
      g2.sendFicheToHUD(sdd);
    }
  };

  // ─── Flash mode ───
  if (pageMode === 'flash') {
    return <EcosFlashReview onBack={() => setPageMode('teleprompter')} />;
  }

  // ─── Content selection view ───
  if (!selectedContent) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <Helmet><title>Téléprompteur — MedContext</title><meta name="robots" content="noindex" /></Helmet>
        <div className="sticky top-0 z-10 bg-background border-b border-border px-4 py-3 space-y-3">
          <h1 className="text-lg font-bold">Téléprompteur</h1>
          <p className="text-xs text-muted-foreground -mt-1">Choisissez une fiche ou SDD à lire en mode défilant, comme un prompteur TV.</p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && (
              <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setSearch('')}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
          {/* Source tabs */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={contentSource === 'fiches' ? 'default' : 'outline'}
              className="gap-1 flex-1"
              onClick={() => setContentSource('fiches')}
            >
              <FileText className="h-3.5 w-3.5" />
              Fiches ({filteredFiches.length})
            </Button>
            <Button
              size="sm"
              variant={contentSource === 'sdd' ? 'default' : 'outline'}
              className="gap-1 flex-1"
              onClick={() => setContentSource('sdd')}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              SDD ({filteredSDD.length})
            </Button>
          </div>
          <Button
            variant="outline"
            className="w-full gap-2 border-primary/30 text-primary hover:bg-primary/5"
            onClick={() => setPageMode('flash')}
          >
            <Zap className="h-4 w-4" />
            Révision Flash ECOS
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {contentSource === 'fiches' ? (
              <>
                {filteredFiches.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Aucune fiche trouvée</p>
                )}
                {filteredFiches.map(f => (
                  <Card key={f.id} className="overflow-hidden cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => selectFiche(f)}>
                    <div className="p-3">
                      <p className="font-medium text-sm leading-tight">{f.titre}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{f.categorie}</p>
                    </div>
                  </Card>
                ))}
              </>
            ) : (
              <>
                {filteredSDD.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    {fichesSDD.length === 0 ? 'Chargement des SDD...' : 'Aucune SDD trouvée'}
                  </p>
                )}
                {filteredSDD.map(sdd => (
                  <Card key={sdd.numero} className="overflow-hidden cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => selectSDD(sdd)}>
                    <div className="p-3 flex items-start gap-2">
                      <span
                        className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded text-white"
                        style={{ backgroundColor: getFamilleColor(sdd.famille) }}
                      >
                        {sdd.numero}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-sm leading-tight">{sdd.titre}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {sdd.specialites.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    );
  }

  // ─── Teleprompter view ───
  return (
    <div className={cn(
      "flex flex-col flex-1 min-h-0 bg-background",
      isFullscreen && "fixed inset-0 z-[100]"
    )}>
      {/* Top bar */}
      <div className="shrink-0 flex items-center gap-2 px-3 py-2 border-b border-border bg-background/95">
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setSelectedContent(null); setIsPlaying(false); stopMic(); }}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {selectedContent.source === 'sdd' && <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0" />}
          <h2 className="text-sm font-semibold flex-1 truncate">{selectedContent.titre}</h2>
        </div>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSettingsOpen(true)}>
          <Settings className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={toggleFullscreen}>
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </Button>
      </div>

      {/* Content */}
      {g2Only && g2.isConnected ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 text-center">
          <Glasses className="h-12 w-12 text-primary mb-4" />
          <p className="text-lg font-semibold">{selectedContent.titre}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Contenu affiché sur les lunettes EVEN G2
          </p>
          {g2.totalPages > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Page {g2.currentPage + 1} / {g2.totalPages}
            </p>
          )}
          <div className="flex gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={g2.prevPage}>Précédent</Button>
            <Button variant="outline" size="sm" onClick={g2.nextPage}>Suivant</Button>
          </div>
        </div>
      ) : (
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-6 py-8"
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}
        >
          {selectedContent.resumeRapide && (
            <div className="mb-6 pb-4 border-b border-border">
              <p className="text-[0.85em] font-medium text-muted-foreground mb-1">Résumé</p>
              <p>{selectedContent.resumeRapide}</p>
            </div>
          )}
          <div className="whitespace-pre-wrap">{selectedContent.contenu}</div>
        </div>
      )}

      {/* Bottom controls */}
      <div className="shrink-0 border-t border-border bg-background/95 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-secondary rounded-md p-0.5">
            {([
              { mode: 'manual' as ScrollMode, label: 'Manuel' },
              { mode: 'auto' as ScrollMode, label: 'Auto' },
              { mode: 'vocal' as ScrollMode, label: 'Vocal' },
            ]).map(({ mode, label }) => (
              <button
                key={mode}
                className={cn(
                  "text-xs px-2 py-1 rounded transition-colors",
                  scrollMode === mode ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => {
                  setScrollMode(mode);
                  setIsPlaying(false);
                  if (isListening) stopMic();
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {scrollMode !== 'manual' && (
            <Button size="icon" variant="outline" className="h-8 w-8" onClick={handlePlay}>
              {scrollMode === 'vocal' ? (
                isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />
              ) : (
                isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />
              )}
            </Button>
          )}

          {scrollMode === 'auto' && (
            <div className="flex items-center gap-2 flex-1">
              <Gauge className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <Slider
                min={50} max={300} step={10}
                value={[speed]}
                onValueChange={v => setSpeed(v[0])}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-14 text-right">{speed} m/m</span>
            </div>
          )}

          {scrollMode === 'vocal' && isListening && (
            <div className="flex items-center gap-2 flex-1">
              <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
              <span className="text-xs text-muted-foreground truncate">Écoute en cours...</span>
            </div>
          )}
        </div>
      </div>

      {/* Settings dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Paramètres du téléprompteur</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div>
              <Label className="text-sm flex items-center gap-2">
                <Type className="h-4 w-4" /> Taille du texte : {fontSize}px
              </Label>
              <Slider min={16} max={48} step={2} value={[fontSize]} onValueChange={v => setFontSize(v[0])} />
            </div>
            {scrollMode === 'auto' && (
              <div>
                <Label className="text-sm flex items-center gap-2">
                  <Gauge className="h-4 w-4" /> Vitesse : {speed} mots/min
                </Label>
                <Slider min={50} max={300} step={10} value={[speed]} onValueChange={v => setSpeed(v[0])} />
              </div>
            )}
            {/* G2 settings */}
            <div className="border-t pt-4 space-y-3">
              <Label className="text-sm flex items-center gap-2">
                <Glasses className="h-4 w-4" /> EVEN G2
              </Label>
              <EvenG2Controls g2={g2} compact />
              {g2.isConnected && (
                <div className="flex items-center justify-between">
                  <Label htmlFor="g2-only" className="text-sm cursor-pointer">
                    Mode G2 seul (contenu sur lunettes uniquement)
                  </Label>
                  <Switch
                    id="g2-only"
                    checked={g2Only}
                    onCheckedChange={setG2Only}
                  />
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
