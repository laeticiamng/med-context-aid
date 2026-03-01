import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MedFiche, ListeningSession } from '@/lib/db';
import { FicheSDD, getFamilleColor } from '@/lib/ecos-types';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Search, FileText, GraduationCap, Clock, X, ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SearchResult {
  id: string;
  type: 'fiche' | 'sdd' | 'session';
  title: string;
  subtitle: string;
  numero?: number;
  famille?: string;
  route: string;
}

const MAX_RESULTS_PER_TYPE = 8;

function normalize(str: string) {
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const fiches = useLiveQuery(() => db.fiches.toArray()) ?? [];
  const sdd = useLiveQuery(() => db.fichesSDD.orderBy('numero').toArray()) ?? [];
  const sessions = useLiveQuery(() => db.sessions.orderBy('startedAt').reverse().toArray()) ?? [];

  // Reset query when opening
  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q || q.length < 2) return { fiches: [], sdd: [], sessions: [], total: 0 };

    // Search fiches
    const matchedFiches: SearchResult[] = fiches
      .filter(f => {
        const numMatch = q.replace(/\D/g, '') && extractNumericPrefix(f.titre).toString() === q.replace(/\D/g, '');
        return numMatch ||
          normalize(f.titre).includes(q) ||
          normalize(f.categorie).includes(q) ||
          f.tags.some(t => normalize(t).includes(q));
      })
      .slice(0, MAX_RESULTS_PER_TYPE)
      .map(f => ({
        id: `fiche-${f.id}`,
        type: 'fiche' as const,
        title: f.titre,
        subtitle: f.categorie,
        route: '/fiches',
      }));

    // Search SDD
    const matchedSdd: SearchResult[] = sdd
      .filter(f => {
        const numQ = q.replace(/\D/g, '');
        const numMatch = numQ && f.numero.toString() === numQ;
        return numMatch ||
          normalize(f.titre).includes(q) ||
          f.tags.some(t => normalize(t).includes(q)) ||
          f.specialites.some(s => normalize(s).includes(q)) ||
          f.abreviations.some(a => normalize(a).includes(q)) ||
          (f.resumeRapide && normalize(f.resumeRapide).includes(q));
      })
      .slice(0, MAX_RESULTS_PER_TYPE)
      .map(f => ({
        id: `sdd-${f.numero}`,
        type: 'sdd' as const,
        title: f.titre,
        subtitle: `Famille ${f.famille} • ${f.specialites.slice(0, 2).join(', ')}`,
        numero: f.numero,
        famille: f.famille,
        route: `/ecos?sdd=${f.numero}`,
      }));

    // Search sessions
    const matchedSessions: SearchResult[] = sessions
      .filter(s => normalize(s.transcription).includes(q) ||
        s.fichesDisplayed.some(fd => normalize(fd.titre).includes(q)))
      .slice(0, MAX_RESULTS_PER_TYPE)
      .map(s => ({
        id: `session-${s.id}`,
        type: 'session' as const,
        title: `Session du ${new Date(s.startedAt).toLocaleDateString('fr-FR', {
          day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit',
        })}`,
        subtitle: s.transcription.slice(0, 80) + (s.transcription.length > 80 ? '…' : ''),
        route: '/historique',
      }));

    return {
      fiches: matchedFiches,
      sdd: matchedSdd,
      sessions: matchedSessions,
      total: matchedFiches.length + matchedSdd.length + matchedSessions.length,
    };
  }, [query, fiches, sdd, sessions]);

  const handleSelect = useCallback((result: SearchResult) => {
    onOpenChange(false);
    navigate(result.route);
  }, [navigate, onOpenChange]);

  const typeIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'fiche': return <FileText className="h-4 w-4 text-primary shrink-0" />;
      case 'sdd': return <GraduationCap className="h-4 w-4 text-primary shrink-0" />;
      case 'session': return <Clock className="h-4 w-4 text-muted-foreground shrink-0" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden max-h-[85vh]">
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            autoFocus
            placeholder="Rechercher partout..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="border-0 shadow-none focus-visible:ring-0 px-0 text-base"
          />
          {query && (
            <button onClick={() => setQuery('')}>
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Results */}
        <ScrollArea className="max-h-[60vh]">
          {query.length < 2 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p>Tapez au moins 2 caractères</p>
              <p className="text-xs mt-1">Recherche dans fiches, SDD et historique</p>
            </div>
          ) : results.total === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              <p>Aucun résultat pour « {query} »</p>
            </div>
          ) : (
            <div className="py-2">
              {/* SDD Results */}
              {results.sdd.length > 0 && (
                <ResultSection
                  label="SDD"
                  icon={<GraduationCap className="h-3.5 w-3.5" />}
                  count={results.sdd.length}
                >
                  {results.sdd.map(r => (
                    <ResultItem key={r.id} result={r} onSelect={handleSelect} />
                  ))}
                </ResultSection>
              )}

              {/* Fiches Results */}
              {results.fiches.length > 0 && (
                <ResultSection
                  label="Fiches"
                  icon={<FileText className="h-3.5 w-3.5" />}
                  count={results.fiches.length}
                >
                  {results.fiches.map(r => (
                    <ResultItem key={r.id} result={r} onSelect={handleSelect} />
                  ))}
                </ResultSection>
              )}

              {/* Sessions Results */}
              {results.sessions.length > 0 && (
                <ResultSection
                  label="Historique"
                  icon={<Clock className="h-3.5 w-3.5" />}
                  count={results.sessions.length}
                >
                  {results.sessions.map(r => (
                    <ResultItem key={r.id} result={r} onSelect={handleSelect} />
                  ))}
                </ResultSection>
              )}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {results.total > 0 && (
          <div className="border-t border-border px-4 py-2 text-center">
            <p className="text-xs text-muted-foreground">
              {results.total} résultat{results.total > 1 ? 's' : ''} trouvé{results.total > 1 ? 's' : ''}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Sub-components ───

function ResultSection({ label, icon, count, children }: {
  label: string;
  icon: React.ReactNode;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-1">
      <div className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {icon}
        {label}
        <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">{count}</Badge>
      </div>
      {children}
    </div>
  );
}

function ResultItem({ result, onSelect }: { result: SearchResult; onSelect: (r: SearchResult) => void }) {
  return (
    <button
      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-accent/50 transition-colors"
      onClick={() => onSelect(result)}
    >
      {result.type === 'sdd' && result.numero ? (
        <span
          className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded text-white"
          style={{ backgroundColor: getFamilleColor(result.famille || 'I') }}
        >
          {result.numero}
        </span>
      ) : result.type === 'fiche' ? (
        <FileText className="h-4 w-4 text-primary shrink-0" />
      ) : (
        <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{result.title}</p>
        <p className="text-xs text-muted-foreground truncate">{result.subtitle}</p>
      </div>
      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
    </button>
  );
}

/** Extract numeric prefix from title like "1. Constipation" → 1 */
function extractNumericPrefix(titre: string): number {
  const match = titre.match(/^(\d+)\./);
  return match ? parseInt(match[1], 10) : Infinity;
}
