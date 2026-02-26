import { useMemo } from 'react';
import { FicheSDD, FAMILLES_SDD } from '@/lib/ecos-types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export function EcosDashboard({ fichesSDD }: { fichesSDD: FicheSDD[] }) {
  const stats = useMemo(() => {
    const total = fichesSDD.length;
    const vues = fichesSDD.filter(f => f.statutRevision !== 'non_vue').length;
    const maitrisees = fichesSDD.filter(f => f.statutRevision === 'maitrisee').length;
    const enCours = fichesSDD.filter(f => f.statutRevision === 'en_cours').length;

    const parFamille = FAMILLES_SDD.map(fam => {
      const fiches = fichesSDD.filter(f => f.famille === fam.id);
      return {
        ...fam,
        total: fiches.length,
        maitrisees: fiches.filter(f => f.statutRevision === 'maitrisee').length,
        enCours: fiches.filter(f => f.statutRevision === 'en_cours').length,
      };
    });

    return { total, vues, maitrisees, enCours, parFamille };
  }, [fichesSDD]);

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4">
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
      </div>
    </ScrollArea>
  );
}
