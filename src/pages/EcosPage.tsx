import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLiveQuery } from 'dexie-react-hooks';
import { List as VirtualList } from 'react-window';
import { useSearchParams } from 'react-router-dom';
import { db } from '@/lib/db';
import { FicheSDD, FAMILLES_SDD, DOMAINES_ECOS, getFamilleColor, getTombabiliteLabel } from '@/lib/ecos-types';
import { useSddSeed } from '@/hooks/use-sdd-seed';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { SddDetailView } from '@/components/ecos/SddDetailView';
import { EcosTraining } from '@/components/ecos/EcosTraining';
import { EcosDashboard } from '@/components/ecos/EcosDashboard';
import { GamificationDashboard } from '@/components/ecos/GamificationDashboard';
import { CommunicationHistoryGlobal } from '@/components/ecos/CommunicationHistoryGlobal';
import {
  Search, X, List, LayoutGrid, Star, Filter, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type DisplayMode = 'list' | 'cards';

export default function EcosPage() {
  const [searchParams] = useSearchParams();
  const sddReady = useSddSeed();
  const fichesSDD = useLiveQuery(() => db.fichesSDD.orderBy('numero').toArray()) ?? [];
  const [deepLinkSdd, setDeepLinkSdd] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('base');
  const [domainFilter, setDomainFilter] = useState<string | null>(null);

  // Handle deep link ?sdd=NUM
  useEffect(() => {
    const sddNum = searchParams.get('sdd');
    if (sddNum && fichesSDD.length > 0) {
      setDeepLinkSdd(Number(sddNum));
    }
  }, [searchParams, fichesSDD]);

  const handleDomainClick = useCallback((domain: string) => {
    setDomainFilter(domain);
    setActiveTab('base');
  }, []);

  if (!sddReady) {
    return <SddLoadingSkeleton />;
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Helmet><title>ECOS — MedContext</title><meta name="robots" content="noindex" /></Helmet>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1 min-h-0">
        <div className="sticky top-0 z-10 bg-background border-b border-border px-4 pt-3">
          <h1 className="text-lg font-bold mb-2">🎓 ECOS</h1>
          <TabsList className="w-full overflow-x-auto scrollbar-none">
            <TabsTrigger value="base" className="flex-1 text-[11px] sm:text-xs min-w-0 px-2">356 situations</TabsTrigger>
            <TabsTrigger value="entrainement" className="flex-1 text-[11px] sm:text-xs min-w-0 px-2">S'entraîner</TabsTrigger>
            <TabsTrigger value="gamification" className="flex-1 text-[11px] sm:text-xs min-w-0 px-2">Progression</TabsTrigger>
            <TabsTrigger value="dashboard" className="flex-1 text-[11px] sm:text-xs min-w-0 px-2">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="historique" className="flex-1 text-[11px] sm:text-xs min-w-0 px-2">Historique comm.</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="base" className="flex-1 min-h-0 mt-0">
          <SddExplorer fichesSDD={fichesSDD} initialSddNumero={deepLinkSdd} domainFilter={domainFilter} onClearDomainFilter={() => setDomainFilter(null)} />
        </TabsContent>

        <TabsContent value="entrainement" className="flex-1 min-h-0 mt-0">
          <EcosTraining fichesSDD={fichesSDD} />
        </TabsContent>

        <TabsContent value="gamification" className="flex-1 min-h-0 mt-0">
          <GamificationDashboard
            fichesSDD={fichesSDD}
            onNavigateToSdd={(num) => {
              setDeepLinkSdd(num);
              setActiveTab('base');
            }}
          />
        </TabsContent>

        <TabsContent value="dashboard" className="flex-1 min-h-0 mt-0">
          <EcosDashboard fichesSDD={fichesSDD} onDomainClick={handleDomainClick} />
        </TabsContent>

        <TabsContent value="historique" className="flex-1 min-h-0 mt-0">
          <CommunicationHistoryGlobal />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Loading Skeleton ───
function SddLoadingSkeleton() {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 pt-3">
        <h1 className="text-lg font-bold mb-2">🎓 ECOS</h1>
        <div className="flex gap-1 mb-3">
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 flex-1 rounded-md" />
        </div>
      </div>
      <div className="flex flex-col items-center justify-center flex-1 gap-4 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <div className="text-center space-y-1">
          <p className="text-sm font-medium">Chargement des 356 situations…</p>
          <p className="text-xs text-muted-foreground">Initialisation de la base de données</p>
        </div>
        <div className="w-full max-w-sm space-y-2 mt-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-6 w-8 rounded" />
              <Skeleton className="h-5 flex-1 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SDD Explorer ───
function SddExplorer({ fichesSDD, initialSddNumero, domainFilter, onClearDomainFilter }: { fichesSDD: FicheSDD[]; initialSddNumero?: number | null; domainFilter?: string | null; onClearDomainFilter?: () => void }) {
  const [search, setSearch] = useState('');
  const [filterFamilles, setFilterFamilles] = useState<string[]>([]);
  const [filterStatut, setFilterStatut] = useState<string>('');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('cards');
  const [selectedSdd, setSelectedSdd] = useState<FicheSDD | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Handle deep link
  useEffect(() => {
    if (initialSddNumero && fichesSDD.length > 0 && !selectedSdd) {
      const sdd = fichesSDD.find(f => f.numero === initialSddNumero);
      if (sdd) setSelectedSdd(sdd);
    }
  }, [initialSddNumero, fichesSDD]);

  const filtered = useMemo(() => {
    let result = fichesSDD;
    if (filterFamilles.length > 0) result = result.filter(f => filterFamilles.includes(f.famille));
    if (filterStatut) result = result.filter(f => f.statutRevision === filterStatut);
    if (domainFilter) result = result.filter(f => f.domainesECOS?.includes(domainFilter));
    if (search.trim()) {
      const q = search.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      result = result.filter(f => {
        const numMatch = f.numero.toString() === q.replace(/\D/g, '');
        const textMatch = f.titre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) ||
          f.tags.some(t => t.toLowerCase().includes(q)) ||
          f.specialites.some(s => s.toLowerCase().includes(q)) ||
          f.abreviations.some(a => a.toLowerCase().includes(q));
        return numMatch || textMatch;
      });
    }
    return result;
  }, [fichesSDD, search, filterFamilles, filterStatut, domainFilter]);

  const toggleFamille = (fam: string) => {
    setFilterFamilles(prev => prev.includes(fam) ? prev.filter(f => f !== fam) : [...prev, fam]);
  };

  if (selectedSdd) {
    return <SddDetailView sdd={selectedSdd} onBack={() => setSelectedSdd(null)} />;
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Search + controls */}
      <div className="px-4 py-3 space-y-2 border-b border-border">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="N°, titre, tag, spécialité..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && (
              <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setSearch('')} aria-label="Effacer la recherche">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <Button size="icon" variant={showFilters ? 'default' : 'outline'} className="shrink-0" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="h-4 w-4" />
          </Button>
          <Button size="icon" variant={displayMode === 'list' ? 'default' : 'ghost'} onClick={() => setDisplayMode('list')}>
            <List className="h-4 w-4" />
          </Button>
          <Button size="icon" variant={displayMode === 'cards' ? 'default' : 'ghost'} onClick={() => setDisplayMode('cards')}>
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>

        {showFilters && (
          <div className="space-y-2">
            {/* Famille filters */}
            <div className="flex flex-wrap gap-1">
              {FAMILLES_SDD.map(fam => (
                <button
                  key={fam.id}
                  aria-label={`Filtrer famille ${fam.id}: ${fam.label}`}
                  aria-pressed={filterFamilles.includes(fam.id)}
                  className={cn(
                    "text-xs px-2 py-1 rounded-full border transition-colors",
                    filterFamilles.includes(fam.id)
                      ? "border-transparent text-white"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                  style={filterFamilles.includes(fam.id) ? { backgroundColor: fam.color } : {}}
                  onClick={() => toggleFamille(fam.id)}
                >
                  {fam.id}. {fam.label.split(' ').slice(0, 2).join(' ')}
                </button>
              ))}
            </div>
            {/* Statut filter */}
            <div className="flex gap-1">
              {[
                { val: '', label: 'Tous' },
                { val: 'non_vue', label: 'Non vues' },
                { val: 'en_cours', label: 'En cours' },
                { val: 'maitrisee', label: 'Maîtrisées' },
              ].map(s => (
                <button
                  key={s.val}
                  className={cn(
                    "text-xs px-2 py-1 rounded transition-colors",
                    filterStatut === s.val ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  )}
                  onClick={() => setFilterStatut(s.val)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Domain filter badge */}
        {domainFilter && (
          <div className="flex items-center gap-2">
            <Badge variant="default" className="text-xs gap-1">
              🎯 {domainFilter}
              <button onClick={onClearDomainFilter} className="ml-1 hover:opacity-70">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          </div>
        )}

        <p className="text-xs text-muted-foreground">{filtered.length} / {fichesSDD.length} situations</p>
      </div>

      {/* Results — virtualized */}
      <div className="flex-1 min-h-0">
        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Aucune situation trouvée</p>
        ) : (
          <VirtualList<SddRowProps>
            rowCount={filtered.length}
            rowHeight={displayMode === 'cards' ? 120 : 40}
            overscanCount={8}
            style={{ height: '100%' }}
            rowProps={{ items: filtered, displayMode, onSelect: setSelectedSdd }}
            rowComponent={SddRow}
          />
        )}
      </div>
    </div>
  );
}

// ─── Virtualized row component ───
interface SddRowProps {
  items: FicheSDD[];
  displayMode: DisplayMode;
  onSelect: (sdd: FicheSDD) => void;
}

function SddRow({ index, style, items, displayMode, onSelect }: {
  index: number;
  style: React.CSSProperties;
  ariaAttributes: any;
} & SddRowProps) {
  const sdd = items[index];
  if (!sdd) return null;

  if (displayMode === 'cards') {
    return (
      <div style={{ ...style, paddingLeft: 16, paddingRight: 16, paddingTop: 4, paddingBottom: 4 }}>
        <Card className="overflow-hidden cursor-pointer hover:bg-accent/50 transition-colors h-full" onClick={() => onSelect(sdd)}>
          <div className="p-3 space-y-1">
            <div className="flex items-start gap-2">
              <span
                className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded text-white"
                style={{ backgroundColor: getFamilleColor(sdd.famille) }}
              >
                {sdd.numero}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm leading-tight">{sdd.titre}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-muted-foreground">Famille {sdd.famille}</span>
                  <span className="text-[10px]" style={{ color: getTombabiliteLabel(sdd.tombabilite).color }}>
                    🎯 {getTombabiliteLabel(sdd.tombabilite).label}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{'⭐'.repeat(sdd.difficulte)}</span>
                  {sdd.sourceValidation === 'college' && <span className="text-[9px] font-bold px-1 rounded bg-green-500/15 text-green-600">Collège</span>}
                  {sdd.sourceValidation === 'ia_enrichi' && <span className="text-[9px] font-bold px-1 rounded bg-yellow-500/15 text-yellow-600">IA</span>}
                  {sdd.sourceValidation === 'stub' && <span className="text-[9px] font-bold px-1 rounded bg-secondary text-muted-foreground">Min.</span>}
                </div>
              </div>
              {sdd.favori && <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 shrink-0" />}
            </div>
            {sdd.resumeRapide && (
              <p className="text-xs text-muted-foreground line-clamp-2">{sdd.resumeRapide}</p>
            )}
            {sdd.specialites.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {sdd.specialites.slice(0, 3).map(s => (
                  <span key={s} className="text-[10px] rounded-full bg-secondary px-1.5 py-0.5">{s}</span>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ ...style, paddingLeft: 16, paddingRight: 16 }}>
      <div
        className="flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => onSelect(sdd)}
      >
        <span
          className="shrink-0 text-[10px] font-bold px-1 py-0.5 rounded text-white w-8 text-center"
          style={{ backgroundColor: getFamilleColor(sdd.famille) }}
        >
          {sdd.numero}
        </span>
        <span className="text-sm flex-1 truncate">{sdd.titre}</span>
        <span className="text-[10px]" style={{ color: getTombabiliteLabel(sdd.tombabilite).color }}>
          {getTombabiliteLabel(sdd.tombabilite).label}
        </span>
      </div>
    </div>
  );
}
