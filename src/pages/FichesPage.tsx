import { useState, useMemo, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MedFiche } from '@/lib/db';
import { rebuildIndexForFiche, rebuildAllIndices } from '@/lib/indexing';
import { FicheForm } from '@/components/FicheForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Plus, Search, Download, Upload, BarChart3, FileText, Trash2, Edit, Eye, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { extractNumericPrefix } from '@/lib/utils';

type ViewMode = 'list' | 'stats';

export default function FichesPage() {
  const fiches = useLiveQuery(() => db.fiches.toArray()) ?? [];
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [formOpen, setFormOpen] = useState(false);
  const [editFiche, setEditFiche] = useState<MedFiche | null>(null);
  const [viewFiche, setViewFiche] = useState<MedFiche | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MedFiche | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(
    () => [...new Set(fiches.map(f => f.categorie))].sort(),
    [fiches],
  );

  const filtered = useMemo(() => {
    let result = fiches;
    if (filterCat) result = result.filter(f => f.categorie === filterCat);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(f =>
        f.titre.toLowerCase().includes(q) ||
        f.categorie.toLowerCase().includes(q) ||
        f.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return result.sort((a, b) => {
      const na = extractNumericPrefix(a.titre);
      const nb = extractNumericPrefix(b.titre);
      if (na !== Infinity && nb !== Infinity) return na - nb;
      if (na !== Infinity) return -1;
      if (nb !== Infinity) return 1;
      return a.titre.localeCompare(b.titre);
    });
  }, [fiches, search, filterCat]);

  // Stats
  const catStats = useMemo(() => {
    const map: Record<string, number> = {};
    fiches.forEach(f => { map[f.categorie] = (map[f.categorie] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [fiches]);

  const topHits = useMemo(
    () => [...fiches].sort((a, b) => b.hits - a.hits).slice(0, 10),
    [fiches],
  );

  // Actions
  const openCreate = () => { setEditFiche(null); setFormOpen(true); };
  const openEdit = (f: MedFiche) => { setEditFiche(f); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); setEditFiche(null); };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await db.invertedIndex.where('ficheId').equals(deleteTarget.id).delete();
    await db.fiches.delete(deleteTarget.id);
    setDeleteTarget(null);
    toast.success('Fiche supprimée');
  };

  const exportJSON = () => {
    const data = fiches.map(({ id, ...rest }) => rest);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `medcontext-fiches-${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(url);
    toast.success(`${fiches.length} fiches exportées`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    let imported = 0;
    for (const file of Array.from(files)) {
      try {
        if (file.name.endsWith('.json')) {
          const text = await file.text();
          const arr = JSON.parse(text);
          if (!Array.isArray(arr)) throw new Error('Format invalide');
          const now = new Date();
          for (const item of arr) {
            if (!item.titre || !item.contenu) continue;
            const id = await db.fiches.add({
              titre: String(item.titre).slice(0, 200),
              categorie: String(item.categorie || 'Importé').slice(0, 100),
              tags: Array.isArray(item.tags) ? item.tags.map((t: any) => String(t).slice(0, 50)) : [],
              contenu: String(item.contenu),
              resumeRapide: item.resumeRapide ? String(item.resumeRapide).slice(0, 500) : undefined,
              priorite: Math.min(5, Math.max(1, Number(item.priorite) || 3)),
              hits: 0,
              createdAt: now,
              updatedAt: now,
            });
            const created = await db.fiches.get(id);
            if (created) await rebuildIndexForFiche(created);
            imported++;
          }
        } else if (file.name.endsWith('.txt') || file.name.endsWith('.md')) {
          const text = await file.text();
          const titre = file.name.replace(/\.(txt|md)$/, '').slice(0, 200);
          const now = new Date();
          const id = await db.fiches.add({
            titre, categorie: 'Importé', tags: [], contenu: text,
            priorite: 3, hits: 0, createdAt: now, updatedAt: now,
          });
          const created = await db.fiches.get(id);
          if (created) await rebuildIndexForFiche(created);
          imported++;
        }
      } catch (err) {
        toast.error(`Erreur d'import: ${file.name}`);
      }
    }
    if (imported > 0) toast.success(`${imported} fiche(s) importée(s)`);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Helmet><title>Fiches — MedContext</title><meta name="robots" content="noindex" /></Helmet>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">Mes Fiches</h1>
          <div className="flex gap-1">
            <Button size="icon" variant={viewMode === 'list' ? 'default' : 'ghost'} onClick={() => setViewMode('list')}>
              <FileText className="h-4 w-4" />
            </Button>
            <Button size="icon" variant={viewMode === 'stats' ? 'default' : 'ghost'} onClick={() => setViewMode('stats')}>
              <BarChart3 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {viewMode === 'list' && (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Rechercher par titre, catégorie, tags..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setSearch('')}>
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              <Button size="sm" variant={!filterCat ? 'default' : 'outline'} onClick={() => setFilterCat('')} className="shrink-0">
                Toutes ({fiches.length})
              </Button>
              {categories.map(c => {
                const count = fiches.filter(f => f.categorie === c).length;
                return (
                  <Button key={c} size="sm" variant={filterCat === c ? 'default' : 'outline'} onClick={() => setFilterCat(c)} className="shrink-0 text-xs">
                    {c} ({count})
                  </Button>
                );
              })}
            </div>
          </>
        )}

        {viewMode === 'list' && (
          <div className="flex gap-2">
            <Button size="sm" onClick={openCreate} className="gap-1"><Plus className="h-4 w-4" /> Créer</Button>
            <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} className="gap-1"><Upload className="h-4 w-4" /> Importer</Button>
            <Button size="sm" variant="outline" onClick={exportJSON} className="gap-1" disabled={!fiches.length}><Download className="h-4 w-4" /> Exporter</Button>
            <input ref={fileRef} type="file" className="hidden" accept=".json,.txt,.md" multiple onChange={handleImport} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'stats' ? (
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Vue d'ensemble</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-3xl font-bold">{fiches.length}</p>
                    <p className="text-sm text-muted-foreground">Fiches</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{categories.length}</p>
                    <p className="text-sm text-muted-foreground">Catégories</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Répartition par catégorie</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {catStats.map(([cat, count]) => (
                  <div key={cat} className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{cat}</p>
                    </div>
                    <div className="w-24 bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${(count / fiches.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-8 text-right">{count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Top 10 les plus consultées</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {topHits.map((f, i) => (
                  <div key={f.id} className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground w-5">{i + 1}.</span>
                    <span className="flex-1 truncate">{f.titre}</span>
                    <span className="text-muted-foreground">{f.hits} vues</span>
                  </div>
                ))}
                {topHits.length === 0 && <p className="text-sm text-muted-foreground">Aucune consultation enregistrée</p>}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.length === 0 && (
              <div className="text-center py-12 space-y-3">
                {search || filterCat ? (
                  <p className="text-muted-foreground">Aucune fiche trouvée</p>
                ) : (
                  <>
                    <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
                    <p className="font-medium">Aucune fiche personnelle</p>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                      Créez vos propres fiches médicales ou importez-en depuis un fichier JSON, TXT ou Markdown. Elles seront automatiquement indexées pour la recherche vocale.
                    </p>
                    <div className="flex gap-2 justify-center mt-2">
                      <Button size="sm" onClick={openCreate} className="gap-1"><Plus className="h-4 w-4" /> Créer une fiche</Button>
                      <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} className="gap-1"><Upload className="h-4 w-4" /> Importer</Button>
                    </div>
                  </>
                )}
              </div>
            )}
            {filtered.map(f => (
              <Card key={f.id} className="overflow-hidden">
                <div className="flex items-start p-3 gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm leading-tight truncate">{f.titre}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.categorie}</p>
                    {f.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {f.tags.slice(0, 5).map(t => (
                          <span key={t} className="text-[10px] rounded-full bg-secondary px-1.5 py-0.5">{t}</span>
                        ))}
                        {f.tags.length > 5 && <span className="text-[10px] text-muted-foreground">+{f.tags.length - 5}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setViewFiche(f)}>
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(f)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteTarget(f)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Fiche Form Dialog */}
      {formOpen && (
        <FicheForm
          fiche={editFiche}
          open={formOpen}
          onClose={closeForm}
          categories={categories}
        />
      )}

      {/* View Fiche Dialog */}
      {viewFiche && (
        <Dialog open={!!viewFiche} onOpenChange={() => setViewFiche(null)}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base">{viewFiche.titre}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs rounded-full bg-primary/20 text-primary px-2 py-0.5">{viewFiche.categorie}</span>
                <span className="text-xs text-muted-foreground">Priorité {viewFiche.priorite}/5</span>
                <span className="text-xs text-muted-foreground">{viewFiche.hits} consultations</span>
              </div>
              {viewFiche.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {viewFiche.tags.map(t => (
                    <span key={t} className="text-xs rounded-full bg-secondary px-2 py-0.5">{t}</span>
                  ))}
                </div>
              )}
              {viewFiche.resumeRapide && (
                <div className="rounded-md bg-secondary/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Résumé rapide</p>
                  <p className="text-sm">{viewFiche.resumeRapide}</p>
                </div>
              )}
              <div className="prose prose-sm max-w-none dark:prose-invert text-sm whitespace-pre-wrap">
                {viewFiche.contenu}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette fiche ?</AlertDialogTitle>
            <AlertDialogDescription>
              « {deleteTarget?.titre} » sera définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
