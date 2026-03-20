import { useState, useEffect, useRef } from 'react';
import { db } from '@/lib/db';
import { supabase } from '@/integrations/supabase/client';
import { FicheSDD } from '@/lib/ecos-types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, CheckCircle2, XCircle, Pause, Play } from 'lucide-react';
import { toast } from 'sonner';

const DELAY_BETWEEN_CALLS_MS = 3000; // 3s entre chaque appel pour éviter le rate limit

type EnrichStatus = 'pending' | 'enriching' | 'done' | 'error';

interface StubEntry {
  id: number;
  numero: number;
  titre: string;
  famille: string;
  specialites: string[];
  status: EnrichStatus;
  error?: string;
}

export function BatchEnrichment() {
  const [stubs, setStubs] = useState<StubEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const abortRef = useRef(false);
  const pausedRef = useRef(false);

  // Load stubs on mount
  useEffect(() => {
    loadStubs();
  }, []);

  const loadStubs = async () => {
    setLoading(true);
    const allSdd = await db.fichesSDD.toArray();
    const stubList = allSdd
      .filter(s => isStub(s))
      .sort((a, b) => a.numero - b.numero)
      .map(s => ({
        id: s.id!,
        numero: s.numero,
        titre: s.titre,
        famille: s.famille,
        specialites: s.specialites || [],
        status: 'pending' as EnrichStatus,
      }));
    setStubs(stubList);
    setLoading(false);
  };

  const isStub = (s: FicheSDD): boolean => {
    if (s.sourceValidation === 'ia_enrichi') return false;
    if (s.sourceValidation === 'stub') return true;
    // Also consider entries with empty content as stubs
    return !s.resumeRapide && !s.interrogatoireCible && !s.examenCliniqueCible;
  };

  const enrichOne = async (stub: StubEntry): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('enrich-sdd', {
        body: {
          sddNumero: stub.numero,
          sddTitre: stub.titre,
          famille: stub.famille,
          specialites: stub.specialites,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      await db.fichesSDD.update(stub.id, { ...data, sourceValidation: 'ia_enrichi' });
      return true;
    } catch (e: unknown) {
      // Retry once on 429
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes('429') || msg.includes('Trop de requêtes')) {
        await sleep(10000); // wait 10s on rate limit
        try {
          const { data, error } = await supabase.functions.invoke('enrich-sdd', {
            body: {
              sddNumero: stub.numero,
              sddTitre: stub.titre,
              famille: stub.famille,
              specialites: stub.specialites,
            },
          });
          if (error) throw error;
          if (data?.error) throw new Error(data.error);
          await db.fichesSDD.update(stub.id, { ...data, sourceValidation: 'ia_enrichi' });
          return true;
        } catch {
          throw e;
        }
      }
      throw e;
    }
  };

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  const startEnrichment = async () => {
    setRunning(true);
    setPaused(false);
    abortRef.current = false;

    let done = 0;
    let errors = 0;

    for (let i = 0; i < stubs.length; i++) {
      if (abortRef.current) break;

      // Wait while paused
      while (pausedRef.current && !abortRef.current) {
        await sleep(500);
      }
      if (abortRef.current) break;

      const stub = stubs[i];
      if (stub.status === 'done') {
        done++;
        continue;
      }

      // Update status to enriching
      setStubs(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'enriching' } : s));

      try {
        await enrichOne(stub);
        done++;
        setDoneCount(done);
        setStubs(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'done' } : s));
      } catch (e: unknown) {
        errors++;
        setErrorCount(errors);
        const errMsg = e instanceof Error ? e.message : 'Erreur';
        setStubs(prev => prev.map((s, idx) =>
          idx === i ? { ...s, status: 'error', error: errMsg } : s
        ));
      }

      // Delay between calls
      if (i < stubs.length - 1 && !abortRef.current) {
        await sleep(DELAY_BETWEEN_CALLS_MS);
      }
    }

    setRunning(false);
    if (!abortRef.current) {
      toast.success(`Enrichissement terminé : ${done} réussies, ${errors} erreurs`);
    }
  };

  const stopEnrichment = () => {
    abortRef.current = true;
    setPaused(false);
    setRunning(false);
  };

  const togglePause = () => {
    setPaused(prev => {
      pausedRef.current = !prev;
      return !prev;
    });
  };

  const progress = stubs.length > 0 ? ((doneCount + errorCount) / stubs.length) * 100 : 0;

  if (loading) {
    return (
      <Card>
        <CardContent className="py-6 text-center text-muted-foreground text-sm">
          <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
          Analyse des SDD minimales...
        </CardContent>
      </Card>
    );
  }

  if (stubs.length === 0) {
    return (
      <Card>
        <CardContent className="py-6 text-center text-sm">
          <CheckCircle2 className="h-5 w-5 text-green-500 mx-auto mb-2" />
          <p className="text-muted-foreground">Toutes les SDD sont déjà enrichies !</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4" /> Enrichissement IA des SDD minimales
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          <strong>{stubs.length}</strong> SDD avec contenu minimal détectées.
          L'enrichissement IA complète automatiquement chaque fiche (~3s par SDD).
        </p>

        {/* Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{doneCount} / {stubs.length} enrichies</span>
            {errorCount > 0 && <span className="text-destructive">{errorCount} erreurs</span>}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Controls */}
        <div className="flex gap-2">
          {!running ? (
            <Button
              size="sm"
              className="gap-2"
              onClick={startEnrichment}
              disabled={doneCount + errorCount >= stubs.length}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {doneCount > 0 ? 'Reprendre' : 'Lancer l\'enrichissement'}
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" className="gap-2" onClick={togglePause}>
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {paused ? 'Reprendre' : 'Pause'}
              </Button>
              <Button size="sm" variant="destructive" onClick={stopEnrichment}>
                Arrêter
              </Button>
            </>
          )}
        </div>

        {/* List */}
        <ScrollArea className="max-h-48">
          <div className="space-y-1">
            {stubs.map(s => (
              <div key={s.id} className="flex items-center gap-2 text-xs py-1 px-2 rounded-md bg-muted/30">
                {s.status === 'pending' && <span className="w-4 h-4 rounded-full border border-muted-foreground/30" />}
                {s.status === 'enriching' && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                {s.status === 'done' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                {s.status === 'error' && <XCircle className="h-4 w-4 text-destructive" />}
                <Badge variant="outline" className="text-[10px] px-1 py-0">{s.numero}</Badge>
                <span className="truncate flex-1">{s.titre}</span>
                {s.error && <span className="text-destructive truncate max-w-[120px]">{s.error}</span>}
              </div>
            ))}
          </div>
        </ScrollArea>

        <p className="text-[10px] text-muted-foreground">
          ⚠️ L'enrichissement utilise des crédits IA. Vous pouvez mettre en pause ou arrêter à tout moment.
        </p>
      </CardContent>
    </Card>
  );
}
