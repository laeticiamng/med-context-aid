import { useState, useMemo, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSearchParams } from 'react-router-dom';
import { db } from '@/lib/db';
import { FicheSDD, FAMILLES_SDD, DOMAINES_ECOS, getFamilleColor, getTombabiliteLabel } from '@/lib/ecos-types';
import { buildEcosSeedData } from '@/lib/ecos-seed-data';
import { buildAdditionalSddData } from '@/lib/ecos-seed-data-extra';
import { buildSddBatch1 } from '@/lib/sdd-batch-1';
import { buildSddBatch2 } from '@/lib/sdd-batch-2';
import { buildSddBatch3 } from '@/lib/sdd-batch-3';
import { buildSddBatch4 } from '@/lib/sdd-batch-4';
import { buildSddBatch5 } from '@/lib/sdd-batch-5';
import { buildSddStubsEnriched } from '@/lib/sdd-stubs-enriched';
import { rebuildIndexForSDD } from '@/lib/indexing';
import { CLINICAL_PATTERNS } from '@/lib/ecos-clinical-patterns';
import { deduplicateAndAudit, generateMissingSdd, inferSourceValidation } from '@/lib/sdd-audit';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { SddDetailView } from '@/components/ecos/SddDetailView';
import { EcosTraining } from '@/components/ecos/EcosTraining';
import { EcosDashboard } from '@/components/ecos/EcosDashboard';
import {
  Search, X, List, LayoutGrid, Star, Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type DisplayMode = 'list' | 'cards';

export default function EcosPage() {
  const [searchParams] = useSearchParams();
  const fichesSDD = useLiveQuery(() => db.fichesSDD.orderBy('numero').toArray()) ?? [];
  const [loaded, setLoaded] = useState(false);
  const [deepLinkSdd, setDeepLinkSdd] = useState<number | null>(null);

  // Seed ECOS data if empty
  useEffect(() => {
    db.fichesSDD.count().then(async count => {
      if (count === 0) {
        // Build all seed data
        const raw = [...buildEcosSeedData(), ...buildAdditionalSddData(), ...buildSddBatch1(), ...buildSddBatch2(), ...buildSddBatch3(), ...buildSddBatch4(), ...buildSddBatch5(), ...buildSddStubsEnriched()].map(s => ({
          ...s,
          presentationsTypiques: [...(s.presentationsTypiques || []), ...(CLINICAL_PATTERNS[s.numero] || [])],
        }));

        // Audit: deduplicate, fix titles, detect gaps
        const { cleaned, report } = deduplicateAndAudit(raw);

        // Generate stubs for missing SDDs
        const stubs = generateMissingSdd(report.missing);
        const allSdd = [...cleaned, ...stubs]
          .map(s => ({ ...s, sourceValidation: s.sourceValidation || inferSourceValidation(s) }))
          .sort((a, b) => a.numero - b.numero);

        await db.fichesSDD.bulkAdd(allSdd);
        const all = await db.fichesSDD.toArray();
        for (const sdd of all) await rebuildIndexForSDD(sdd);
        setLoaded(true);

        // Show audit report
        const parts: string[] = [`✅ ${allSdd.length}/356 SDD chargées`];
        if (report.duplicates.length > 0)
          parts.push(`🔄 ${report.duplicates.length} doublons fusionnés`);
        if (report.titlesUpdated > 0)
          parts.push(`📝 ${report.titlesUpdated} titres corrigés (réf. officielle)`);
        if (stubs.length > 0)
          parts.push(`⚠️ ${stubs.length} SDD créées comme fiches minimales`);
        if (report.missing.length === 0 && report.duplicates.length === 0)
          parts.push('🎯 Base complète, aucun trou ni doublon');
        toast.success(parts.join('\n'), { duration: 8000 });
      } else {
        // Run audit on existing data
        const existing = await db.fichesSDD.toArray();
        const { report } = deduplicateAndAudit(existing);
        if (report.missing.length > 0 || report.duplicates.length > 0) {
          const msg = [
            report.missing.length > 0 ? `⚠️ ${report.missing.length} SDD manquantes` : '',
            report.duplicates.length > 0 ? `🔄 ${report.duplicates.length} doublons détectés` : '',
            'Réinitialisez la base dans Paramètres pour corriger.',
          ].filter(Boolean).join('\n');
          toast.warning(msg, { duration: 6000 });
        }
        setLoaded(true);
      }
    });
  }, []);

  // Handle deep link ?sdd=NUM
  useEffect(() => {
    const sddNum = searchParams.get('sdd');
    if (sddNum && fichesSDD.length > 0) {
      setDeepLinkSdd(Number(sddNum));
    }
  }, [searchParams, fichesSDD]);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Tabs defaultValue={deepLinkSdd ? 'base' : 'base'} className="flex flex-col flex-1 min-h-0">
        <div className="sticky top-0 z-10 bg-background border-b border-border px-4 pt-3">
          <h1 className="text-lg font-bold mb-2">🎓 ECOS</h1>
          <TabsList className="w-full">
            <TabsTrigger value="base" className="flex-1 text-xs">Base SDD</TabsTrigger>
            <TabsTrigger value="entrainement" className="flex-1 text-xs">Entraînement</TabsTrigger>
            <TabsTrigger value="dashboard" className="flex-1 text-xs">Tableau de bord</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="base" className="flex-1 min-h-0 mt-0">
          <SddExplorer fichesSDD={fichesSDD} initialSddNumero={deepLinkSdd} />
        </TabsContent>

        <TabsContent value="entrainement" className="flex-1 min-h-0 mt-0">
          <EcosTraining fichesSDD={fichesSDD} />
        </TabsContent>

        <TabsContent value="dashboard" className="flex-1 min-h-0 mt-0">
          <EcosDashboard fichesSDD={fichesSDD} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── SDD Explorer ───
function SddExplorer({ fichesSDD, initialSddNumero }: { fichesSDD: FicheSDD[]; initialSddNumero?: number | null }) {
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
  }, [fichesSDD, search, filterFamilles, filterStatut]);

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
              <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setSearch('')}>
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

        <p className="text-xs text-muted-foreground">{filtered.length} / {fichesSDD.length} SDD</p>
      </div>

      {/* Results */}
      <ScrollArea className="flex-1">
        <div className={cn("p-4", displayMode === 'cards' ? 'space-y-2' : 'space-y-1')}>
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Aucune SDD trouvée</p>
          )}
          {filtered.map(sdd => (
            displayMode === 'cards' ? (
              <Card key={sdd.numero} className="overflow-hidden cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setSelectedSdd(sdd)}>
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
            ) : (
              <div
                key={sdd.numero}
                className="flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => setSelectedSdd(sdd)}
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
            )
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
