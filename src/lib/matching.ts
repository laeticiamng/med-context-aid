import { db, MedFiche, InvertedIndexEntry } from './db';

const STOP_WORDS = new Set([
  'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'en', 'a', 'au', 'aux',
  'par', 'pour', 'sur', 'dans', 'avec', 'chez', 'qui', 'que', 'son', 'ses', 'est',
  'sont', 'ou', 'ce', 'sa', 'se', 'si', 'ne', 'pas', 'plus', 'peut', 'etre', 'avoir',
  'fait', 'faire', 'dit', 'comme', 'tout', 'tous', 'mais', 'car', 'donc', 'ni',
  'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'je', 'tu', 'me', 'te',
  'lui', 'leur', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'notre', 'votre',
  'ces', 'cette', 'cet', 'dont', 'ya', 'bien', 'tres', 'aussi',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

export interface MatchResult {
  fiche: MedFiche;
  score: number;       // raw score
  confidence: number;  // 0-100%
  matchedWords: string[];
}

/**
 * Match a text buffer against the inverted index.
 * Returns ranked list of matching fiches with confidence scores.
 */
export async function matchText(text: string): Promise<MatchResult[]> {
  const words = tokenize(text);
  if (words.length === 0) return [];

  // Unique words for query
  const uniqueWords = [...new Set(words)];
  
  // Word frequency in input text
  const wordFreq: Record<string, number> = {};
  words.forEach(w => { wordFreq[w] = (wordFreq[w] || 0) + 1; });

  // Query inverted index for all matching words
  const indexEntries = await db.invertedIndex
    .where('word')
    .anyOf(uniqueWords)
    .toArray();

  if (indexEntries.length === 0) return [];

  // Compute total documents for IDF
  const totalDocs = await db.fiches.count();
  
  // Count how many docs contain each word (for IDF)
  const docFreq: Record<string, Set<number>> = {};
  indexEntries.forEach(e => {
    if (!docFreq[e.word]) docFreq[e.word] = new Set();
    docFreq[e.word].add(e.ficheId);
  });

  // Score each fiche: sum of TF(word in query) * IDF(word) * weight(word in fiche)
  const ficheScores: Record<number, { score: number; matchedWords: Set<string> }> = {};
  
  for (const entry of indexEntries) {
    const tf = wordFreq[entry.word] || 0;
    if (tf === 0) continue;
    
    const df = docFreq[entry.word]?.size || 1;
    const idf = Math.log(1 + totalDocs / df);
    const score = tf * idf * entry.weight;

    if (!ficheScores[entry.ficheId]) {
      ficheScores[entry.ficheId] = { score: 0, matchedWords: new Set() };
    }
    ficheScores[entry.ficheId].score += score;
    ficheScores[entry.ficheId].matchedWords.add(entry.word);
  }

  // Get top 10 fiche IDs
  const topIds = Object.entries(ficheScores)
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, 10)
    .map(([id]) => Number(id));

  if (topIds.length === 0) return [];

  // Fetch fiches
  const fiches = await db.fiches.where('id').anyOf(topIds).toArray();
  const ficheMap = new Map(fiches.map(f => [f.id!, f]));

  // Compute max score for normalization
  const maxScore = Math.max(...Object.values(ficheScores).map(s => s.score));

  const results: MatchResult[] = topIds
    .map(id => {
      const fiche = ficheMap.get(id);
      if (!fiche) return null;
      const { score, matchedWords } = ficheScores[id];
      // Confidence: normalized score (0-100), boosted by priority
      const baseConfidence = maxScore > 0 ? (score / maxScore) * 100 : 0;
      const priorityBoost = (fiche.priorite - 3) * 2; // -4 to +4
      const confidence = Math.min(100, Math.max(0, baseConfidence + priorityBoost));
      return {
        fiche,
        score,
        confidence: Math.round(confidence),
        matchedWords: [...matchedWords],
      };
    })
    .filter(Boolean) as MatchResult[];

  return results;
}

/**
 * Get all unique words from the index for highlighting purposes.
 */
export async function getMedicalWords(): Promise<Set<string>> {
  const entries = await db.invertedIndex.toArray();
  return new Set(entries.map(e => e.word));
}
