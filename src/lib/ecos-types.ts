// ====== INTERFACES R2C ======
export interface CompetenceGenerique {
  code: 'clinicien' | 'communicateur' | 'cooperateur' | 'acteur_sante_publique' | 'praticien_reflexif' | 'scientifique' | 'responsable_ethique';
  label: string;
}

export interface ItemConnaissanceR2C {
  itemNumero: number;
  itemTitre: string;
  rang: 'A' | 'B';
  rubrique: string;
  intitule: string;
}

// ====== MODÈLE PRINCIPAL : FICHE SDD ======
export interface FicheSDD {
  id?: number;
  numero: number;                        // 1 à 356 (numérotation officielle)
  titre: string;
  famille: 'I' | 'II' | 'III' | 'IV' | 'V';
  familleLabel: string;

  // Tags et matching
  tags: string[];
  abreviations: string[];
  synonymes: string[];
  termesAssocies: string[];

  // Contenu actionnable
  resumeRapide: string;

  // Sections structurées
  definition: string;
  etiologiesPrincipales: string;
  signesGravite: string;
  interrogatoireCible: string;
  examenCliniqueCible: string;
  bilanPremiereIntention: string;
  strategieDiagnostique: string;
  principesTraitement: string;
  surveillance: string;
  educationPatient: string;

  // Sections optionnelles (urgence, iconographie, procédure)
  urgenceVitale?: string;
  iconographie?: string;
  procedure?: string;

  // Spécifique ECOS
  reflexesECOS: string[];
  piegesFrequents: string[];
  phrasesCles: string[];
  aNeJamaisOublier: string[];

  // Communication
  annonce?: string;
  communicationInterpro?: string;

  // Cas cliniques typiques pour le matching contextuel
  // Phrases/mots-clés qui apparaissent typiquement dans les vignettes ECOS
  presentationsTypiques: string[];

  // Métadonnées
  domainesECOS: string[];
  specialites: string[];
  itemsR2C: number[];
  attendusApprentissage?: string[];
  competencesGeneriques?: CompetenceGenerique[];
  itemsConnaissanceR2C?: ItemConnaissanceR2C[];
  difficulte: 1 | 2 | 3 | 4 | 5;
  tombabilite: 'haute' | 'moyenne' | 'basse';

  // Scénarios
  scenariosExemples: ScenarioECOS[];

  // Tracking personnel
  statutRevision: 'non_vue' | 'en_cours' | 'maitrisee';
  datesDernieresRevisions: string[];
  notesPersonnelles: string;
  scoresMoyens: number[];
  favori: boolean;

  // Spaced repetition (SM-2)
  easeFactor?: number;
  interval?: number;
  nextReviewDate?: string;

  // Source validation
  sourceValidation?: 'college' | 'ia_enrichi' | 'stub';
}

// ====== MODÈLE SCÉNARIO ======
export interface ScenarioECOS {
  id: string;
  titre: string;
  sddPrincipale: number;
  sddSecondaires: number[];
  domainePrincipal: string;
  domaineSecondaire?: string;
  specialite: string;
  dureeMinutes: 7 | 8;

  consigneEtudiant: string;
  briefingPS?: string;
  briefingExaminateur?: string;

  lieuSoin: string;
  typeStation: 'avec_PS' | 'avec_PSS' | 'sans_PS_PSS';
  categorieAge?: string;

  grilleEvaluation: CritereGrille[];
  documentsStation?: string[];

  correctionDetaillee: string;

  difficulte: 1 | 2 | 3 | 4 | 5;
  tags: string[];
}

export interface CritereGrille {
  description: string;
  points: number;
  section: 'aptitudes_cliniques' | 'communication';
  obligatoire: boolean;
  conseil?: string;
  // Pour communication : évaluation sur 3 niveaux (insuffisant / satisfaisant / remarquable)
  // Pour aptitudes_cliniques : binaire (observé = 1, non observé = 0)
}

// 13 compétences relationnelles officielles ECOS
export const COMPETENCES_RELATIONNELLES = [
  'Aptitude à écouter le patient / le pair',
  'Aptitude à questionner',
  'Aptitude à fournir les renseignements au patient / aux aidants',
  'Aptitude à structurer/mener l\'entrevue',
  'Communication non verbale',
  'Communication avec les pairs (clarté de communication)',
  'Aptitude à coopérer avec les pairs',
  'Aptitude à faire la synthèse des données',
  'Aptitude à structurer l\'examen clinique',
  'Aptitude à mener l\'examen clinique',
  'Aptitude à planifier les soins (approche centrée patient)',
  'Aptitude à proposer une prise en charge (situations aiguës/chroniques)',
  'Aptitude à réaliser le geste technique / procédure',
] as const;

// Types de stations officiels
export const TYPES_STATION = [
  { id: 'avec_PS' as const, label: 'Avec Patient Standardisé (PS)', description: 'Interaction avec un patient/parent/proche issu de la société civile. Langage vulgarisé, pas de contact physique.' },
  { id: 'avec_PSS' as const, label: 'Avec Professionnel de Santé Standardisé (PSS)', description: 'Interaction avec un professionnel de santé. Termes médicaux et techniques.' },
  { id: 'sans_PS_PSS' as const, label: 'Sans PS ni PSS', description: 'Raisonnement à voix haute. Termes médicaux et techniques. Possible mannequin de simulation.' },
] as const;

// ====== SESSION D'ENTRAÎNEMENT ======
export interface TrainingSession {
  id?: number;
  date: Date;
  mode: 'cible' | 'aleatoire' | 'circuit' | 'personnalise';
  stations: StationResult[];
  scoreTotal: number;
  scoreMax: number;
  dureeTotal: number; // seconds
}

export interface StationResult {
  scenarioId: string;
  sddNumero: number;
  sddTitre: string;
  domaine: string;
  score: number;
  scoreMax: number;
  criteresEvalues: { description: string; fait: boolean; partiel: boolean; points: number }[];
  notesEtudiant?: string;
  duree: number; // seconds
}

// ====== CONSTANTES ======
export const FAMILLES_SDD = [
  { id: 'I' as const, label: 'Symptômes et signes cliniques', range: '1-177', color: '#FF6B6B' },
  { id: 'II' as const, label: 'Données paracliniques', range: '178-237', color: '#4DABF7' },
  { id: 'III' as const, label: 'Prise en charge aiguë et chronique', range: '238-301', color: '#51CF66' },
  { id: 'IV' as const, label: 'Prévention', range: '302-325', color: '#FFA94D' },
  { id: 'V' as const, label: 'Situations diverses', range: '326-356', color: '#CC5DE8' },
];

export const DOMAINES_ECOS = [
  'Entretien / Interrogatoire',
  'Examen clinique',
  'Stratégie diagnostique',
  'Stratégie pertinente de prise en charge',
  'Urgence vitale',
  'Annonce et information du patient',
  'Communication interprofessionnelle',
  'Éducation et prévention',
  'Synthèse des résultats d\'examens paracliniques',
  'Iconographie',
  'Procédure / Examen clinique et paraclinique',
];

export function getFamilleColor(famille: string): string {
  return FAMILLES_SDD.find(f => f.id === famille)?.color ?? '#888';
}

export function getTombabiliteLabel(t: string): { label: string; color: string } {
  switch (t) {
    case 'haute': return { label: 'HAUTE', color: '#FF6B6B' };
    case 'moyenne': return { label: 'MOYENNE', color: '#FFA94D' };
    case 'basse': return { label: 'BASSE', color: '#51CF66' };
    default: return { label: t, color: '#888' };
  }
}
