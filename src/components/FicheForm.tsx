import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MedFiche } from '@/lib/db';
import { rebuildIndexForFiche } from '@/lib/indexing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { X, Plus } from 'lucide-react';

interface Props {
  fiche?: MedFiche | null;
  open: boolean;
  onClose: () => void;
  categories: string[];
}

export function FicheForm({ fiche, open, onClose, categories }: Props) {
  const [titre, setTitre] = useState(fiche?.titre ?? '');
  const [categorie, setCategorie] = useState(fiche?.categorie ?? (categories.length === 0 ? '__new__' : ''));
  const [newCat, setNewCat] = useState('');
  const [tags, setTags] = useState<string[]>(fiche?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [contenu, setContenu] = useState(fiche?.contenu ?? '');
  const [resumeRapide, setResumeRapide] = useState(fiche?.resumeRapide ?? '');
  const [priorite, setPriorite] = useState(fiche?.priorite ?? 3);
  const [saving, setSaving] = useState(false);

  // Reset when fiche changes
  useEffect(() => {
    setTitre(fiche?.titre ?? '');
    setCategorie(fiche?.categorie ?? '');
    setTags(fiche?.tags ?? []);
    setContenu(fiche?.contenu ?? '');
    setResumeRapide(fiche?.resumeRapide ?? '');
    setPriorite(fiche?.priorite ?? 3);
  }, [fiche]);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag));

  const save = async () => {
    const cat = newCat.trim() || categorie;
    if (!titre.trim() || !contenu.trim() || !cat || cat === '__new__') return;
    setSaving(true);
    const now = new Date();
    try {
      if (fiche?.id) {
        await db.fiches.update(fiche.id, {
          titre: titre.trim(),
          categorie: cat,
          tags,
          contenu: contenu.trim(),
          resumeRapide: resumeRapide.trim() || undefined,
          priorite,
          updatedAt: now,
        });
        const updated = await db.fiches.get(fiche.id);
        if (updated) await rebuildIndexForFiche(updated);
      } else {
        const id = await db.fiches.add({
          titre: titre.trim(),
          categorie: cat,
          tags,
          contenu: contenu.trim(),
          resumeRapide: resumeRapide.trim() || undefined,
          priorite,
          hits: 0,
          createdAt: now,
          updatedAt: now,
        });
        const created = await db.fiches.get(id);
        if (created) await rebuildIndexForFiche(created);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{fiche?.id ? 'Modifier la fiche' : 'Nouvelle fiche'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Titre *</Label>
            <Input value={titre} onChange={e => setTitre(e.target.value)} maxLength={200} placeholder="Ex: Embolie Pulmonaire" />
          </div>

          <div>
            <Label>Catégorie *</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base"
              value={categorie}
              onChange={e => { setCategorie(e.target.value); setNewCat(''); }}
            >
              <option value="">— Sélectionner —</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
              <option value="__new__">+ Nouvelle catégorie</option>
            </select>
            {(categorie === '__new__' || (!categorie && !categories.length)) && (
              <Input className="mt-2" value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Nom de la nouvelle catégorie" maxLength={100} />
            )}
          </div>

          <div>
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="Ajouter un tag"
                maxLength={50}
              />
              <Button type="button" size="icon" variant="outline" onClick={addTag}><Plus className="h-4 w-4" /></Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-destructive"><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <Label>Résumé rapide</Label>
            <Textarea value={resumeRapide} onChange={e => setResumeRapide(e.target.value)} rows={2} maxLength={500} placeholder="2-3 lignes affichées en priorité lors du matching" />
          </div>

          <div>
            <Label>Contenu * (Markdown supporté)</Label>
            <Textarea value={contenu} onChange={e => setContenu(e.target.value)} rows={8} placeholder="Corps de la fiche..." />
          </div>

          <div>
            <Label>Priorité : {priorite}</Label>
            <Slider min={1} max={5} step={1} value={[priorite]} onValueChange={v => setPriorite(v[0])} />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={save} disabled={saving || !titre.trim() || !contenu.trim() || (!newCat.trim() && (!categorie || categorie === '__new__'))}>
            {saving ? 'Enregistrement...' : fiche?.id ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
