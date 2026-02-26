/**
 * Basic French stemmer for medical text matching.
 * Strips common plural forms and truncates for fuzzy matching.
 * 
 * Strategy: strip plural markers (s, x) → truncate to 5 chars.
 * This ensures related forms map to the same stem:
 *   - "confusion" → "confu", "confus" → "confu" ✓
 *   - "chutes" → "chute", "chute" → "chute" ✓
 *   - "thoracique" → "thora", "thorax" → "thora" ✓
 *   - "douleur" → "doule", "douleurs" → "doule" ✓
 */

export const STOP_WORDS_FR = new Set([
  'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'en', 'a', 'au', 'aux',
  'par', 'pour', 'sur', 'dans', 'avec', 'chez', 'qui', 'que', 'son', 'ses', 'est',
  'sont', 'ou', 'ce', 'sa', 'se', 'si', 'ne', 'pas', 'plus', 'peut', 'etre', 'avoir',
  'fait', 'faire', 'dit', 'comme', 'tout', 'tous', 'mais', 'car', 'donc', 'ni',
  'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'je', 'tu', 'me', 'te',
  'lui', 'leur', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'notre', 'votre',
  'ces', 'cette', 'cet', 'dont', 'ya', 'bien', 'tres', 'aussi',
  // Medical stop words (too common to be discriminating)
  'patient', 'patiente', 'ans', 'homme', 'femme', 'cas', 'type',
]);

export function stemFr(word: string): string {
  if (word.length <= 3) return word;

  let w = word;

  // Strip common French plural/ending markers
  if (w.endsWith('eaux') && w.length > 5) w = w.slice(0, -4);
  else if (w.endsWith('aux') && w.length > 4) w = w.slice(0, -3);
  else if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) w = w.slice(0, -1);
  else if (w.endsWith('x') && w.length > 3) w = w.slice(0, -1);

  // Truncate to 5 chars for aggressive fuzzy matching
  if (w.length > 5) w = w.slice(0, 5);

  return w;
}
