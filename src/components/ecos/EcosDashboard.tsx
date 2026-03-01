import { useMemo } from 'react';
import { FicheSDD, FAMILLES_SDD, DOMAINES_ECOS } from '@/lib/ecos-types';
import { COMPETENCES_GENERIQUES } from '@/lib/r2c-competences';
import { countDueToday } from '@/lib/spaced-repetition';
import { printSddSheet } from '@/lib/pdf-export';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Clock, Printer } from 'lucide-react';
import { CommunicationDashboard } from './CommunicationDashboard';
import { EcosRulesReference } from './EcosRulesReference';

export function EcosDashboard({ fichesSDD, onDomainClick }: { fichesSDD: FicheSDD[]; onDomainClick?: (domain: string) => void }) {
  const stats = useMemo(() => {
    const total = fichesSDD.length;
    const vues = fichesSDD.filter(f => f.statutRevision !== 'non_vue').length;
    const maitrisees = fichesSDD.filter(f => f.statutRevision === 'maitrisee').length;
    const enCours = fichesSDD.filter(f => f.statutRevision === 'en_cours').length;
    const dueToday = countDueToday(fichesSDD);

    const parFamille = FAMILLES_SDD.map(fam => {
      const fiches = fichesSDD.filter(f => f.famille === fam.id);
      return {
        ...fam,
        total: fiches.length,
        maitrisees: fiches.filter(f => f.statutRevision === 'maitrisee').length,
        enCours: fiches.filter(f => f.statutRevision === 'en_cours').length,
      };
    });

    // Progression par domaine ECOS
    const parDomaine = DOMAINES_ECOS.map(domaine => {
      const fiches = fichesSDD.filter(f => f.domainesECOS?.includes(domaine));
      const total = fiches.length;
      const maitrisees = fiches.filter(f => f.statutRevision === 'maitrisee').length;
      const enCours = fiches.filter(f => f.statutRevision === 'en_cours').length;
      const pct = total > 0 ? Math.round((maitrisees / total) * 100) : 0;
      return { domaine, total, maitrisees, enCours, pct };
    }).filter(d => d.total > 0);

    // Top 5 SDD les moins révisées (non maitrisées, triées par nb de révisions)
    const lacunes = [...fichesSDD]
      .filter(f => f.statutRevision !== 'maitrisee')
      .sort((a, b) => (a.datesDernieresRevisions?.length ?? 0) - (b.datesDernieresRevisions?.length ?? 0))
      .slice(0, 5);

    // Source validation stats
    const sourceStats = {
      college: fichesSDD.filter(f => f.sourceValidation === 'college').length,
      ia: fichesSDD.filter(f => f.sourceValidation === 'ia_enrichi').length,
      stub: fichesSDD.filter(f => f.sourceValidation === 'stub').length,
    };

    // Compétences génériques progression
    const parCompetence = COMPETENCES_GENERIQUES.map(cg => {
      const fiches = fichesSDD.filter(f => f.competencesGeneriques?.some(c => c.code === cg.code));
      const total = fiches.length;
      const maitrisees = fiches.filter(f => f.statutRevision === 'maitrisee').length;
      const pct = total > 0 ? Math.round((maitrisees / total) * 100) : 0;
      return { ...cg, total, maitrisees, pct };
    });

    // Items R2C coverage
    const allItemsA = fichesSDD.flatMap(f => (f.itemsConnaissanceR2C || []).filter(i => i.rang === 'A'));
    const allItemsB = fichesSDD.flatMap(f => (f.itemsConnaissanceR2C || []).filter(i => i.rang === 'B'));
    const sddWithItems = fichesSDD.filter(f => (f.itemsConnaissanceR2C || []).length > 0).length;

    return { total, vues, maitrisees, enCours, dueToday, parFamille, parDomaine, lacunes, sourceStats, parCompetence, itemsR2C: { rangA: allItemsA.length, rangB: allItemsB.length, sddCovered: sddWithItems } };
  }, [fichesSDD]);

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4">
        {/* Due today */}
        {stats.dueToday > 0 && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="pt-4 flex items-center gap-3">
              <Clock className="h-6 w-6 text-primary shrink-0" />
              <div>
                <p className="text-lg font-bold text-primary">{stats.dueToday}</p>
                <p className="text-xs text-muted-foreground">cartes à revoir aujourd'hui</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Overview */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Progression SDD</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{stats.vues}</p>
                <p className="text-xs text-muted-foreground">Vues</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-500">{stats.maitrisees}</p>
                <p className="text-xs text-muted-foreground">Maîtrisées</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-500">{stats.enCours}</p>
                <p className="text-xs text-muted-foreground">En cours</p>
              </div>
            </div>
            <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden flex">
              <div className="bg-green-500 transition-all" style={{ width: `${(stats.maitrisees / Math.max(stats.total, 1)) * 100}%` }} />
              <div className="bg-orange-500 transition-all" style={{ width: `${(stats.enCours / Math.max(stats.total, 1)) * 100}%` }} />
            </div>
            <p className="text-xs text-muted-foreground text-center mt-1">
              {stats.maitrisees + stats.enCours}/{stats.total} SDD ({Math.round((stats.maitrisees / Math.max(stats.total, 1)) * 100)}% maîtrisées)
            </p>
          </CardContent>
        </Card>

        {/* Progression par domaine ECOS */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Progression par domaine ECOS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.parDomaine.map(d => (
              <div key={d.domaine} className="space-y-1 cursor-pointer hover:bg-accent/50 rounded-md p-1.5 -mx-1.5 transition-colors" onClick={() => onDomainClick?.(d.domaine)}>
                <div className="flex items-center justify-between">
                  <span className="text-xs truncate flex-1 mr-2">{d.domaine}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{d.maitrisees}/{d.total} ({d.pct}%)</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${d.pct}%`,
                      backgroundColor: d.pct >= 70 ? '#22c55e' : d.pct >= 40 ? '#f59e0b' : '#ef4444',
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top 5 lacunes */}
        {stats.lacunes.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">🎯 Top 5 — SDD les moins révisées</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {stats.lacunes.map(f => (
                <div key={f.numero} className="flex items-center gap-2 text-sm">
                  <span className="text-xs font-bold text-muted-foreground w-8">{f.numero}</span>
                  <span className="flex-1 truncate">{f.titre}</span>
                  <span className="text-[10px] text-muted-foreground">{f.datesDernieresRevisions?.length ?? 0} rév.</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Par famille */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Par famille</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.parFamille.map(fam => (
              <div key={fam.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: fam.color }} />
                    <span className="text-xs">{fam.id}. {fam.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{fam.maitrisees}/{fam.total}</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden flex">
                  <div className="rounded-full transition-all" style={{ backgroundColor: fam.color, width: `${(fam.maitrisees / Math.max(fam.total, 1)) * 100}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Source validation stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Qualité des sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-green-500/10 p-2">
                <p className="text-lg font-bold text-green-600">{stats.sourceStats.college}</p>
                <p className="text-[10px] text-muted-foreground">Réf. Collège</p>
              </div>
              <div className="rounded-lg bg-yellow-500/10 p-2">
                <p className="text-lg font-bold text-yellow-600">{stats.sourceStats.ia}</p>
                <p className="text-[10px] text-muted-foreground">Enrichi IA</p>
              </div>
              <div className="rounded-lg bg-secondary p-2">
                <p className="text-lg font-bold text-muted-foreground">{stats.sourceStats.stub}</p>
                <p className="text-[10px] text-muted-foreground">Minimal</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Compétences génériques */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">🏅 Compétences génériques</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.parCompetence.map(c => (
              <div key={c.code} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <span className="text-xs truncate">{c.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{c.maitrisees}/{c.total} ({c.pct}%)</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${c.pct}%`, backgroundColor: c.color }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Items R2C coverage */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">📚 Couverture Items R2C</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-green-500/10 p-2">
                <p className="text-lg font-bold text-green-600">{stats.itemsR2C.rangA}</p>
                <p className="text-[10px] text-muted-foreground">Rang A</p>
              </div>
              <div className="rounded-lg bg-blue-500/10 p-2">
                <p className="text-lg font-bold text-blue-600">{stats.itemsR2C.rangB}</p>
                <p className="text-[10px] text-muted-foreground">Rang B</p>
              </div>
              <div className="rounded-lg bg-secondary p-2">
                <p className="text-lg font-bold text-muted-foreground">{stats.itemsR2C.sddCovered}</p>
                <p className="text-[10px] text-muted-foreground">SDD couvertes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Communication scoring global dashboard */}
        <CommunicationDashboard />

        {/* Export batch */}
        <Button variant="outline" className="w-full gap-2" onClick={() => printSddSheet(fichesSDD)}>
          <Printer className="h-4 w-4" />
          Exporter tout le paquet (PDF)
        </Button>

        {/* Favoris */}
        {fichesSDD.filter(f => f.favori).length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">⭐ Favoris</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {fichesSDD.filter(f => f.favori).map(f => (
                <p key={f.numero} className="text-sm">SDD {f.numero} — {f.titre}</p>
              ))}
            </CardContent>
          </Card>
        )}

        {/* ECOS Rules Reference */}
        <EcosRulesReference onDomainClick={onDomainClick} />
      </div>
    </ScrollArea>
  );
}
