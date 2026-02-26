import { useState, useEffect, useRef, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MedFiche } from '@/lib/db';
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
  ChevronLeft, Settings, Type, Gauge, X, Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import EcosFlashReview from '@/components/ecos/EcosFlashReview';

type PageMode = 'teleprompter' | 'flash';
type ScrollMode = 'manual' | 'auto' | 'vocal';

export default function TeleprompterPage() {
  const [pageMode, setPageMode] = useState<PageMode>('teleprompter');
  const fiches = useLiveQuery(() => db.fiches.orderBy('titre').toArray()) ?? [];
  const [selectedFiche, setSelectedFiche] = useState<MedFiche | null>(null);
  const [scrollMode, setScrollMode] = useState<ScrollMode>('manual');
  const [speed, setSpeed] = useState(140);
  const [fontSize, setFontSize] = useState(24);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [search, setSearch] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Vocal sync
  const { isListening, start: startMic, stop: stopMic, transcript } = useSpeechRecognition({
    lang: 'fr-FR',
  });

  // Filter fiches
  const filtered = fiches.filter(f => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return f.titre.toLowerCase().includes(q) || f.categorie.toLowerCase().includes(q) ||
      f.tags.some(t => t.toLowerCase().includes(q));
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
    if (scrollMode !== 'vocal' || !isListening || !contentRef.current || !selectedFiche) return;
    const words = transcript.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    if (words.length === 0) return;
    const lastWord = words[words.length - 1];
    const content = selectedFiche.contenu.toLowerCase();
    const idx = content.indexOf(lastWord);
    if (idx > -1) {
      const ratio = idx / content.length;
      contentRef.current.scrollTop = ratio * contentRef.current.scrollHeight;
    }
  }, [transcript, scrollMode, isListening, selectedFiche]);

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
    setSelectedFiche(f);
    db.fiches.update(f.id!, { hits: f.hits + 1 });
    if (contentRef.current) contentRef.current.scrollTop = 0;
  };

  // ─── Flash mode ───
  if (pageMode === 'flash') {
    return <EcosFlashReview onBack={() => setPageMode('teleprompter')} />;
  }

  // ─── Fiche selection view ───
  if (!selectedFiche) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <div className="sticky top-0 z-10 bg-background border-b border-border px-4 py-3 space-y-3">
          <h1 className="text-lg font-bold">Téléprompteur</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Rechercher une fiche..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && (
              <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setSearch('')}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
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
            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground py-8">Aucune fiche trouvée</p>
            )}
            {filtered.map(f => (
              <Card key={f.id} className="overflow-hidden cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => selectFiche(f)}>
                <div className="p-3">
                  <p className="font-medium text-sm leading-tight">{f.titre}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{f.categorie}</p>
                </div>
              </Card>
            ))}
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
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setSelectedFiche(null); setIsPlaying(false); stopMic(); }}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-sm font-semibold flex-1 truncate">{selectedFiche.titre}</h2>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSettingsOpen(true)}>
          <Settings className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={toggleFullscreen}>
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </Button>
      </div>

      {/* Content */}
      <div
        ref={contentRef}
        className="flex-1 overflow-y-auto px-6 py-8"
        style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}
      >
        {selectedFiche.resumeRapide && (
          <div className="mb-6 pb-4 border-b border-border">
            <p className="text-[0.85em] font-medium text-muted-foreground mb-1">Résumé</p>
            <p>{selectedFiche.resumeRapide}</p>
          </div>
        )}
        <div className="whitespace-pre-wrap">{selectedFiche.contenu}</div>
      </div>

      {/* Bottom controls */}
      <div className="shrink-0 border-t border-border bg-background/95 px-4 py-2">
        <div className="flex items-center gap-3">
          {/* Scroll mode selector */}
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

          {/* Play/pause for auto and vocal modes */}
          {scrollMode !== 'manual' && (
            <Button size="icon" variant="outline" className="h-8 w-8" onClick={handlePlay}>
              {scrollMode === 'vocal' ? (
                isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />
              ) : (
                isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />
              )}
            </Button>
          )}

          {/* Speed slider for auto mode */}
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

          {/* Vocal indicator */}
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
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
