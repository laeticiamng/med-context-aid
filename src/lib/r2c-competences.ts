import type { CompetenceGenerique } from './ecos-types';

// ====== 7 COMPÉTENCES GÉNÉRIQUES OFFICIELLES (Arrêté du 8 avril 2013 modifié) ======
export const COMPETENCES_GENERIQUES: (CompetenceGenerique & { description: string; color: string })[] = [
  {
    code: 'clinicien',
    label: 'Clinicien',
    description: 'Mener un entretien, réaliser un examen clinique, élaborer un raisonnement diagnostique et proposer une prise en charge.',
    color: '#ef4444',
  },
  {
    code: 'communicateur',
    label: 'Communicateur',
    description: 'Établir une relation thérapeutique, annoncer une nouvelle, adapter son discours au patient et à ses proches.',
    color: '#3b82f6',
  },
  {
    code: 'cooperateur',
    label: 'Coopérateur',
    description: 'Travailler en équipe interprofessionnelle, assurer la continuité des soins, communiquer avec les pairs.',
    color: '#22c55e',
  },
  {
    code: 'acteur_sante_publique',
    label: 'Acteur de santé publique',
    description: 'Prévenir, dépister, éduquer en santé, connaître le système de soins et les enjeux populationnels.',
    color: '#f59e0b',
  },
  {
    code: 'praticien_reflexif',
    label: 'Praticien réflexif',
    description: 'Auto-évaluer sa pratique, identifier ses limites, s\'engager dans une démarche d\'amélioration continue.',
    color: '#8b5cf6',
  },
  {
    code: 'scientifique',
    label: 'Scientifique',
    description: 'Appliquer une démarche scientifique, analyser la littérature, pratiquer une médecine fondée sur les preuves.',
    color: '#06b6d4',
  },
  {
    code: 'responsable_ethique',
    label: 'Responsable sur le plan éthique et déontologique',
    description: 'Respecter la déontologie, les principes éthiques, les droits du patient, le secret médical.',
    color: '#ec4899',
  },
];

// ====== ATTENDUS D'APPRENTISSAGE PAR FAMILLE DE SDD ======
export const ATTENDUS_PAR_FAMILLE: Record<string, string[]> = {
  'I': [
    'Analyser et hiérarchiser les données cliniques d\'un patient présentant un symptôme ou signe clinique',
    'Formuler les principales hypothèses diagnostiques',
    'Justifier la démarche diagnostique et la stratégie d\'investigation',
    'Argumenter l\'attitude thérapeutique et planifier le suivi',
    'Identifier les situations d\'urgence et planifier leur prise en charge',
    'Conduire un entretien médical structuré et adapté',
    'Réaliser et interpréter l\'examen clinique ciblé',
    'Communiquer avec le patient et son entourage de manière adaptée',
  ],
  'II': [
    'Analyser et interpréter les résultats des examens complémentaires',
    'Hiérarchiser les examens en fonction de leur pertinence diagnostique',
    'Connaître les valeurs normales et pathologiques des principaux examens',
    'Reconnaître les images typiques en imagerie médicale',
    'Synthétiser les données paracliniques pour le raisonnement diagnostique',
    'Expliquer au patient les résultats de manière compréhensible',
  ],
  'III': [
    'Proposer une prise en charge thérapeutique adaptée en situation aiguë ou chronique',
    'Argumenter le choix du traitement (bénéfice/risque)',
    'Rédiger une ordonnance conforme et sécurisée',
    'Planifier le suivi thérapeutique et adapter les traitements',
    'Reconnaître et prendre en charge les effets indésirables',
    'Coordonner les soins en équipe pluridisciplinaire',
    'Assurer l\'éducation thérapeutique du patient',
    'Gérer les situations d\'urgence vitale',
  ],
  'IV': [
    'Planifier et proposer une stratégie de prévention individuelle et collective',
    'Argumenter le dépistage des pathologies fréquentes',
    'Conseiller le patient en matière d\'hygiène de vie et de prévention',
    'Connaître le calendrier vaccinal et ses indications',
    'Éduquer le patient sur les facteurs de risque modifiables',
    'Appliquer les principes de santé publique à l\'échelle individuelle',
  ],
  'V': [
    'Gérer les situations cliniques transversales et pluridisciplinaires',
    'Appliquer les principes éthiques et déontologiques',
    'Connaître les aspects médico-légaux des situations rencontrées',
    'Maîtriser la communication dans les situations complexes',
    'Savoir orienter le patient dans le système de soins',
    'Gérer les aspects psychologiques et relationnels des soins',
  ],
};

// ====== MAPPING SDD → COMPÉTENCES GÉNÉRIQUES ======
// Chaque SDD mobilise un sous-ensemble des 7 compétences
export function getCompetencesForSdd(sddNumero: number, famille: string, domainesECOS: string[]): CompetenceGenerique[] {
  const comps: CompetenceGenerique[] = [];

  // Clinicien : toujours mobilisé
  comps.push({ code: 'clinicien', label: 'Clinicien' });

  // Communicateur : si annonce, éducation ou entretien
  const commDomaines = ['Annonce et information du patient', 'Éducation et prévention', 'Entretien / Interrogatoire', 'Communication interprofessionnelle'];
  if (domainesECOS.some(d => commDomaines.includes(d))) {
    comps.push({ code: 'communicateur', label: 'Communicateur' });
  }

  // Coopérateur : si communication interprofessionnelle
  if (domainesECOS.includes('Communication interprofessionnelle')) {
    comps.push({ code: 'cooperateur', label: 'Coopérateur' });
  }

  // Acteur de santé publique : famille IV (prévention) ou éducation
  if (famille === 'IV' || domainesECOS.includes('Éducation et prévention')) {
    comps.push({ code: 'acteur_sante_publique', label: 'Acteur de santé publique' });
  }

  // Scientifique : si stratégie diagnostique ou paraclinique
  if (domainesECOS.includes('Stratégie diagnostique') || domainesECOS.includes('Synthèse des résultats d\'examens paracliniques') || famille === 'II') {
    comps.push({ code: 'scientifique', label: 'Scientifique' });
  }

  // Praticien réflexif : toujours (auto-évaluation)
  comps.push({ code: 'praticien_reflexif', label: 'Praticien réflexif' });

  // Responsable éthique : SDD spécifiques (annonce, fin de vie, consentement, etc.)
  const ethiqueNumeros = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 135, 136, 137, 138, 139, 140, 141, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336, 337, 338, 339, 340, 341, 342, 343, 344, 345, 346, 347, 348, 349, 350, 351, 352, 353, 354, 355, 356];
  if (ethiqueNumeros.includes(sddNumero) || domainesECOS.includes('Annonce et information du patient')) {
    comps.push({ code: 'responsable_ethique', label: 'Responsable sur le plan éthique et déontologique' });
  }

  return comps;
}

export function getAttendusForSdd(famille: string): string[] {
  return ATTENDUS_PAR_FAMILLE[famille] || [];
}
