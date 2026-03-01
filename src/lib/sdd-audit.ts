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
 * Manual mapping: batch entry title keywords → correct official SDD numero.
 * Handles disease-based entries that can't be matched by stemming alone.
 * Format: [keyword_in_batch_title, correct_sdd_numero]
 */
const MANUAL_TITLE_MAP: [string, number][] = [
  // ── Batch 1: Symptômes ──
  ['douleur thoracique', 161],
  ['douleur abdominale', 4],
  ['distension abdominale', 3],
  ['splénomégalie', 58],
  ['hépatomégalie', 6],
  ['hernie de la paroi', 9],
  ['masse abdominale', 8],
  ['vomissements', 13],
  ['nausées', 12],
  ['méléna', 10],
  ['rectorragie', 10],
  ['diarrhée aiguë', 2],
  ['diarrhée chronique', 2],
  ['anomalie de la vision', 138],
  ['état de choc', 43],
  ['malaise et perte de connaissance', 50],
  ['malaise perte de connaissance', 50],
  ['syncope', 50],
  ['dyspnée', 162],
  ['dyspnée de l\'enfant', 162],
  ['dyspnée enfant', 162],
  ['hémoptysie', 14],
  ['douleur buccale', 91],
  ['anomalies de la mâchoire', 150],
  ['dysphagie', 52],
  ['douleur pelvienne', 99],
  ['tuméfaction scrotale', 108],
  ['douleur testiculaire', 100],
  ['douleur anale', 5],
  ['constipation', 1],
  ['ballonnements', 3],
  ['météorisme', 3],
  ['otalgie', 153],
  ['névralgie faciale', 144],
  ['douleur de la face', 144],
  ['douleur faciale', 144],
  ['troubles du sommeil', 135],
  ['troubles de la déglutition', 62],
  ['fausse route', 62],
  ['amaigrissement', 17],
  ['prise de poids', 57],
  ['asthénie', 21],
  ['fatigue', 21],
  ['prurit', 88],
  ['éruption cutanée', 85],
  ['exanthème', 37],
  ['fièvre de l\'enfant', 44],
  ['fièvre prolongée', 44],
  ['fièvre aiguë', 44],
  ['oedème facial', 151],
  ['oeil rouge', 152],
  ['troubles cognitifs', 131],
  ['déclin cognitif', 131],
  ['mouvements anormaux', 126],
  ['convulsions', 120],
  ['tremblements', 128],
  ['troubles de la marche', 66],
  ['troubles de l\'équilibre', 130],
  ['épistaxis', 147],
  ['dysphonie', 146],
  ['rhinorrhée', 155],
  ['ronflements', 156],
  ['goitre', 148],
  ['nodule thyroïdien', 148],
  ['douleur du rachis', 72],
  ['douleur articulaire', 67],
  ['douleurs articulaires', 67],
  ['boiterie', 68],
  ['faiblesse musculaire', 74],
  ['myalgies', 77],
  ['acné', 78],
  ['alopécie', 80],
  ['ulcère cutané', 92],
  ['escarre', 86],
  ['purpura', 89],
  ['ecchymose', 89],
  ['troubles du cycle', 94],
  ['brûlure mictionnelle', 96],
  ['rétention aiguë d\'urines', 97],
  ['incontinence urinaire', 103],
  ['leucorrhées', 104],
  ['saignement génital', 112],
  ['anomalie des bourses', 108],
  ['anxiété', 116],
  ['agitation', 114],
  ['hallucinations', 122],
  ['idées délirantes', 124],
  ['idées suicidaires', 125],
  ['paralysie faciale', 127],
  ['troubles du langage', 134],
  ['apathie', 117],
  ['strabisme', 157],
  ['diplopie', 143],
  ['détresse respiratoire', 160],
  ['bradycardie', 159],
  ['tachycardie', 166],
  ['palpitations', 165],
  ['expectoration', 163],
  ['brûlure', 168],
  ['morsure', 169],
  ['piqûre', 169],
  ['plaie', 170],
  ['traumatisme crânien', 172],
  ['traumatisme des membres', 173],
  ['traumatisme facial', 174],
  ['traumatisme thoracique', 177],
  ['traumatisme abdomin', 171],
  ['traumatisme rachidien', 175],
  ['traumatisme sévère', 176],
  ['polytraumatisé', 176],
  ['ictère', 47],
  ['hématurie', 102],
  ['protéinurie', 212],
  ['toux', 167],
  ['oedème des membres', 54],
  ['oedèmes des membres', 54],
  ['adénopathie', 16],
  ['anomalie de couleur des extrémités', 15],
  ['souffle cardiaque', 18],
  ['auscultation cardiaque', 18],
  ['souffle vasculaire', 19],
  ['claudication', 69],
  ['régurgitation du nourrisson', 11],
  ['incontinence fécale', 7],
  ['anomalie de la miction', 96],
  ['douleur de l\'épaule', 71],
  ['douleur du genou', 67],
  ['douleur de la hanche', 71],
  ['déformation du pied', 70],
  ['déformation du rachis', 65],
  ['chute', 27],
  ['trouble de l\'ongle', 81],
  ['anomalie cutanéo-muqueuse', 84],
  ['dermite', 85],
  ['fistule', 5],
  ['lésion péri-anale', 5],
  ['anomalie mammaire', 164],
  ['aménorrhée', 94],
  ['infertilité', 33],
  ['douleur pendant les rapports', 99],
  ['grosse jambe', 54],
  ['oedème localisé', 54],
  ['cyanose', 15],
  ['pâleur', 15],
  ['anomalie pondérale', 57],

  // ── Batch 2: Maladies → SDD symptôme ──
  ['avc', 121],
  ['déficit neurologique', 121],
  ['céphalée aiguë', 118],
  ['céphalée inhabituelle', 118],
  ['céphalée chronique', 118],
  ['céphalée', 118],
  ['vertige', 64],
  ['myasthénie', 74],
  ['neuropathie', 73],
  ['compression médullaire', 72],
  ['radiculalgie', 36],
  ['sciatique', 36],
  ['lombalgie', 36],
  ['polyarthrite rhumatoïde', 67],
  ['spondylarthrite', 72],
  ['goutte', 67],
  ['lupus', 85],
  ['vascularites', 89],
  ['sarcoïdose', 16],
  ['colique néphrétique', 36],
  ['insuffisance rénale aiguë', 199],
  ['insuffisance rénale chronique', 199],
  ['insuffisance rénale', 199],
  ['infection urinaire', 96],
  ['pneumonie', 167],
  ['tuberculose', 188],
  ['endocardite', 190],
  ['méningite', 183],
  ['méningo-encéphalite', 183],
  ['infection cutanée', 87],
  ['cellulite', 87],
  ['érysipèle', 87],
  ['infection ostéo-articulaire', 67],
  ['arthrite septique', 67],
  ['infection génitale', 104],
  ['salpingite', 99],
  ['zona', 93],
  ['grippe', 44],
  ['paludisme', 234],
  ['coqueluche', 167],
  ['hépatite virale', 47],
  ['hépatite aiguë', 206],
  ['cirrhose', 6],
  ['maladie de crohn', 2],
  ['rectocolite hémorragique', 2],
  ['mici', 2],
  ['cancer bronchique', 163],
  ['cancer du sein', 164],
  ['cancer colorectal', 10],
  ['cancer de la prostate', 95],
  ['cancer de la vessie', 102],
  ['cancer du rein', 102],
  ['cancer de l\'estomac', 12],
  ['cancer du pancréas', 47],
  ['cancer de l\'œsophage', 52],
  ['cancer de la thyroïde', 148],
  ['lymphome', 16],
  ['myélome', 210],
  ['leucémie', 216],
  ['anémie', 214],
  ['thrombopénie', 215],
  ['thrombose veineuse', 54],
  ['embolie pulmonaire', 162],
  ['fibrillation auriculaire', 166],
  ['insuffisance cardiaque', 162],
  ['syndrome coronarien', 161],
  ['infarctus', 161],
  ['péricardite', 161],
  ['valvulopathie', 18],
  ['hta', 42],
  ['hypertension artérielle', 42],
  ['diabète', 208],
  ['hyperthyroïdie', 194],
  ['hypothyroïdie', 194],
  ['insuffisance surrénale', 43],
  ['cushing', 57],
  ['hyperparathyroïdie', 200],
  ['ostéoporose', 228],
  ['asthme', 162],
  ['bpco', 167],
  ['pneumothorax', 161],
  ['pleurésie', 162],
  ['syndrome néphrotique', 212],
  ['glomérulonéphrite', 212],
  ['epilepsie', 120],
  ['épilepsie', 120],
  ['maladie de parkinson', 126],
  ['sclérose en plaques', 121],
  ['maladie d\'alzheimer', 131],
  ['confusion mentale', 119],
  ['confusion', 119],
  ['démence', 131],
  ['troubles du comportement alimentaire', 132],
  ['anorexie mentale', 132],
  ['boulimie', 132],
  ['dépression', 123],
  ['trouble bipolaire', 123],
  ['schizophrénie', 124],
  ['trouble panique', 116],
  ['alcoolisme', 49],
  ['addiction', 49],
  ['sevrage', 49],
  ['infection à vih', 234],
  ['vih', 234],
  ['sida', 234],
  ['grossesse normale', 268],
  ['accouchement', 98],
  ['suites de couches', 137],
  ['douleur post-opératoire', 34],
  ['insuffisance hépatique', 47],
  ['pancréatite', 4],
  ['appendicite', 4],
  ['ulcère gastro-duodénal', 12],
  ['reflux gastro-oesophagien', 11],
  ['rgo', 11],
  ['maladie coeliaque', 2],
  ['occlusion intestinale', 4],
  ['péritonite', 4],
  ['cholécystite', 4],
  ['diverticulite', 4],

  // ── Batch 3: Données paracliniques ──
  ['anomalie de la glycémie', 208],
  ['anomalie du bilan hépatique', 206],
  ['anomalie du bilan lipidique', 195],
  ['anomalie du bilan thyroïdien', 194],
  ['anomalie de la calcémie', 200],
  ['anomalie du ionogramme', 201],
  ['anomalie de l\'hémogramme', 223],
  ['leucocytes', 216],
  ['plaquettes', 215],
  ['anomalie de la coagulation', 213],
  ['anomalie de la crp', 203],
  ['anomalie de la créatinine', 199],
  ['anomalie de la protéinurie', 212],
  ['anomalie du lcr', 183],
  ['anomalie du liquide articulaire', 228],
  ['anomalie du liquide pleural', 163],
  ['anomalie de la radiographie thoracique', 163],
  ['anomalie de l\'ecg', 185],
  ['anomalie de l\'eeg', 226],
  ['anomalie de la spirométrie', 163],
  ['anomalie des gaz du sang', 192],
  ['anomalie de l\'imagerie abdominale', 224],
  ['anomalie de l\'imagerie cérébrale', 226],
  ['anomalie de l\'imagerie ostéo-articulaire', 228],
  ['anomalie de l\'imagerie mammaire', 164],
  ['anomalie de l\'échographie cardiaque', 185],
  ['anomalie de l\'échographie abdominale', 224],
  ['anomalie de l\'échographie rénale', 224],
  ['anomalie de l\'échographie pelvienne', 229],
  ['radiographie thoracique', 163],
  ['ecg', 185],
  ['eeg', 226],
  ['spirométrie', 163],
  ['gaz du sang', 192],
  ['imagerie cérébrale', 226],
  ['imagerie ostéo-articulaire', 228],

  // ── Batch 4: Prise en charge ──
  ['régime diététique', 270],
  ['activité physique adaptée', 247],
  ['traitement antalgique', 250],
  ['traitement anti-infectieux', 255],
  ['traitement anti-thrombotique', 248],
  ['traitement anticoagulant', 248],
  ['traitement corticoïde', 251],
  ['traitement diurétique', 253],
  ['traitement antihypertenseur', 42],
  ['traitement psychotrope', 256],
  ['traitement anti-épileptique', 120],
  ['traitement anti-diabétique', 281],
  ['traitement hypolipémiant', 252],
  ['traitement immunosuppresseur', 254],
  ['chimiothérapie', 254],
  ['transfusion sanguine', 272],
  ['oxygénothérapie', 162],
  ['soins palliatifs', 260],
  ['éducation thérapeutique', 279],
  ['annonce d\'une maladie grave', 327],
  ['douleur chronique', 260],
  ['arrêt cardiaque', 38],
  ['intoxication aiguë', 340],
  ['griffure', 169],
  ['prescription d\'un régime', 270],
  ['prescription de l\'activité', 247],
  ['prescription d\'un traitement antalgique', 250],
  ['prescription d\'un traitement anti-infectieux', 255],
  ['prescription d\'un traitement anti-thrombotique', 248],
  ['prescription d\'un traitement corticoïde', 251],
  ['prescription d\'un traitement diurétique', 253],
  ['prescription d\'un traitement antihypertenseur', 42],
  ['prescription d\'un traitement psychotrope', 256],
  ['prescription d\'un traitement anti-épileptique', 120],
  ['prescription d\'un traitement anti-diabétique', 281],
  ['prescription d\'un traitement hypolipémiant', 252],
  ['prescription et gestion d\'un traitement anticoagulant', 248],
  ['prescription d\'un traitement immunosuppresseur', 254],
  ['prescription et surveillance d\'une chimiothérapie', 254],
  ['prescription de la transfusion', 272],
  ['prescription d\'une oxygénothérapie', 162],
  ['demande d\'explication', 178],
  ['consultation de suivi', 279],
  ['prescription de soins', 260],

  // ── Batch 5: Prévention & Divers (corrigé selon liste officielle) ──
  ['prévention des cancers', 303],
  ['vaccination', 322],
  ['risques professionnels', 315],
  ['risques fœtaux', 312],
  ['risque cardiovasculaire', 320],
  ['ostéoporose', 306],
  ['infections nosocomiales', 311],
  ['prévention de la mtev', 248],
  ['dépistage des ist', 305],
  ['conduites à risque', 313],
  ['risque iatrogène', 348],
  ['prévention de la dénutrition', 30],
  ['perte d\'autonomie', 31],
  ['saturnisme', 315],
  ['plomb', 315],
  ['amiante', 315],
  ['accidents domestiques', 325],
  ['mort subite du nourrisson', 318],
  ['prévention du suicide', 309],
  ['violences conjugales', 317],
  ['violences familiales', 351],
  ['sujet âgé', 264],
  ['femme enceinte', 264],
  ['insuffisant rénal', 264],
  ['insuffisant hépatique', 264],
  ['chez l\'enfant', 264],
  ['anticoagulants', 248],
  ['anaphylaxie', 299],
  ['quincke', 151],
  ['accident d\'exposition au sang', 336],
  ['aes', 336],
  ['demande d\'un examen', 178],
  ['contraception', 257],
  ['allaitement', 273],
  ['décubitus prolongé', 276],
  ['consultation de suivi', 279],
  ['conciliation médicamenteuse', 266],

  // ── Batch 2: Maladies manquantes ──
  ['troubles mictionnels', 23],
  ['hypoglycémie', 209],
  ['acidocétose', 208],
  ['décompensation diabétique', 208],
  ['hypercalcémie', 200],
  ['hypocalcémie', 200],
  ['hyponatrémie', 202],
  ['hypernatrémie', 202],
  ['hyperkaliémie', 201],
  ['hypokaliémie', 201],
  ['polyglobulie', 214],
  ['coagulopathie', 213],
  ['hémophilie', 213],
  ['troubles du rythme', 166],
  ['bloc auriculo-ventriculaire', 159],
  ['urticaire', 88],
  ['eczéma', 85],
  ['psoriasis', 85],
  ['ascite', 3],
  ['coma', 28],
  ['déshydratation', 32],
  ['hémorragie digestive', 10],

  // ── Batch 4: Prise en charge manquantes ──
  ['insulinothérapie', 280],
  ['fracture', 173],
  ['entorse', 173],
  ['luxation', 173],
  ['certificat de décès', 333],
  ['certificat médical', 333],
  ['refus de soins', 343],
  ['kinésithérapie', 247],
  ['rééducation', 247],
  ['consultation pré-anesthésique', 300],
  ['nutrition artificielle', 30],
  ['nutrition entérale', 30],
  ['noyade', 160],
  ['tentative de suicide', 125],
  ['malaise du nourrisson', 46],
  ['maltraitance', 321],
  ['arrêt de travail', 339],
  ['fin de vie', 337],
  ['sepsis', 43],
  ['état septique', 43],

  // ── Batch 5: Maladies famille V ──
  ['thyroïdite', 194],
  ['phéochromocytome', 42],
  ['sclérose latérale amyotrophique', 74],
  ['amylose', 212],
  ['sjögren', 91],
  ['syndrome sec', 91],
  ['hémochromatose', 207],

  // ── Abréviations courantes manquantes ──
  ['sla', 74],
  ['sep', 121],
  ['alte', 46],
  ['brue', 46],
  ['ivg', 332],
  ['avk', 248],
  ['aod', 248],
  ['ains', 249],

  // ── Formes singulier / alternatives manquantes (batch 4) ──
  ['anticoagulant', 248],
  ['nosocomial', 311],
  ['risque infectieux nosocomial', 311],
  ['polytraumatisme', 176],
  ['douleur de l\'enfant', 261],
  ['douleur du nourrisson', 261],

  // ── Formes manquantes (batch 5) ──
  ['motoneurone', 74],
  ['maladie du motoneurone', 74],
  ['hémorroïde', 5],
  ['hémorroïdaire', 5],
  ['pathologie hémorroïdaire', 5],

  // ── Remapping corrigé par vérification manuelle ──
  ['œdème du visage', 151],
  ['oedème du visage', 151],
  ['gonflement du visage', 151],

  // ── Termes cliniques courants non couverts ──
  ['ectoparasitose', 263],
  ['gale', 263],
  ['pédiculose', 263],
  ['poux', 263],
  ['surdosage', 340],
  ['overdose', 340],
  ['empoisonnement', 340],
  ['sigmoïdite', 4],
  ['angiocholite', 4],
  ['volvulus', 4],

  // ── Situations cliniques / prises en charge manquantes ──
  ['ménopause', 278],
  ['contage tuberculeux', 301],
  ['voie d\'abord vasculaire', 271],
  ['voie veineuse', 271],
  ['cathéter', 271],
  ['tuberculose bacillifère', 274],
  ['thrombophilie', 275],
  ['lombalgie aiguë', 277],
  ['suivi lombalgie', 277],
  ['consultation addictologie', 292],
  ['addictologie', 292],
  ['suivi gynécologie', 294],
  ['suivi gynécologique', 294],
  ['suivi gériatrique', 295],
  ['suivi gériatrie', 295],
  ['suivi pédiatrique', 296],
  ['suivi pédiatrie', 296],
  ['suivi cancérologie', 297],
  ['suivi cancer', 297],
  ['suivi cognitif', 298],
  ['troubles cognitifs suivi', 298],
  ['consultation voyageurs', 302],
  ['diabète gestationnel', 304],
  ['dépistage prénatal', 307],
  ['trisomie 21', 307],
  ['dépistage néonatal', 308],
  ['malade contagieux', 310],
  ['risques tabac', 314],
  ['sevrage tabagique', 314],
  ['emploi maintien', 316],
  ['maintien emploi', 316],
  ['surpoids prévention', 319],
  ['obésité prévention', 319],
  ['exposition écrans', 323],
  ['mode de vie', 324],
  ['accident du travail', 326],
  ['dossier médical', 329],
  ['accès au dossier', 329],
  ['aidant', 330],
  ['accompagnement aidant', 330],
  ['aléa thérapeutique', 331],
  ['erreur médicale', 331],
  ['traitement inapproprié', 334],
  ['investigation inappropriée', 334],
  ['aptitude sport', 335],
  ['certificat sport', 335],
  ['précarité', 338],
  ['patient précaire', 338],
  ['événement traumatique', 341],
  ['stress post-traumatique', 341],
  ['ordonnance', 342],
  ['courrier médical', 342],
  ['harcèlement', 344],
  ['handicap', 345],
  ['situation sanitaire', 346],
  ['isolement social', 347],
  ['précarité sociale', 347],
  ['effet indésirable', 348],
  ['socialisation', 349],
  ['interactions sociales', 349],
  ['violences sexuelles', 350],
  ['expliquer traitement', 352],
  ['déconditionnement', 353],
  ['observance', 354],
  ['sortie hospitalisation', 355],
  ['chirurgie ambulatoire', 356],
];

/**
 * Attempt to find a manual SDD match by checking if any mapping keyword
 * appears in the entry's title (case-insensitive, accent-normalized).
 */
function manualMatch(entry: FicheSDD): number | null {
  const titleNorm = entry.titre
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Sort by keyword length desc to match more specific patterns first
  const sorted = [...MANUAL_TITLE_MAP].sort((a, b) => b[0].length - a[0].length);

  for (const [keyword, sddNum] of sorted) {
    const kwNorm = keyword
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (titleNorm.includes(kwNorm)) {
      return sddNum;
    }
  }
  return null;
}

/**
 * Remap batch entries to their correct official SDD numbers.
 * Uses manual mapping first, then stemming-based matching as fallback.
 */
export function remapBatchEntries(entries: FicheSDD[]): FicheSDD[] {
  const officialMap = new Map(OFFICIAL_SDD_LIST.map(o => [o.numero, o]));
  const result: FicheSDD[] = [];

  for (const entry of entries) {
    const official = officialMap.get(entry.numero);

    // If this numero already matches its content, keep as-is
    // Use STRICT check (no completeness bypass) to catch mismatched batch entries
    if (official && isContentCoherentStrict(entry, official.titre)) {
      result.push(entry);
      continue;
    }

    // Try manual mapping first
    const manualNum = manualMatch(entry);
    if (manualNum && officialMap.has(manualNum)) {
      const off = officialMap.get(manualNum)!;
      result.push({
        ...entry,
        numero: manualNum,
        famille: off.famille,
        familleLabel: getFamilleLabelFromId(off.famille),
      });
      continue;
    }

    // Fallback: stemming-based auto-match
    let bestNum = -1;
    let bestScore = 0;
    for (const off of OFFICIAL_SDD_LIST) {
      const score = matchScore(entry, off);
      if (score > bestScore) {
        bestScore = score;
        bestNum = off.numero;
      }
    }

    // Lower threshold (≥30% match)
    if (bestNum > 0 && bestScore >= 0.3) {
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
 * STRICT content coherence check — no completeness bypass.
 * Used by remapBatchEntries where we MUST verify title/content match.
 */
function isContentCoherentStrict(sdd: FicheSDD, officialTitre: string): boolean {
  // If no content at all, it's a stub — coherent by default
  if (!sdd.resumeRapide && sdd.tags.length === 0) return true;

  // First: quick title similarity check — if batch titre is totally different from official, reject
  const entryTitleNorm = sdd.titre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const officialTitleNorm = officialTitre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Check if titles share any significant word (>3 chars)
  const entryWords = entryTitleNorm.split(/[\s/,()]+/).filter(w => w.length > 3).map(stemFr);
  const officialWords = new Set(officialTitleNorm.split(/[\s/,()]+/).filter(w => w.length > 3).map(stemFr));
  const titleOverlap = entryWords.filter(w => officialWords.has(w)).length;

  // If titles share no significant word at all, the content is likely mismatched
  if (entryWords.length > 0 && officialWords.size > 0 && titleOverlap === 0) return false;

  // Fall through to content-based check
  return isContentCoherentCore(sdd, officialTitre);
}

/**
 * Check if a SDD's content is coherent with its official title.
 * Uses stemmed word overlap between the title and content fields.
 * Returns true if content appears to match the title.
 *
 * IMPORTANT: Rich entries (completenessScore ≥ 8) are always considered coherent
 * because they were likely correctly remapped via the manual mapping table.
 */
export function isContentCoherent(sdd: FicheSDD, officialTitre: string): boolean {
  // Rich entries are trusted in dedup context
  if (completenessScore(sdd) >= 8) return true;
  return isContentCoherentCore(sdd, officialTitre);
}

function isContentCoherentCore(sdd: FicheSDD, officialTitre: string): boolean {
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

  // Build content text from ALL available fields
  const contentText = [
    ...sdd.tags,
    ...(sdd.synonymes || []),
    ...(sdd.specialites || []),
    ...(sdd.presentationsTypiques || []),
    sdd.resumeRapide,
    sdd.definition || '',
    sdd.titre,
    sdd.etiologiesPrincipales || '',
    sdd.interrogatoireCible || '',
  ].join(' ').toLowerCase();

  const contentStems = new Set(
    contentText
      .replace(/['']/g, ' ')
      .split(/[\s/,().:;!?"]+/)
      .filter(w => w.length > 2)
      .map(stemFr)
  );

  // Check overlap: require only 1 stem match (very lenient)
  const matches = titleWords.filter(w => contentStems.has(w));
  return matches.length >= 1;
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
