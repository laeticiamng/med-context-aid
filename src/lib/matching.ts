import { db, MedFiche, InvertedIndexEntry, MatchSource } from './db';
import type { FicheSDD } from './ecos-types';
import { stemFr, STOP_WORDS_FR } from './stem-fr';

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS_FR.has(w))
    .map(stemFr);
}

export interface MatchResult {
  fiche: MedFiche;
  sddFiche?: FicheSDD;
  sourceType: 'fiche' | 'sdd';
  score: number;
  confidence: number;
  matchedWords: string[];
}

export async function matchText(text: string, source: MatchSource = 'both', specialtyBoost?: string[]): Promise<MatchResult[]> {
  const words = tokenize(text);
  if (words.length === 0) return [];

  const uniqueWords = [...new Set(words)];
  const wordFreq: Record<string, number> = {};
  words.forEach(w => { wordFreq[w] = (wordFreq[w] || 0) + 1; });

  let indexEntries = await db.invertedIndex.where('word').anyOf(uniqueWords).toArray();

  // Filter by source
  if (source === 'fiches') indexEntries = indexEntries.filter(e => !e.source || e.source === 'fiche');
  else if (source === 'ecos') indexEntries = indexEntries.filter(e => e.source === 'sdd');

  if (indexEntries.length === 0) return [];

  // Count total docs per source for IDF
  const ficheCount = source !== 'ecos' ? await db.fiches.count() : 0;
  const sddCount = source !== 'fiches' ? await db.fichesSDD.count() : 0;
  const totalDocs = ficheCount + sddCount || 1;

  const docFreq: Record<string, Set<string>> = {};
  indexEntries.forEach(e => {
    if (!docFreq[e.word]) docFreq[e.word] = new Set();
    docFreq[e.word].add(`${e.source || 'fiche'}-${e.ficheId}`);
  });

  const scores: Record<string, { score: number; matchedWords: Set<string>; source: 'fiche' | 'sdd' }> = {};

  for (const entry of indexEntries) {
    const tf = wordFreq[entry.word] || 0;
    if (tf === 0) continue;
    const df = docFreq[entry.word]?.size || 1;
    const idf = Math.log(1 + totalDocs / df);
    const s = tf * idf * entry.weight;
    const src = entry.source || 'fiche';
    const key = `${src}-${entry.ficheId}`;
    if (!scores[key]) scores[key] = { score: 0, matchedWords: new Set(), source: src };
    scores[key].score += s;
    scores[key].matchedWords.add(entry.word);
  }

  // Apply specialty boost if active
  if (specialtyBoost && specialtyBoost.length > 0) {
    const sddKeys = Object.keys(scores).filter(k => scores[k].source === 'sdd');
    if (sddKeys.length > 0) {
      const sddIds = sddKeys.map(k => Number(k.split('-')[1]));
      const sddFiches = await db.fichesSDD.where('id').anyOf(sddIds).toArray();
      const sddMap = new Map(sddFiches.map(f => [f.id!, f]));
      const boostLower = specialtyBoost.map(b => b.toLowerCase());

      for (const key of sddKeys) {
        const id = Number(key.split('-')[1]);
        const sdd = sddMap.get(id);
        if (sdd?.specialites?.some(s =>
          boostLower.some(b => s.toLowerCase().includes(b))
        )) {
          scores[key].score *= 1.5;
        }
      }
    }
  }

  const topKeys = Object.entries(scores)
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, 10);

  if (topKeys.length === 0) return [];

  const ficheIds = topKeys.filter(([, v]) => v.source === 'fiche').map(([k]) => Number(k.split('-')[1]));
  const sddIds = topKeys.filter(([, v]) => v.source === 'sdd').map(([k]) => Number(k.split('-')[1]));

  const [fiches, sdds] = await Promise.all([
    ficheIds.length > 0 ? db.fiches.where('id').anyOf(ficheIds).toArray() : Promise.resolve([]),
    sddIds.length > 0 ? db.fichesSDD.where('id').anyOf(sddIds).toArray() : Promise.resolve([]),
  ]);
  const ficheMap = new Map(fiches.map(f => [f.id!, f]));
  const sddMap = new Map(sdds.map(f => [f.id!, f]));

  const maxScore = Math.max(...Object.values(scores).map(s => s.score));

  const results: MatchResult[] = topKeys.map(([key, { score, matchedWords, source: src }]) => {
    const id = Number(key.split('-')[1]);
    if (src === 'sdd') {
      const sdd = sddMap.get(id);
      if (!sdd) return null;
      const baseConfidence = maxScore > 0 ? (score / maxScore) * 100 : 0;
      const diffBoost = (sdd.difficulte - 3) * 2;
      const confidence = Math.min(100, Math.max(0, baseConfidence + diffBoost));
      // Create a lightweight MedFiche proxy for display compatibility
      const proxy: MedFiche = {
        id: sdd.id, titre: `SDD ${sdd.numero} – ${sdd.titre}`,
        categorie: sdd.famille, tags: sdd.tags,
        contenu: [sdd.definition, sdd.etiologiesPrincipales, sdd.signesGravite, sdd.principesTraitement].filter(Boolean).join('\n\n'),
        resumeRapide: sdd.resumeRapide, priorite: sdd.difficulte, hits: 0,
        createdAt: new Date(), updatedAt: new Date(),
      };
      return { fiche: proxy, sddFiche: sdd, sourceType: 'sdd' as const, score, confidence: Math.round(confidence), matchedWords: [...matchedWords] };
    } else {
      const fiche = ficheMap.get(id);
      if (!fiche) return null;
      const baseConfidence = maxScore > 0 ? (score / maxScore) * 100 : 0;
      const priorityBoost = (fiche.priorite - 3) * 2;
      const confidence = Math.min(100, Math.max(0, baseConfidence + priorityBoost));
      return { fiche, sourceType: 'fiche' as const, score, confidence: Math.round(confidence), matchedWords: [...matchedWords] };
    }
  }).filter(Boolean) as MatchResult[];

  return results;
}

/**
 * Get all unique words from the index for highlighting purposes.
 */
export async function getMedicalWords(): Promise<Set<string>> {
  const entries = await db.invertedIndex.toArray();
  return new Set(entries.map(e => e.word));
}
