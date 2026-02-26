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

  // Métadonnées
  domainesECOS: string[];
  specialites: string[];
  itemsR2C: number[];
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
  section: 'aptitudes_cliniques' | 'communication' | 'performance';
  obligatoire: boolean;
  conseil?: string;
}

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
