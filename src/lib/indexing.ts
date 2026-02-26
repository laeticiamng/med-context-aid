import { db, MedFiche } from './db';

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
  // Remove old entries
  await db.invertedIndex.where('ficheId').equals(fiche.id).delete();

  const entries: { word: string; ficheId: number; weight: number }[] = [];
  const seen = new Set<string>();

  // Tags — weight 3
  for (const tag of fiche.tags) {
    for (const word of tokenize(tag)) {
      const key = `${word}`;
      if (!seen.has(key)) {
        seen.add(key);
        entries.push({ word, ficheId: fiche.id, weight: 3 });
      }
    }
  }

  // Title — weight 2
  for (const word of tokenize(fiche.titre)) {
    const key = `${word}`;
    if (!seen.has(key)) {
      seen.add(key);
      entries.push({ word, ficheId: fiche.id, weight: 2 });
    }
  }

  // Content + resumeRapide — weight 1
  const fullText = `${fiche.contenu} ${fiche.resumeRapide || ''}`;
  for (const word of tokenize(fullText)) {
    const key = `${word}`;
    if (!seen.has(key)) {
      seen.add(key);
      entries.push({ word, ficheId: fiche.id, weight: 1 });
    }
  }

  if (entries.length > 0) {
    await db.invertedIndex.bulkAdd(entries);
  }
}

export async function rebuildAllIndices(): Promise<void> {
  await db.invertedIndex.clear();
  const allFiches = await db.fiches.toArray();
  for (const fiche of allFiches) {
    await rebuildIndexForFiche(fiche);
  }
}
