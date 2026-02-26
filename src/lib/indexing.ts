import { db, MedFiche } from './db';
import type { FicheSDD } from './ecos-types';

const STOP_WORDS = new Set([
  'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'en', 'à', 'au', 'aux',
  'par', 'pour', 'sur', 'dans', 'avec', 'chez', 'qui', 'que', 'son', 'ses', 'est',
  'sont', 'ou', 'ce', 'sa', 'se', 'si', 'ne', 'pas', 'plus', 'peut', 'être', 'avoir',
  'fait', 'faire', 'dit', 'comme', 'tout', 'tous', 'mais', 'car', 'donc', 'ni',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

export async function rebuildIndexForFiche(fiche: MedFiche): Promise<void> {
  if (!fiche.id) return;
  await db.invertedIndex.where('ficheId').equals(fiche.id).and(e => e.source === 'fiche').delete();

  const entries: { word: string; ficheId: number; weight: number; source: 'fiche' | 'sdd' }[] = [];
  const seen = new Set<string>();

  for (const tag of fiche.tags) {
    for (const word of tokenize(tag)) {
      if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 3, source: 'fiche' }); }
    }
  }
  for (const word of tokenize(fiche.titre)) {
    if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 2, source: 'fiche' }); }
  }
  const fullText = `${fiche.contenu} ${fiche.resumeRapide || ''}`;
  for (const word of tokenize(fullText)) {
    if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 1, source: 'fiche' }); }
  }

  if (entries.length > 0) await db.invertedIndex.bulkAdd(entries);
}

export async function rebuildIndexForSDD(fiche: FicheSDD): Promise<void> {
  if (!fiche.id) return;
  await db.invertedIndex.where('ficheId').equals(fiche.id).and(e => e.source === 'sdd').delete();

  const entries: { word: string; ficheId: number; weight: number; source: 'fiche' | 'sdd' }[] = [];
  const seen = new Set<string>();

  // Tags + synonymes + termes associés — weight 3
  for (const tag of [...fiche.tags, ...fiche.synonymes, ...fiche.termesAssocies, ...fiche.abreviations]) {
    for (const word of tokenize(tag)) {
      if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 3, source: 'sdd' }); }
    }
  }
  // Titre — weight 2
  for (const word of tokenize(fiche.titre)) {
    if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 2, source: 'sdd' }); }
  }
  // Clinical presentation patterns — weight 2.5 (high weight for contextual matching)
  if (fiche.presentationsTypiques) {
    for (const phrase of fiche.presentationsTypiques) {
      for (const word of tokenize(phrase)) {
        if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 2.5, source: 'sdd' }); }
      }
    }
  }
  // Content — weight 1
  const content = [fiche.resumeRapide, fiche.definition, fiche.etiologiesPrincipales, fiche.signesGravite,
    fiche.interrogatoireCible, fiche.examenCliniqueCible, fiche.principesTraitement].join(' ');
  for (const word of tokenize(content)) {
    if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 1, source: 'sdd' }); }
  }
  // Réflexes ECOS + phrases clés — weight 1.5
  for (const phrase of [...fiche.reflexesECOS, ...fiche.phrasesCles, ...fiche.aNeJamaisOublier]) {
    for (const word of tokenize(phrase)) {
      if (!seen.has(word)) { seen.add(word); entries.push({ word, ficheId: fiche.id, weight: 1.5, source: 'sdd' }); }
    }
  }

  if (entries.length > 0) await db.invertedIndex.bulkAdd(entries);
}

export async function rebuildAllIndices(): Promise<void> {
  await db.invertedIndex.clear();
  const allFiches = await db.fiches.toArray();
  for (const fiche of allFiches) await rebuildIndexForFiche(fiche);
  const allSDD = await db.fichesSDD.toArray();
  for (const sdd of allSDD) await rebuildIndexForSDD(sdd);
}
