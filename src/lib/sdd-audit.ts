import type { FicheSDD } from './ecos-types';
import { OFFICIAL_SDD_LIST } from './sdd-official-list';

export interface SddAuditReport {
  totalLoaded: number;
  duplicates: number[];
  missing: number[];
  titlesUpdated: number;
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
 * Déduplique les fiches SDD : garde la plus complète pour chaque numéro.
 * Corrige aussi le titre officiel et la famille.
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
    // Sort by completeness, keep best
    arr.sort((a, b) => completenessScore(b) - completenessScore(a));
    const best = { ...arr[0] };
    // Merge tags/synonymes/presentations from all duplicates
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

  // Update official title & famille
  let titlesUpdated = 0;
  const officialMap = new Map(OFFICIAL_SDD_LIST.map(o => [o.numero, o]));
  for (const sdd of cleaned) {
    const official = officialMap.get(sdd.numero);
    if (official) {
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
