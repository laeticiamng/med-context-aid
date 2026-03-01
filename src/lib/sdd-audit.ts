import type { FicheSDD } from './ecos-types';
import { OFFICIAL_SDD_LIST, type OfficialSDD } from './sdd-official-list';
import { stemFr, STOP_WORDS_FR } from './stem-fr';

/**
 * Extract stemmed keywords from a title string
 */
function extractTitleStems(title: string): string[] {
  return title
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['']/g, ' ')
    .split(/[\s/,().:;!?"_-]+/)
    .filter(w => w.length > 2 && !STOP_WORDS_FR.has(w))
    .map(stemFr);
}

/**
 * Score how well a batch entry's content matches an official SDD title.
 */
function matchScore(entry: FicheSDD, official: OfficialSDD): number {
  const officialStems = extractTitleStems(official.titre);
  if (officialStems.length === 0) return 0;

  const contentText = [
    entry.titre,
    ...entry.tags,
    ...(entry.synonymes || []),
    entry.resumeRapide || '',
  ].join(' ');

  const contentStems = new Set(
    contentText
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/['']/g, ' ')
      .split(/[\s/,().:;!?"_-]+/)
      .filter(w => w.length > 2)
      .map(stemFr)
  );

  const matches = officialStems.filter(s => contentStems.has(s));
  return matches.length / officialStems.length;
}

/**
 * Remap batch entries to their correct official SDD numbers.
 * Each batch entry's content is matched against all official SDD titles
 * to find the best-fitting SDD number.
 */
export function remapBatchEntries(entries: FicheSDD[]): FicheSDD[] {
  const officialMap = new Map(OFFICIAL_SDD_LIST.map(o => [o.numero, o]));
  const result: FicheSDD[] = [];

  for (const entry of entries) {
    const official = officialMap.get(entry.numero);

    // If this numero already matches its content, keep as-is
    if (official && isContentCoherent(entry, official.titre)) {
      result.push(entry);
      continue;
    }

    // Find best matching official SDD
    let bestNum = -1;
    let bestScore = 0;
    for (const off of OFFICIAL_SDD_LIST) {
      const score = matchScore(entry, off);
      if (score > bestScore) {
        bestScore = score;
        bestNum = off.numero;
      }
    }

    // Only remap if match quality is good enough (≥40% of title words match)
    if (bestNum > 0 && bestScore >= 0.4) {
      const bestOfficial = officialMap.get(bestNum)!;
      result.push({
        ...entry,
        numero: bestNum,
        famille: bestOfficial.famille,
        familleLabel: getFamilleLabelFromId(bestOfficial.famille),
      });
    }
    // else: drop entry (will be regenerated as stub)
  }

  return result;
}

export interface SddAuditReport {
  totalLoaded: number;
  duplicates: number[];
  missing: number[];
  titlesUpdated: number;
  contentMismatches: number;
}

/**
 * Score de complétude d'une fiche SDD (plus c'est haut, plus elle est riche)
 */
function completenessScore(sdd: FicheSDD): number {
  let score = 0;
  if (sdd.resumeRapide) score += 3;
  if (sdd.definition) score += 2;
  if (sdd.tags.length > 0) score += sdd.tags.length;
  if (sdd.synonymes.length > 0) score += sdd.synonymes.length;
  if (sdd.presentationsTypiques.length > 0) score += sdd.presentationsTypiques.length * 2;
  if (sdd.reflexesECOS.length > 0) score += sdd.reflexesECOS.length;
  if (sdd.phrasesCles.length > 0) score += sdd.phrasesCles.length;
  if (sdd.piegesFrequents.length > 0) score += sdd.piegesFrequents.length;
  if (sdd.signesGravite) score += 2;
  if (sdd.etiologiesPrincipales) score += 2;
  if (sdd.principesTraitement) score += 2;
  if (sdd.scenariosExemples.length > 0) score += 3;
  return score;
}

/**
 * Determine source validation based on content richness
 */
export function inferSourceValidation(sdd: FicheSDD): 'college' | 'ia_enrichi' | 'stub' {
  const score = completenessScore(sdd);
  if (score >= 10) return 'college';
  if (score >= 3) return 'ia_enrichi';
  return 'stub';
}

/**
 * Check if a SDD's content is coherent with its official title.
 * Uses stemmed word overlap between the title and content fields.
 * Returns true if content appears to match the title.
 */
export function isContentCoherent(sdd: FicheSDD, officialTitre: string): boolean {
  // If no content at all, it's a stub — coherent by default
  if (!sdd.resumeRapide && sdd.tags.length === 0) return true;

  // Extract key words from the official title (stemmed)
  const titleWords = officialTitre
    .toLowerCase()
    .replace(/['']/g, ' ')
    .split(/[\s/,()]+/)
    .filter(w => w.length > 2)
    .map(stemFr);

  if (titleWords.length === 0) return true;

  // Build content text from tags + resumeRapide + definition + original titre
  const contentText = [
    ...sdd.tags,
    sdd.resumeRapide,
    sdd.definition || '',
    sdd.titre,
  ].join(' ').toLowerCase();

  const contentStems = new Set(
    contentText
      .replace(/['']/g, ' ')
      .split(/[\s/,().:;!?"]+/)
      .filter(w => w.length > 2)
      .map(stemFr)
  );

  // Check overlap: at least one title stem should appear in content
  const matches = titleWords.filter(w => contentStems.has(w));
  const threshold = titleWords.length <= 2 ? 1 : 2;
  return matches.length >= threshold;
}

/**
 * Strip content from a SDD, turning it into a stub (keeps only numero/titre/famille)
 */
function stripToStub(sdd: FicheSDD): FicheSDD {
  return {
    ...sdd,
    tags: [],
    abreviations: [],
    synonymes: [],
    termesAssocies: [],
    resumeRapide: '',
    definition: '',
    etiologiesPrincipales: '',
    signesGravite: '',
    interrogatoireCible: '',
    examenCliniqueCible: '',
    bilanPremiereIntention: '',
    strategieDiagnostique: '',
    principesTraitement: '',
    surveillance: '',
    educationPatient: '',
    reflexesECOS: [],
    piegesFrequents: [],
    phrasesCles: [],
    aNeJamaisOublier: [],
    presentationsTypiques: [],
    scenariosExemples: [],
    sourceValidation: 'stub',
  };
}

/**
 * Déduplique les fiches SDD : garde la plus complète pour chaque numéro.
 * Corrige aussi le titre officiel et la famille.
 * Vérifie la cohérence du contenu avec le titre officiel.
 */
export function deduplicateAndAudit(fiches: FicheSDD[]): {
  cleaned: FicheSDD[];
  report: SddAuditReport;
} {
  // Group by numero
  const byNumero = new Map<number, FicheSDD[]>();
  for (const f of fiches) {
    const arr = byNumero.get(f.numero) || [];
    arr.push(f);
    byNumero.set(f.numero, arr);
  }

  // Deduplicate: keep the most complete
  const duplicates: number[] = [];
  const cleaned: FicheSDD[] = [];
  for (const [num, arr] of byNumero) {
    if (arr.length > 1) duplicates.push(num);
    arr.sort((a, b) => completenessScore(b) - completenessScore(a));
    const best = { ...arr[0] };
    if (arr.length > 1) {
      const allTags = new Set(arr.flatMap(a => a.tags));
      const allSyns = new Set(arr.flatMap(a => a.synonymes));
      const allPres = new Set(arr.flatMap(a => a.presentationsTypiques));
      best.tags = [...allTags];
      best.synonymes = [...allSyns];
      best.presentationsTypiques = [...allPres];
    }
    cleaned.push(best);
  }

  // Update official title & famille + content coherence check
  let titlesUpdated = 0;
  let contentMismatches = 0;
  const officialMap = new Map(OFFICIAL_SDD_LIST.map(o => [o.numero, o]));
  for (let i = 0; i < cleaned.length; i++) {
    const sdd = cleaned[i];
    const official = officialMap.get(sdd.numero);
    if (official) {
      // Check content coherence BEFORE updating title
      if (!isContentCoherent(sdd, official.titre)) {
        contentMismatches++;
        // Strip wrong content — better a stub than misleading info
        cleaned[i] = stripToStub(sdd);
        cleaned[i].titre = official.titre;
        cleaned[i].famille = official.famille;
        cleaned[i].familleLabel = getFamilleLabelFromId(official.famille);
        continue;
      }
      if (sdd.titre !== official.titre) titlesUpdated++;
      sdd.titre = official.titre;
      sdd.famille = official.famille;
      sdd.familleLabel = getFamilleLabelFromId(official.famille);
    }
  }

  // Find missing
  const present = new Set(cleaned.map(f => f.numero));
  const missing = OFFICIAL_SDD_LIST
    .filter(o => !present.has(o.numero))
    .map(o => o.numero);

  cleaned.sort((a, b) => a.numero - b.numero);

  return {
    cleaned,
    report: {
      totalLoaded: cleaned.length,
      duplicates,
      missing,
      titlesUpdated,
      contentMismatches,
    },
  };
}

/**
 * Génère des fiches minimales pour les SDD manquantes
 */
export function generateMissingSdd(missingNumeros: number[]): FicheSDD[] {
  const officialMap = new Map(OFFICIAL_SDD_LIST.map(o => [o.numero, o]));
  return missingNumeros.map(num => {
    const official = officialMap.get(num)!;
    return {
      numero: num,
      titre: official.titre,
      famille: official.famille,
      familleLabel: getFamilleLabelFromId(official.famille),
      tags: [],
      abreviations: [],
      synonymes: [],
      termesAssocies: [],
      resumeRapide: '',
      definition: '',
      etiologiesPrincipales: '',
      signesGravite: '',
      interrogatoireCible: '',
      examenCliniqueCible: '',
      bilanPremiereIntention: '',
      strategieDiagnostique: '',
      principesTraitement: '',
      surveillance: '',
      educationPatient: '',
      reflexesECOS: [],
      piegesFrequents: [],
      phrasesCles: [],
      aNeJamaisOublier: [],
      presentationsTypiques: [],
      domainesECOS: [],
      specialites: [],
      itemsR2C: [],
      difficulte: 2 as const,
      tombabilite: 'moyenne' as const,
      scenariosExemples: [],
      statutRevision: 'non_vue' as const,
      datesDernieresRevisions: [],
      notesPersonnelles: '',
      scoresMoyens: [],
      favori: false,
    };
  });
}

function getFamilleLabelFromId(famille: string): string {
  switch (famille) {
    case 'I': return 'Symptômes et signes cliniques';
    case 'II': return 'Données paracliniques';
    case 'III': return 'Prise en charge aiguë et chronique';
    case 'IV': return 'Prévention';
    case 'V': return 'Situations diverses';
    default: return '';
  }
}
