import type { ItemConnaissanceR2C } from './ecos-types';

// ====== RÉFÉRENTIEL ITEMS DE CONNAISSANCE R2C ======
// Mapping des items R2C principaux avec leurs items de connaissance Rang A et Rang B
// Source : Annexe 1 de l'arrêté du 8 avril 2013 modifié (référentiel R2C 2023-2024)

// Structure : itemNumero → tableau d'items de connaissance
const ITEMS_CONNAISSANCE_DB: Record<number, ItemConnaissanceR2C[]> = {
  // ITEM 1 — La relation médecin-malade
  1: [
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les bases de la communication médecin-malade' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les principes de l\'annonce d\'une maladie grave' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'B', rubrique: 'Prise en charge', intitule: 'Adapter sa communication à la situation clinique et au patient' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les mécanismes de défense du patient et du médecin' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'B', rubrique: 'Prise en charge', intitule: 'Savoir gérer les situations de conflit dans la relation de soin' },
  ],
  // ITEM 2 — Les valeurs professionnelles du médecin et des autres professions de santé
  2: [
    { itemNumero: 2, itemTitre: 'Les valeurs professionnelles du médecin', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les principes du professionnalisme médical' },
    { itemNumero: 2, itemTitre: 'Les valeurs professionnelles du médecin', rang: 'A', rubrique: 'Définition', intitule: 'Connaître le secret médical et ses dérogations' },
    { itemNumero: 2, itemTitre: 'Les valeurs professionnelles du médecin', rang: 'B', rubrique: 'Éthique', intitule: 'Argumenter les principes éthiques lors de situations cliniques complexes' },
  ],
  // ITEM 3 — Le raisonnement et la décision en médecine
  3: [
    { itemNumero: 3, itemTitre: 'Le raisonnement et la décision en médecine', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les étapes du raisonnement clinique' },
    { itemNumero: 3, itemTitre: 'Le raisonnement et la décision en médecine', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les biais cognitifs en médecine' },
    { itemNumero: 3, itemTitre: 'Le raisonnement et la décision en médecine', rang: 'B', rubrique: 'Diagnostic', intitule: 'Appliquer la médecine fondée sur les preuves au raisonnement clinique' },
  ],
  // ITEM 4 — Droits du patient
  4: [
    { itemNumero: 4, itemTitre: 'Droits individuels et collectifs du patient', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les droits fondamentaux du patient (loi du 4 mars 2002)' },
    { itemNumero: 4, itemTitre: 'Droits individuels et collectifs du patient', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les principes du consentement libre et éclairé' },
    { itemNumero: 4, itemTitre: 'Droits individuels et collectifs du patient', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les directives anticipées et la personne de confiance' },
    { itemNumero: 4, itemTitre: 'Droits individuels et collectifs du patient', rang: 'B', rubrique: 'Prise en charge', intitule: 'Savoir informer le patient dans le cadre du devoir d\'information' },
  ],
  // ITEM 7 — Les droits de l'Homme
  7: [
    { itemNumero: 7, itemTitre: 'Les droits de l\'Homme. Les problèmes éthiques', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les principes éthiques fondamentaux en médecine' },
    { itemNumero: 7, itemTitre: 'Les droits de l\'Homme. Les problèmes éthiques', rang: 'B', rubrique: 'Éthique', intitule: 'Argumenter les enjeux éthiques de situations cliniques complexes' },
  ],
  // ITEM 9 — Certificats médicaux, décès
  9: [
    { itemNumero: 9, itemTitre: 'Certificats médicaux. Décès et législation', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les règles de rédaction d\'un certificat médical' },
    { itemNumero: 9, itemTitre: 'Certificats médicaux. Décès et législation', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les règles de rédaction du certificat de décès' },
    { itemNumero: 9, itemTitre: 'Certificats médicaux. Décès et législation', rang: 'B', rubrique: 'Prise en charge', intitule: 'Savoir identifier les obstacles médico-légaux' },
  ],
  // ITEM 21 — Examen neurologique
  21: [
    { itemNumero: 21, itemTitre: 'Examen neurologique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les éléments de l\'examen neurologique de base' },
    { itemNumero: 21, itemTitre: 'Examen neurologique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Savoir tester les paires crâniennes' },
    { itemNumero: 21, itemTitre: 'Examen neurologique', rang: 'B', rubrique: 'Diagnostic', intitule: 'Interpréter un syndrome neurologique localisateur' },
  ],
  // ITEM 44 — Suivi d'un nourrisson
  44: [
    { itemNumero: 44, itemTitre: 'Suivi d\'un nourrisson, d\'un enfant et d\'un adolescent normal', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les étapes du développement psychomoteur' },
    { itemNumero: 44, itemTitre: 'Suivi d\'un nourrisson, d\'un enfant et d\'un adolescent normal', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître le calendrier des examens obligatoires de l\'enfant' },
    { itemNumero: 44, itemTitre: 'Suivi d\'un nourrisson, d\'un enfant et d\'un adolescent normal', rang: 'B', rubrique: 'Diagnostic', intitule: 'Dépister un retard de développement psychomoteur' },
  ],
  // ITEM 68 — Troubles du comportement alimentaire
  68: [
    { itemNumero: 68, itemTitre: 'Troubles du comportement alimentaire', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les critères diagnostiques de l\'anorexie mentale et de la boulimie' },
    { itemNumero: 68, itemTitre: 'Troubles du comportement alimentaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les signes de gravité des TCA' },
    { itemNumero: 68, itemTitre: 'Troubles du comportement alimentaire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de prise en charge des TCA' },
  ],
  // ITEM 75 — Addiction au tabac
  75: [
    { itemNumero: 75, itemTitre: 'Addiction au tabac', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évaluer la dépendance au tabac (test de Fagerström)' },
    { itemNumero: 75, itemTitre: 'Addiction au tabac', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les stratégies de sevrage tabagique' },
    { itemNumero: 75, itemTitre: 'Addiction au tabac', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les traitements médicamenteux du sevrage' },
  ],
  // ITEM 87 — Altération de la fonction auditive
  87: [
    { itemNumero: 87, itemTitre: 'Altération de la fonction auditive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant une surdité' },
    { itemNumero: 87, itemTitre: 'Altération de la fonction auditive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter un audiogramme simple' },
    { itemNumero: 87, itemTitre: 'Altération de la fonction auditive', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la réhabilitation auditive' },
  ],
  // ITEM 102 — Douleur thoracique
  102: [
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les étiologies urgentes d\'une douleur thoracique' },
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître la démarche diagnostique devant une douleur thoracique' },
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier un syndrome coronarien aigu' },
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge d\'un SCA ST+' },
  ],
  // ITEM 131 — Douleur abdominale aiguë
  131: [
    { itemNumero: 131, itemTitre: 'Douleur abdominale aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les étiologies chirurgicales urgentes' },
    { itemNumero: 131, itemTitre: 'Douleur abdominale aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic selon la topographie de la douleur' },
    { itemNumero: 131, itemTitre: 'Douleur abdominale aiguë chez l\'enfant et l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Planifier le bilan de première intention' },
  ],
  // ITEM 157 — Infections urinaires
  157: [
    { itemNumero: 157, itemTitre: 'Infections urinaires de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une infection urinaire simple et compliquée' },
    { itemNumero: 157, itemTitre: 'Infections urinaires de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître l\'antibiothérapie de première intention' },
    { itemNumero: 157, itemTitre: 'Infections urinaires de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications d\'imagerie dans les IU' },
  ],
  // ITEM 199 — Dyspnée
  199: [
    { itemNumero: 199, itemTitre: 'Dyspnée aiguë et chronique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Identifier les signes de gravité d\'une dyspnée' },
    { itemNumero: 199, itemTitre: 'Dyspnée aiguë et chronique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique' },
    { itemNumero: 199, itemTitre: 'Dyspnée aiguë et chronique', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge en urgence d\'une dyspnée aiguë' },
  ],
  // ITEM 210 — Pneumopathie interstitielle diffuse
  210: [
    { itemNumero: 210, itemTitre: 'Pneumopathie interstitielle diffuse', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les signes cliniques et radiologiques' },
    { itemNumero: 210, itemTitre: 'Pneumopathie interstitielle diffuse', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies' },
  ],
  // ITEM 226 — Insuffisance rénale aiguë
  226: [
    { itemNumero: 226, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une IRA et la distinguer d\'une IRC' },
    { itemNumero: 226, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier les signes de gravité (hyperkaliémie, surcharge)' },
    { itemNumero: 226, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de l\'épuration extra-rénale en urgence' },
  ],
  // ITEM 230 — Diabète de type 1 et 2
  230: [
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les critères diagnostiques du diabète' },
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les objectifs glycémiques et la stratégie thérapeutique' },
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'A', rubrique: 'Complications', intitule: 'Connaître les complications aiguës et chroniques' },
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître l\'éducation thérapeutique du patient diabétique' },
  ],
  // ITEM 237 — Acrosyndromes vasculaires
  237: [
    { itemNumero: 237, itemTitre: 'Acrosyndromes vasculaires', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer un phénomène de Raynaud primaire d\'un secondaire' },
    { itemNumero: 237, itemTitre: 'Acrosyndromes vasculaires', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des acrosyndromes vasculaires' },
  ],
  // ITEM 260 — Hémorragie digestive
  260: [
    { itemNumero: 260, itemTitre: 'Hémorragie digestive', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer la gravité d\'une hémorragie digestive' },
    { itemNumero: 260, itemTitre: 'Hémorragie digestive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principales étiologies selon la localisation' },
    { itemNumero: 260, itemTitre: 'Hémorragie digestive', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge en urgence' },
  ],
  // ITEM 291 — Traitement antithrombotique
  291: [
    { itemNumero: 291, itemTitre: 'Traitement antithrombotique', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principales classes d\'antithrombotiques' },
    { itemNumero: 291, itemTitre: 'Traitement antithrombotique', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications du traitement anticoagulant' },
    { itemNumero: 291, itemTitre: 'Traitement antithrombotique', rang: 'B', rubrique: 'Surveillance', intitule: 'Surveiller un traitement anticoagulant et gérer les complications' },
  ],
  // ITEM 312 — Prévention cardiovasculaire
  312: [
    { itemNumero: 312, itemTitre: 'Prévention cardiovasculaire', rang: 'A', rubrique: 'Prévention', intitule: 'Identifier les facteurs de risque cardiovasculaire' },
    { itemNumero: 312, itemTitre: 'Prévention cardiovasculaire', rang: 'A', rubrique: 'Prévention', intitule: 'Évaluer le risque cardiovasculaire global' },
    { itemNumero: 312, itemTitre: 'Prévention cardiovasculaire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Proposer une stratégie de prévention adaptée' },
  ],
  // ITEM 328 — État de choc
  328: [
    { itemNumero: 328, itemTitre: 'État de choc. Principales étiologies', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un état de choc et identifier son type' },
    { itemNumero: 328, itemTitre: 'État de choc. Principales étiologies', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître la prise en charge immédiate d\'un état de choc' },
    { itemNumero: 328, itemTitre: 'État de choc. Principales étiologies', rang: 'B', rubrique: 'Diagnostic', intitule: 'Distinguer les différents types de choc par le mécanisme physiopathologique' },
  ],
  // ITEM 332 — Arrêt cardio-respiratoire
  332: [
    { itemNumero: 332, itemTitre: 'Arrêt cardio-respiratoire', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un ACR et débuter une réanimation cardio-pulmonaire' },
    { itemNumero: 332, itemTitre: 'Arrêt cardio-respiratoire', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître l\'algorithme de prise en charge de l\'ACR' },
    { itemNumero: 332, itemTitre: 'Arrêt cardio-respiratoire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les causes réversibles d\'ACR (4H-4T)' },
  ],
  // ITEM 338 — Coma non traumatique
  338: [
    { itemNumero: 338, itemTitre: 'État confusionnel et trouble de conscience chez l\'adulte et chez l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évaluer la profondeur d\'un trouble de conscience (Glasgow)' },
    { itemNumero: 338, itemTitre: 'État confusionnel et trouble de conscience chez l\'adulte et chez l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principales étiologies de coma' },
    { itemNumero: 338, itemTitre: 'État confusionnel et trouble de conscience chez l\'adulte et chez l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge en urgence d\'un coma' },
  ],
  // ITEM 345 — AVC
  345: [
    { itemNumero: 345, itemTitre: 'Accidents vasculaires cérébraux', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître les signes d\'un AVC et connaître l\'urgence thérapeutique' },
    { itemNumero: 345, itemTitre: 'Accidents vasculaires cérébraux', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer AVC ischémique et hémorragique' },
    { itemNumero: 345, itemTitre: 'Accidents vasculaires cérébraux', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications et contre-indications de la thrombolyse' },
  ],
};

/**
 * Retourne les items de connaissance R2C pour une SDD donnée,
 * en se basant sur les numéros d'items R2C associés.
 */
export function getItemsConnaissanceForSdd(itemsR2C: number[]): ItemConnaissanceR2C[] {
  const result: ItemConnaissanceR2C[] = [];
  for (const num of itemsR2C) {
    const items = ITEMS_CONNAISSANCE_DB[num];
    if (items) {
      result.push(...items);
    }
  }
  return result;
}

/**
 * Retourne tous les numéros d'items couverts dans la base
 */
export function getCoveredItemNumbers(): number[] {
  return Object.keys(ITEMS_CONNAISSANCE_DB).map(Number);
}
