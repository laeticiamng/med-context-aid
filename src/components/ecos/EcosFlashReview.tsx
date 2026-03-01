import { useState, useEffect, useCallback, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FicheSDD, FAMILLES_SDD, getTombabiliteLabel } from '@/lib/ecos-types';
import { sm2, mapStatusToQuality, getDueCards, countDueToday } from '@/lib/spaced-repetition';
import { recordActivity } from '@/lib/gamification';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  CheckCircle2, AlertTriangle, Eye, RotateCcw, Shuffle, ChevronLeft,
  Star, BookOpen, Filter, Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type RevisionStatus = 'maitrisee' | 'en_cours' | 'non_vue';
type FilterMode = 'all' | 'non_vue' | 'en_cours' | 'maitrisee' | 'favori' | 'spaced';

export default function EcosFlashReview({ onBack }: { onBack: () => void }) {
  const allSdd = useLiveQuery(() => db.fichesSDD.orderBy('numero').toArray()) ?? [];

  const [filterFamille, setFilterFamille] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<FilterMode>('all');
  const [deck, setDeck] = useState<FicheSDD[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ maitrisee: 0, en_cours: 0, non_vue: 0 });
  const [started, setStarted] = useState(false);

  // Touch/swipe handling
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | 'up' | null>(null);

  // Build deck from filters
  const buildDeck = useCallback(() => {
    let filtered = [...allSdd];
    if (filterFamille !== 'all') {
      filtered = filtered.filter(s => s.famille === filterFamille);
    }
    if (filterStatus === 'favori') {
      filtered = filtered.filter(s => s.favori);
    } else if (filterStatus === 'spaced') {
      filtered = getDueCards(filtered);
    } else if (filterStatus !== 'all') {
      filtered = filtered.filter(s => s.statutRevision === filterStatus);
    }
    // Shuffle (except spaced mode which is already sorted by urgency)
    if (filterStatus !== 'spaced') {
      for (let i = filtered.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
      }
    }
    setDeck(filtered);
    setCurrentIndex(0);
    setFlipped(false);
    setSessionStats({ maitrisee: 0, en_cours: 0, non_vue: 0 });
  }, [allSdd, filterFamille, filterStatus]);

  const currentCard = deck[currentIndex] ?? null;
  const progress = deck.length > 0 ? ((currentIndex) / deck.length) * 100 : 0;
  const isFinished = started && deck.length > 0 && currentIndex >= deck.length;

  // Update SDD revision status in DB + spaced repetition
  const markCard = useCallback(async (status: RevisionStatus) => {
    if (!currentCard?.id) return;

    const quality = mapStatusToQuality(status);
    const result = sm2(
      quality,
      currentCard.easeFactor ?? 2.5,
      currentCard.interval ?? 0,
      currentCard.datesDernieresRevisions?.length ?? 0,
    );

    await db.fichesSDD.update(currentCard.id, {
      statutRevision: status,
      datesDernieresRevisions: [
        ...(currentCard.datesDernieresRevisions || []),
        new Date().toISOString(),
      ],
      easeFactor: result.easeFactor,
      interval: result.interval,
      nextReviewDate: result.nextReviewDate,
    });

    // Record gamification activity
    const updatedSdd = await db.fichesSDD.orderBy('numero').toArray();
    const { newBadges } = await recordActivity(updatedSdd);
    for (const b of newBadges) {
      toast.success(`${b.icon} Badge débloqué : ${b.label}`);
    }

    setSessionStats(prev => ({ ...prev, [status]: prev[status] + 1 }));
    setSwipeDirection(status === 'maitrisee' ? 'right' : status === 'en_cours' ? 'left' : 'up');

    setTimeout(() => {
      setSwipeDirection(null);
      setSwipeOffset(0);
      setFlipped(false);
      setCurrentIndex(prev => prev + 1);
    }, 250);
  }, [currentCard]);

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - touchStartX.current;
    setSwipeOffset(dx);
  };

  const handleTouchEnd = () => {
    if (Math.abs(swipeOffset) > 100) {
      markCard(swipeOffset > 0 ? 'maitrisee' : 'en_cours');
    } else {
      setSwipeOffset(0);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!started || isFinished) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped(f => !f); }
      if (e.key === 'ArrowRight') markCard('maitrisee');
      if (e.key === 'ArrowLeft') markCard('en_cours');
      if (e.key === 'ArrowUp') markCard('non_vue');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [started, isFinished, markCard]);

  // ─── Setup screen ───
  if (!started) {
    const dueCount = countDueToday(allSdd);
    const counts = {
      total: allSdd.length,
      non_vue: allSdd.filter(s => s.statutRevision === 'non_vue').length,
      en_cours: allSdd.filter(s => s.statutRevision === 'en_cours').length,
      maitrisee: allSdd.filter(s => s.statutRevision === 'maitrisee').length,
    };

    return (
      <div className="flex flex-col flex-1 min-h-0">
        <div className="shrink-0 flex items-center gap-2 px-4 py-3 border-b border-border">
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onBack}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-bold">Révision Flash ECOS</h1>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            {/* Stats overview */}
            {dueCount > 0 && (
              <div className="rounded-lg bg-primary/10 border border-primary/20 p-3 flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-bold text-primary">{dueCount} carte(s) à revoir aujourd'hui</p>
                  <p className="text-xs text-muted-foreground">Mode répétition espacée</p>
                </div>
                <Button size="sm" className="ml-auto shrink-0" onClick={() => { setFilterStatus('spaced'); buildDeck(); setStarted(true); }}>
                  Lancer
                </Button>
              </div>
            )}

            {/* Stats overview */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-secondary p-3 text-center">
                <Eye className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-bold">{counts.non_vue}</p>
                <p className="text-xs text-muted-foreground">Pas vues</p>
              </div>
              <div className="rounded-lg bg-secondary p-3 text-center">
                <AlertTriangle className="h-5 w-5 mx-auto mb-1 text-[hsl(var(--mc-confidence-mid))]" />
                <p className="text-2xl font-bold">{counts.en_cours}</p>
                <p className="text-xs text-muted-foreground">À revoir</p>
              </div>
              <div className="rounded-lg bg-secondary p-3 text-center">
                <CheckCircle2 className="h-5 w-5 mx-auto mb-1 text-[hsl(var(--mc-confidence-high))]" />
                <p className="text-2xl font-bold">{counts.maitrisee}</p>
                <p className="text-xs text-muted-foreground">Maîtrisées</p>
              </div>
            </div>

            {/* Filters */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4" /> Configurer le paquet
              </h2>
              <div>
                <label className="text-xs text-muted-foreground">Famille</label>
                <Select value={filterFamille} onValueChange={setFilterFamille}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les familles ({counts.total})</SelectItem>
                    {FAMILLES_SDD.map(f => {
                      const c = allSdd.filter(s => s.famille === f.id).length;
                      return <SelectItem key={f.id} value={f.id}>{f.id} – {f.label} ({c})</SelectItem>;
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Statut</label>
                <Select value={filterStatus} onValueChange={v => setFilterStatus(v as FilterMode)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="non_vue">Pas vues uniquement</SelectItem>
                    <SelectItem value="en_cours">À revoir uniquement</SelectItem>
                    <SelectItem value="maitrisee">Maîtrisées uniquement</SelectItem>
                    <SelectItem value="favori">⭐ Favoris uniquement</SelectItem>
                    <SelectItem value="spaced">🔁 Répétition espacée (dues)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Start button */}
            <Button
              className="w-full h-12 text-base gap-2"
              onClick={() => { buildDeck(); setStarted(true); }}
              disabled={allSdd.length === 0}
            >
              <Shuffle className="h-5 w-5" />
              Lancer la révision
            </Button>
          </div>
        </ScrollArea>
      </div>
    );
  }

  // ─── Finished screen ───
  if (isFinished) {
    const total = sessionStats.maitrisee + sessionStats.en_cours + sessionStats.non_vue;
    return (
      <div className="flex flex-col flex-1 min-h-0 items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-sm">
          <BookOpen className="h-12 w-12 mx-auto text-primary" />
          <h2 className="text-xl font-bold">Session terminée !</h2>
          <p className="text-muted-foreground">{total} fiches révisées</p>

          <div className="grid grid-cols-3 gap-3 my-6">
            <div className="rounded-lg bg-[hsl(var(--mc-confidence-high)/0.15)] p-3 text-center">
              <p className="text-2xl font-bold text-[hsl(var(--mc-confidence-high))]">{sessionStats.maitrisee}</p>
              <p className="text-xs text-muted-foreground">Maîtrisées</p>
            </div>
            <div className="rounded-lg bg-[hsl(var(--mc-confidence-mid)/0.15)] p-3 text-center">
              <p className="text-2xl font-bold text-[hsl(var(--mc-confidence-mid))]">{sessionStats.en_cours}</p>
              <p className="text-xs text-muted-foreground">À revoir</p>
            </div>
            <div className="rounded-lg bg-secondary p-3 text-center">
              <p className="text-2xl font-bold">{sessionStats.non_vue}</p>
              <p className="text-xs text-muted-foreground">Pas vues</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 gap-2" onClick={() => { buildDeck(); setCurrentIndex(0); }}>
              <RotateCcw className="h-4 w-4" /> Recommencer
            </Button>
            <Button className="flex-1" onClick={() => setStarted(false)}>
              Nouveau paquet
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Flashcard view ───
  const statusBadgeColor = (s: string) =>
    s === 'maitrisee' ? 'bg-[hsl(var(--mc-confidence-high)/0.15)] text-[hsl(var(--mc-confidence-high))]'
    : s === 'en_cours' ? 'bg-[hsl(var(--mc-confidence-mid)/0.15)] text-[hsl(var(--mc-confidence-mid))]'
    : 'bg-secondary text-muted-foreground';

  const tombInfo = currentCard ? getTombabiliteLabel(currentCard.tombabilite) : null;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Top bar */}
      <div className="shrink-0 px-4 py-2 border-b border-border flex items-center gap-3">
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setStarted(false)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <Progress value={progress} className="h-1.5" />
        </div>
        <span className="text-xs text-muted-foreground shrink-0">
          {currentIndex + 1}/{deck.length}
        </span>
      </div>

      {/* Card area */}
      <div className="flex-1 flex items-center justify-center p-4 min-h-0 overflow-hidden">
        <div
          ref={cardRef}
          className={cn(
            "w-full max-w-md transition-transform duration-200 cursor-pointer select-none",
            swipeDirection === 'right' && 'translate-x-[120%] rotate-12 opacity-0',
            swipeDirection === 'left' && '-translate-x-[120%] -rotate-12 opacity-0',
            swipeDirection === 'up' && '-translate-y-[120%] opacity-0',
          )}
          style={{ transform: swipeDirection ? undefined : `translateX(${swipeOffset}px) rotate(${swipeOffset * 0.05}deg)` }}
          onClick={() => setFlipped(f => !f)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Swipe hint overlays */}
          {swipeOffset > 50 && (
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <span className="text-3xl font-bold text-[hsl(var(--mc-confidence-high))] bg-background/80 rounded-full px-6 py-2">Maîtrisé ✓</span>
            </div>
          )}
          {swipeOffset < -50 && (
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <span className="text-3xl font-bold text-[hsl(var(--mc-confidence-mid))] bg-background/80 rounded-full px-6 py-2">À revoir ⟲</span>
            </div>
          )}

          <div className={cn(
            "rounded-xl border-2 border-border bg-card shadow-lg min-h-[50vh] flex flex-col relative overflow-hidden",
            flipped && "border-primary/30"
          )}>
            {/* Card header */}
            <div className="shrink-0 p-4 border-b border-border bg-secondary/30">
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge variant="outline" className="text-xs">
                  SDD {currentCard?.numero}
                </Badge>
                <div className="flex items-center gap-1.5">
                  {tombInfo && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ color: tombInfo.color, backgroundColor: `${tombInfo.color}20` }}>
                      {tombInfo.label}
                    </span>
                  )}
                  <Badge className={cn("text-[10px]", statusBadgeColor(currentCard?.statutRevision ?? 'non_vue'))}>
                    {currentCard?.statutRevision === 'maitrisee' ? 'Maîtrisée' :
                     currentCard?.statutRevision === 'en_cours' ? 'À revoir' : 'Pas vue'}
                  </Badge>
                </div>
              </div>
              <h2 className="text-lg font-bold leading-tight">{currentCard?.titre}</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Famille {currentCard?.famille} · {currentCard?.familleLabel}
              </p>
            </div>

            {/* Card body */}
            <ScrollArea className="flex-1 min-h-0">
              <div className="p-4">
                {!flipped ? (
                  /* FRONT: just titre + tags hint */
                  <div className="flex flex-col items-center justify-center min-h-[25vh] text-center gap-4">
                    <p className="text-muted-foreground text-sm">Tapez pour retourner</p>
                    {currentCard?.tags && currentCard.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 justify-center">
                        {currentCard.tags.slice(0, 5).map(t => (
                          <span key={t} className="text-[10px] rounded-full bg-secondary px-2 py-0.5 text-muted-foreground">{t}</span>
                        ))}
                      </div>
                    )}
                    {currentCard?.specialites && currentCard.specialites.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {currentCard.specialites.join(' · ')}
                      </p>
                    )}
                  </div>
                ) : (
                  /* BACK: full content */
                  <div className="space-y-3 text-sm">
                    {currentCard?.resumeRapide && (
                      <div className="rounded-md bg-primary/5 p-3 border border-primary/10">
                        <p className="text-xs font-semibold text-primary mb-1">Résumé rapide</p>
                        <p className="leading-relaxed">{currentCard.resumeRapide}</p>
                      </div>
                    )}

                    {currentCard?.reflexesECOS && currentCard.reflexesECOS.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Réflexes ECOS</p>
                        <ul className="space-y-1">
                          {currentCard.reflexesECOS.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span className="text-[hsl(var(--mc-glow))] mt-0.5">→</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {currentCard?.piegesFrequents && currentCard.piegesFrequents.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-destructive mb-1">Pièges fréquents</p>
                        <ul className="space-y-1">
                          {currentCard.piegesFrequents.map((p, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <AlertTriangle className="h-3 w-3 text-destructive mt-0.5 shrink-0" />
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {currentCard?.aNeJamaisOublier && currentCard.aNeJamaisOublier.length > 0 && (
                      <div className="rounded-md bg-destructive/5 p-3 border border-destructive/10">
                        <p className="text-xs font-semibold text-destructive mb-1">À ne jamais oublier</p>
                        <ul className="space-y-0.5">
                          {currentCard.aNeJamaisOublier.map((a, i) => (
                            <li key={i} className="text-sm">⚠️ {a}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {currentCard?.etiologiesPrincipales && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Étiologies principales</p>
                        <p className="leading-relaxed whitespace-pre-wrap">{currentCard.etiologiesPrincipales}</p>
                      </div>
                    )}

                    {currentCard?.signesGravite && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Signes de gravité</p>
                        <p className="leading-relaxed whitespace-pre-wrap">{currentCard.signesGravite}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* Bottom action buttons */}
      <div className="shrink-0 border-t border-border bg-card px-4 py-3">
        <div className="flex gap-2 max-w-md mx-auto">
          <Button
            variant="outline"
            className="flex-1 gap-1.5 border-[hsl(var(--mc-confidence-mid))] text-[hsl(var(--mc-confidence-mid))] hover:bg-[hsl(var(--mc-confidence-mid)/0.1)]"
            onClick={() => markCard('en_cours')}
          >
            <AlertTriangle className="h-4 w-4" />
            À revoir
          </Button>
          <Button
            variant="outline"
            className="flex-1 gap-1.5"
            onClick={() => markCard('non_vue')}
          >
            <Eye className="h-4 w-4" />
            Pas vu
          </Button>
          <Button
            variant="outline"
            className="flex-1 gap-1.5 border-[hsl(var(--mc-confidence-high))] text-[hsl(var(--mc-confidence-high))] hover:bg-[hsl(var(--mc-confidence-high)/0.1)]"
            onClick={() => markCard('maitrisee')}
          >
            <CheckCircle2 className="h-4 w-4" />
            Maîtrisé
          </Button>
        </div>
        <p className="text-[10px] text-center text-muted-foreground mt-2">
          ← Swipe gauche : À revoir · Swipe droit : Maîtrisé · ↑ Haut : Pas vu →
        </p>
      </div>
    </div>
  );
}
