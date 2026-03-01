import type { ItemConnaissanceR2C } from './ecos-types';

/**
 * Items de connaissance R2C complémentaires.
 * Couvre les 106 items manquants référencés par DEFAULT_SDD_TO_R2C_ITEMS
 * mais absents de la base principale dans r2c-items-connaissance.ts.
 */
export const ITEMS_CONNAISSANCE_EXTRA: Record<number, ItemConnaissanceR2C[]> = {
  // ITEM 22 — Grossesse normale
  22: [
    { itemNumero: 22, itemTitre: 'Grossesse normale', rang: 'A', rubrique: 'Suivi', intitule: 'Connaître le suivi clinique et biologique d\'une grossesse normale' },
    { itemNumero: 22, itemTitre: 'Grossesse normale', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître les examens obligatoires et recommandés pendant la grossesse' },
    { itemNumero: 22, itemTitre: 'Grossesse normale', rang: 'B', rubrique: 'Diagnostic', intitule: 'Identifier les situations à risque nécessitant un suivi spécialisé' },
  ],
  // ITEM 23 — Accouchement, délivrance et suites de couches normales
  23: [
    { itemNumero: 23, itemTitre: 'Accouchement, délivrance et suites de couches normales', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le déroulement normal du travail et de l\'accouchement' },
    { itemNumero: 23, itemTitre: 'Accouchement, délivrance et suites de couches normales', rang: 'A', rubrique: 'Surveillance', intitule: 'Connaître la surveillance des suites de couches normales' },
    { itemNumero: 23, itemTitre: 'Accouchement, délivrance et suites de couches normales', rang: 'B', rubrique: 'Complications', intitule: 'Dépister les complications précoces du post-partum' },
  ],
  // ITEM 29 — Prématurité et retard de croissance intra-utérin
  29: [
    { itemNumero: 29, itemTitre: 'Prématurité et retard de croissance intra-utérin', rang: 'A', rubrique: 'Définition', intitule: 'Définir la prématurité et le RCIU et connaître leurs facteurs de risque' },
    { itemNumero: 29, itemTitre: 'Prématurité et retard de croissance intra-utérin', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications de la prématurité' },
  ],
  // ITEM 35 — Contraception
  35: [
    { itemNumero: 35, itemTitre: 'Contraception', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les différentes méthodes contraceptives et leurs indications' },
    { itemNumero: 35, itemTitre: 'Contraception', rang: 'A', rubrique: 'Prise en charge', intitule: 'Prescrire une contraception adaptée selon le contexte clinique' },
    { itemNumero: 35, itemTitre: 'Contraception', rang: 'B', rubrique: 'Urgence', intitule: 'Connaître la contraception d\'urgence' },
  ],
  // ITEM 36 — Interruption volontaire de grossesse
  36: [
    { itemNumero: 36, itemTitre: 'Interruption volontaire de grossesse', rang: 'A', rubrique: 'Définition', intitule: 'Connaître le cadre légal de l\'IVG en France' },
    { itemNumero: 36, itemTitre: 'Interruption volontaire de grossesse', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les méthodes d\'IVG (médicamenteuse et chirurgicale)' },
    { itemNumero: 36, itemTitre: 'Interruption volontaire de grossesse', rang: 'B', rubrique: 'Suivi', intitule: 'Organiser le suivi post-IVG et la contraception' },
  ],
  // ITEM 40 — Aménorrhée
  40: [
    { itemNumero: 40, itemTitre: 'Aménorrhée', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique d\'une aménorrhée primaire et secondaire' },
    { itemNumero: 40, itemTitre: 'Aménorrhée', rang: 'A', rubrique: 'Diagnostic', intitule: 'Prescrire le bilan de première intention devant une aménorrhée' },
    { itemNumero: 40, itemTitre: 'Aménorrhée', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies des aménorrhées' },
  ],
  // ITEM 41 — Hémorragies génitales chez la femme
  41: [
    { itemNumero: 41, itemTitre: 'Hémorragies génitales chez la femme', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant des métrorragies' },
    { itemNumero: 41, itemTitre: 'Hémorragies génitales chez la femme', rang: 'A', rubrique: 'Urgence', intitule: 'Éliminer une grossesse extra-utérine devant des métrorragies' },
    { itemNumero: 41, itemTitre: 'Hémorragies génitales chez la femme', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des ménométrorragies fonctionnelles et organiques' },
  ],
  // ITEM 42 — Tuméfaction pelvienne chez la femme
  42: [
    { itemNumero: 42, itemTitre: 'Tuméfaction pelvienne chez la femme', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant une masse pelvienne' },
    { itemNumero: 42, itemTitre: 'Tuméfaction pelvienne chez la femme', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies (kyste ovarien, fibrome)' },
  ],
  // ITEM 61 — Troubles nutritionnels chez le sujet âgé
  61: [
    { itemNumero: 61, itemTitre: 'Troubles nutritionnels chez le sujet âgé', rang: 'A', rubrique: 'Diagnostic', intitule: 'Dépister la dénutrition chez le sujet âgé (MNA, albuminémie)' },
    { itemNumero: 61, itemTitre: 'Troubles nutritionnels chez le sujet âgé', rang: 'A', rubrique: 'Prise en charge', intitule: 'Mettre en place une stratégie nutritionnelle adaptée' },
    { itemNumero: 61, itemTitre: 'Troubles nutritionnels chez le sujet âgé', rang: 'B', rubrique: 'Prévention', intitule: 'Prévenir la dénutrition en institution et à domicile' },
  ],
  // ITEM 63 — Confusion et démences
  63: [
    { itemNumero: 63, itemTitre: 'Confusion, démences', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un syndrome confusionnel et le distinguer d\'une démence' },
    { itemNumero: 63, itemTitre: 'Confusion, démences', rang: 'A', rubrique: 'Urgence', intitule: 'Rechercher et traiter les causes réversibles de confusion' },
    { itemNumero: 63, itemTitre: 'Confusion, démences', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de prise en charge des démences (Alzheimer, vasculaire)' },
  ],
  // ITEM 65 — Troubles psychiatriques de la grossesse et du post-partum
  65: [
    { itemNumero: 65, itemTitre: 'Troubles psychiatriques de la grossesse et du post-partum', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître un baby blues, une dépression du post-partum et une psychose puerpérale' },
    { itemNumero: 65, itemTitre: 'Troubles psychiatriques de la grossesse et du post-partum', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de prise en charge et les risques pour le nourrisson' },
  ],
  // ITEM 69 — Troubles des conduites alimentaires chez l'adolescent et l'adulte
  69: [
    { itemNumero: 69, itemTitre: 'Troubles des conduites alimentaires chez l\'adolescent et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer les troubles des conduites alimentaires' },
    { itemNumero: 69, itemTitre: 'Troubles des conduites alimentaires chez l\'adolescent et l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les critères d\'hospitalisation et les complications somatiques' },
  ],
  // ITEM 70 — Troubles somatoformes
  70: [
    { itemNumero: 70, itemTitre: 'Troubles somatoformes à tous les âges', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître un trouble somatoforme et ses différentes formes cliniques' },
    { itemNumero: 70, itemTitre: 'Troubles somatoformes à tous les âges', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la prise en charge pluridisciplinaire' },
  ],
  // ITEM 72 — Prescription et surveillance des psychotropes
  72: [
    { itemNumero: 72, itemTitre: 'Prescription et surveillance des psychotropes', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principales classes de psychotropes et leurs indications' },
    { itemNumero: 72, itemTitre: 'Prescription et surveillance des psychotropes', rang: 'A', rubrique: 'Surveillance', intitule: 'Surveiller les effets indésirables des psychotropes' },
    { itemNumero: 72, itemTitre: 'Prescription et surveillance des psychotropes', rang: 'B', rubrique: 'Prise en charge', intitule: 'Adapter les prescriptions chez le sujet âgé et la femme enceinte' },
  ],
  // ITEM 79 — Altération de la fonction visuelle
  79: [
    { itemNumero: 79, itemTitre: 'Altération de la fonction visuelle', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant une baisse d\'acuité visuelle brutale ou progressive' },
    { itemNumero: 79, itemTitre: 'Altération de la fonction visuelle', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître les urgences ophtalmologiques (OACR, OVCR, GFA, décollement de rétine)' },
    { itemNumero: 79, itemTitre: 'Altération de la fonction visuelle', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies de BAV progressive (cataracte, DMLA, glaucome)' },
  ],
  // ITEM 80 — Anomalie de la vision d'apparition brutale
  80: [
    { itemNumero: 80, itemTitre: 'Anomalie de la vision d\'apparition brutale', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et orienter en urgence une anomalie brutale de la vision' },
    { itemNumero: 80, itemTitre: 'Anomalie de la vision d\'apparition brutale', rang: 'B', rubrique: 'Diagnostic', intitule: 'Distinguer les causes vasculaires et non vasculaires' },
  ],
  // ITEM 81 — Œil rouge et/ou douloureux
  81: [
    { itemNumero: 81, itemTitre: 'Œil rouge et/ou douloureux', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant un œil rouge (conjonctivite, uvéite, GFA, kératite)' },
    { itemNumero: 81, itemTitre: 'Œil rouge et/ou douloureux', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un glaucome aigu par fermeture de l\'angle' },
    { itemNumero: 81, itemTitre: 'Œil rouge et/ou douloureux', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître le traitement de première intention des principales causes' },
  ],
  // ITEM 83 — Troubles de la réfraction
  83: [
    { itemNumero: 83, itemTitre: 'Troubles de la réfraction', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les différents troubles de la réfraction (myopie, hypermétropie, astigmatisme, presbytie)' },
    { itemNumero: 83, itemTitre: 'Troubles de la réfraction', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de correction optique et chirurgicale' },
  ],
  // ITEM 92 — Rachialgie
  92: [
    { itemNumero: 92, itemTitre: 'Rachialgie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Identifier les drapeaux rouges devant une lombalgie ou cervicalgie' },
    { itemNumero: 92, itemTitre: 'Rachialgie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer lombalgie commune et lombalgie symptomatique' },
    { itemNumero: 92, itemTitre: 'Rachialgie', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge d\'une lombalgie aiguë commune' },
  ],
  // ITEM 93 — Radiculalgie et syndrome canalaire
  93: [
    { itemNumero: 93, itemTitre: 'Radiculalgie et syndrome canalaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une sciatique et une cruralgie par hernie discale' },
    { itemNumero: 93, itemTitre: 'Radiculalgie et syndrome canalaire', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître le syndrome de la queue de cheval' },
    { itemNumero: 93, itemTitre: 'Radiculalgie et syndrome canalaire', rang: 'B', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un syndrome du canal carpien' },
  ],
  // ITEM 94 — Neuropathies périphériques
  94: [
    { itemNumero: 94, itemTitre: 'Neuropathies périphériques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les signes cliniques d\'une neuropathie périphérique' },
    { itemNumero: 94, itemTitre: 'Neuropathies périphériques', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies des polyneuropathies' },
  ],
  // ITEM 95 — Polyradiculonévrite aiguë inflammatoire (Guillain-Barré)
  95: [
    { itemNumero: 95, itemTitre: 'Polyradiculonévrite aiguë inflammatoire (syndrome de Guillain-Barré)', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un syndrome de Guillain-Barré' },
    { itemNumero: 95, itemTitre: 'Polyradiculonévrite aiguë inflammatoire (syndrome de Guillain-Barré)', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître les critères de gravité justifiant une surveillance en réanimation' },
  ],
  // ITEM 96 — Myasthénie
  96: [
    { itemNumero: 96, itemTitre: 'Myasthénie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une myasthénie (fatigabilité, atteinte oculaire)' },
    { itemNumero: 96, itemTitre: 'Myasthénie', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître une crise myasthénique' },
    { itemNumero: 96, itemTitre: 'Myasthénie', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les médicaments contre-indiqués dans la myasthénie' },
  ],
  // ITEM 98 — Céphalée aiguë et chronique
  98: [
    { itemNumero: 98, itemTitre: 'Céphalée aiguë et chronique chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les céphalées nécessitant une imagerie en urgence' },
    { itemNumero: 98, itemTitre: 'Céphalée aiguë et chronique chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer céphalée primaire et secondaire' },
    { itemNumero: 98, itemTitre: 'Céphalée aiguë et chronique chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Prendre en charge une céphalée par abus médicamenteux' },
  ],
  // ITEM 99 — Paralysie faciale
  99: [
    { itemNumero: 99, itemTitre: 'Paralysie faciale', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer paralysie faciale centrale et périphérique' },
    { itemNumero: 99, itemTitre: 'Paralysie faciale', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une paralysie faciale a frigore (Bell)' },
    { itemNumero: 99, itemTitre: 'Paralysie faciale', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des paralysies faciales périphériques' },
  ],
  // ITEM 100 — Diplopie
  100: [
    { itemNumero: 100, itemTitre: 'Diplopie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Analyser une diplopie et identifier le muscle ou nerf atteint' },
    { itemNumero: 100, itemTitre: 'Diplopie', rang: 'A', rubrique: 'Urgence', intitule: 'Éliminer les causes urgentes de diplopie (anévrisme, HTIC)' },
    { itemNumero: 100, itemTitre: 'Diplopie', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies de paralysie oculomotrice' },
  ],
  // ITEM 101 — Vertige
  101: [
    { itemNumero: 101, itemTitre: 'Vertige', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer vertige central et périphérique' },
    { itemNumero: 101, itemTitre: 'Vertige', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un VPPB et connaître les manœuvres diagnostiques' },
    { itemNumero: 101, itemTitre: 'Vertige', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies de vertige (névrite, Ménière)' },
  ],
  // ITEM 103 — Épilepsie de l'enfant et de l'adulte
  103: [
    { itemNumero: 103, itemTitre: 'Épilepsie de l\'enfant et de l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une crise d\'épilepsie et distinguer les types de crises' },
    { itemNumero: 103, itemTitre: 'Épilepsie de l\'enfant et de l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Prendre en charge un état de mal épileptique' },
    { itemNumero: 103, itemTitre: 'Épilepsie de l\'enfant et de l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement antiépileptique' },
  ],
  // ITEM 104 — Sclérose en plaques
  104: [
    { itemNumero: 104, itemTitre: 'Sclérose en plaques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une SEP (critères de McDonald, IRM)' },
    { itemNumero: 104, itemTitre: 'Sclérose en plaques', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement de fond et des poussées' },
  ],
  // ITEM 106 — Maladie de Parkinson
  106: [
    { itemNumero: 106, itemTitre: 'Maladie de Parkinson', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une maladie de Parkinson (triade : tremblement, rigidité, akinésie)' },
    { itemNumero: 106, itemTitre: 'Maladie de Parkinson', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement dopaminergique' },
    { itemNumero: 106, itemTitre: 'Maladie de Parkinson', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications motrices et non motrices' },
  ],
  // ITEM 108 — Troubles de la sensibilité
  108: [
    { itemNumero: 108, itemTitre: 'Troubles de la sensibilité', rang: 'A', rubrique: 'Diagnostic', intitule: 'Analyser un trouble sensitif et le rattacher à un niveau lésionnel' },
    { itemNumero: 108, itemTitre: 'Troubles de la sensibilité', rang: 'B', rubrique: 'Étiologie', intitule: 'Orienter le diagnostic étiologique selon le type de trouble sensitif' },
  ],
  // ITEM 109 — Dermatoses faciales
  109: [
    { itemNumero: 109, itemTitre: 'Dermatoses faciales : acné, rosacée, dermatite séborrhéique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une acné, une rosacée et une dermatite séborrhéique' },
    { itemNumero: 109, itemTitre: 'Dermatoses faciales : acné, rosacée, dermatite séborrhéique', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement de l\'acné selon sa sévérité' },
    { itemNumero: 109, itemTitre: 'Dermatoses faciales : acné, rosacée, dermatite séborrhéique', rang: 'B', rubrique: 'Surveillance', intitule: 'Surveiller un traitement par isotrétinoïne' },
  ],
  // ITEM 110 — Dermatose bulleuse
  110: [
    { itemNumero: 110, itemTitre: 'Dermatose bulleuse touchant la peau et/ou les muqueuses', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître une dermatose bulleuse et orienter le diagnostic' },
    { itemNumero: 110, itemTitre: 'Dermatose bulleuse touchant la peau et/ou les muqueuses', rang: 'B', rubrique: 'Étiologie', intitule: 'Distinguer pemphigoïde bulleuse et pemphigus' },
  ],
  // ITEM 111 — Hémangiomes et malformations vasculaires cutanées
  111: [
    { itemNumero: 111, itemTitre: 'Hémangiomes et malformations vasculaires cutanées', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître un hémangiome infantile et connaître son évolution naturelle' },
    { itemNumero: 111, itemTitre: 'Hémangiomes et malformations vasculaires cutanées', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de traitement (propranolol)' },
  ],
  // ITEM 113 — Prurit
  113: [
    { itemNumero: 113, itemTitre: 'Prurit', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant un prurit diffus' },
    { itemNumero: 113, itemTitre: 'Prurit', rang: 'A', rubrique: 'Diagnostic', intitule: 'Prescrire le bilan de première intention d\'un prurit sine materia' },
    { itemNumero: 113, itemTitre: 'Prurit', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les causes systémiques de prurit (cholestase, insuffisance rénale, lymphome)' },
  ],
  // ITEM 121 — Trouble de la marche et de l'équilibre chez le sujet âgé
  121: [
    { itemNumero: 121, itemTitre: 'Troubles de la marche et de l\'équilibre; chutes chez le sujet âgé', rang: 'A', rubrique: 'Diagnostic', intitule: 'Identifier les facteurs de risque de chute chez le sujet âgé' },
    { itemNumero: 121, itemTitre: 'Troubles de la marche et de l\'équilibre; chutes chez le sujet âgé', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître les mesures de prévention des chutes' },
    { itemNumero: 121, itemTitre: 'Troubles de la marche et de l\'équilibre; chutes chez le sujet âgé', rang: 'B', rubrique: 'Prise en charge', intitule: 'Organiser la prise en charge après une chute (bilan, rééducation)' },
  ],
  // ITEM 128 — Ostéopathies fragilisantes
  128: [
    { itemNumero: 128, itemTitre: 'Ostéopathies fragilisantes', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une ostéoporose et évaluer le risque fracturaire (FRAX)' },
    { itemNumero: 128, itemTitre: 'Ostéopathies fragilisantes', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications de la densitométrie et du traitement' },
    { itemNumero: 128, itemTitre: 'Ostéopathies fragilisantes', rang: 'B', rubrique: 'Étiologie', intitule: 'Rechercher une ostéoporose secondaire' },
  ],
  // ITEM 129 — Arthrose
  129: [
    { itemNumero: 129, itemTitre: 'Arthrose', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une arthrose des membres et du rachis' },
    { itemNumero: 129, itemTitre: 'Arthrose', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement (pharmacologique et non pharmacologique)' },
    { itemNumero: 129, itemTitre: 'Arthrose', rang: 'B', rubrique: 'Diagnostic', intitule: 'Interpréter les signes radiologiques de l\'arthrose' },
  ],
  // ITEM 130 — Polyarthrite rhumatoïde
  130: [
    { itemNumero: 130, itemTitre: 'La polyarthrite rhumatoïde', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une polyarthrite rhumatoïde (critères ACR/EULAR)' },
    { itemNumero: 130, itemTitre: 'La polyarthrite rhumatoïde', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement (méthotrexate, biothérapies)' },
    { itemNumero: 130, itemTitre: 'La polyarthrite rhumatoïde', rang: 'B', rubrique: 'Surveillance', intitule: 'Surveiller l\'activité de la maladie et les effets indésirables des traitements' },
  ],
  // ITEM 136 — Pathologie hépatique : hépatites virales
  136: [
    { itemNumero: 136, itemTitre: 'Hépatites virales', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter la sérologie des hépatites B et C' },
    { itemNumero: 136, itemTitre: 'Hépatites virales', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications du traitement de l\'hépatite C' },
    { itemNumero: 136, itemTitre: 'Hépatites virales', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître la prévention de l\'hépatite B (vaccination)' },
  ],
  // ITEM 137 — Cirrhose et complications
  137: [
    { itemNumero: 137, itemTitre: 'Cirrhose et complications', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une cirrhose et en évaluer la sévérité (Child-Pugh)' },
    { itemNumero: 137, itemTitre: 'Cirrhose et complications', rang: 'A', rubrique: 'Urgence', intitule: 'Prendre en charge les complications (ascite, hémorragie digestive, encéphalopathie)' },
    { itemNumero: 137, itemTitre: 'Cirrhose et complications', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître le dépistage du carcinome hépatocellulaire' },
  ],
  // ITEM 142 — Surveillance des maladies infectieuses transmissibles
  142: [
    { itemNumero: 142, itemTitre: 'Surveillance des maladies infectieuses transmissibles', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître les principes de la surveillance épidémiologique et des MDO' },
    { itemNumero: 142, itemTitre: 'Surveillance des maladies infectieuses transmissibles', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître les mesures de prévention en cas de maladie transmissible' },
  ],
  // ITEM 143 — Vaccinations
  143: [
    { itemNumero: 143, itemTitre: 'Vaccinations', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître le calendrier vaccinal et les vaccins obligatoires/recommandés' },
    { itemNumero: 143, itemTitre: 'Vaccinations', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les contre-indications vaccinales' },
    { itemNumero: 143, itemTitre: 'Vaccinations', rang: 'B', rubrique: 'Prévention', intitule: 'Rattraper un retard vaccinal et vacciner les populations spécifiques' },
  ],
  // ITEM 145 — Infections naso-sinusiennes et otites
  145: [
    { itemNumero: 145, itemTitre: 'Infections naso-sinusiennes de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une rhinosinusite aiguë et chronique' },
    { itemNumero: 145, itemTitre: 'Infections naso-sinusiennes de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications de l\'antibiothérapie' },
    { itemNumero: 145, itemTitre: 'Infections naso-sinusiennes de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Complications', intitule: 'Reconnaître les complications des sinusites (orbitaires, méningées)' },
  ],
  // ITEM 147 — Otites infectieuses
  147: [
    { itemNumero: 147, itemTitre: 'Otites infectieuses de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une otite moyenne aiguë et une otite externe' },
    { itemNumero: 147, itemTitre: 'Otites infectieuses de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître l\'antibiothérapie de l\'OMA de l\'enfant' },
    { itemNumero: 147, itemTitre: 'Otites infectieuses de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications des otites (mastoïdite, labyrinthite)' },
  ],
  // ITEM 149 — Endocardite infectieuse
  149: [
    { itemNumero: 149, itemTitre: 'Endocardite infectieuse', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une endocardite infectieuse (critères de Duke)' },
    { itemNumero: 149, itemTitre: 'Endocardite infectieuse', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de l\'antibiothérapie des endocardites' },
    { itemNumero: 149, itemTitre: 'Endocardite infectieuse', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître les indications de l\'antibioprophylaxie de l\'endocardite' },
  ],
  // ITEM 152 — Infections cutanéo-muqueuses et des phanères
  152: [
    { itemNumero: 152, itemTitre: 'Infections cutanéo-muqueuses et des phanères, bactériennes et mycosiques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer les infections cutanées bactériennes (érysipèle, impétigo, furoncle)' },
    { itemNumero: 152, itemTitre: 'Infections cutanéo-muqueuses et des phanères, bactériennes et mycosiques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer les mycoses cutanéo-muqueuses' },
    { itemNumero: 152, itemTitre: 'Infections cutanéo-muqueuses et des phanères, bactériennes et mycosiques', rang: 'B', rubrique: 'Prise en charge', intitule: 'Prescrire le traitement adapté' },
  ],
  // ITEM 154 — Septicémie / bactériémie / fongémie
  154: [
    { itemNumero: 154, itemTitre: 'Septicémie / bactériémie / fongémie de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un sepsis et un choc septique (qSOFA, SOFA)' },
    { itemNumero: 154, itemTitre: 'Septicémie / bactériémie / fongémie de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge du sepsis (antibiothérapie précoce, remplissage)' },
    { itemNumero: 154, itemTitre: 'Septicémie / bactériémie / fongémie de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les portes d\'entrée et les germes habituels' },
  ],
  // ITEM 155 — Tuberculose
  155: [
    { itemNumero: 155, itemTitre: 'Tuberculose de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une tuberculose pulmonaire et extra-pulmonaire' },
    { itemNumero: 155, itemTitre: 'Tuberculose de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement antituberculeux standard' },
    { itemNumero: 155, itemTitre: 'Tuberculose de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître les mesures d\'isolement et l\'enquête autour d\'un cas' },
  ],
  // ITEM 158 — Infections génitales
  158: [
    { itemNumero: 158, itemTitre: 'Infections génitales de la femme. Leucorrhées', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une infection génitale basse et haute' },
    { itemNumero: 158, itemTitre: 'Infections génitales de la femme. Leucorrhées', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître le traitement des infections génitales' },
  ],
  // ITEM 161 — Oreillons
  161: [
    { itemNumero: 161, itemTitre: 'Oreillons', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer les oreillons et leurs complications' },
    { itemNumero: 161, itemTitre: 'Oreillons', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître la vaccination ROR' },
  ],
  // ITEM 163 — Hépatites virales
  163: [
    { itemNumero: 163, itemTitre: 'Hépatites virales', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter les marqueurs sérologiques des hépatites A, B et C' },
    { itemNumero: 163, itemTitre: 'Hépatites virales', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications du traitement antiviral' },
  ],
  // ITEM 168 — Parasitoses digestives
  168: [
    { itemNumero: 168, itemTitre: 'Parasitoses digestives : giardiose, amoebose, téniasis, ascaridiose, oxyurose', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer les principales parasitoses digestives' },
    { itemNumero: 168, itemTitre: 'Parasitoses digestives : giardiose, amoebose, téniasis, ascaridiose, oxyurose', rang: 'B', rubrique: 'Prise en charge', intitule: 'Prescrire le traitement antiparasitaire adapté' },
  ],
  // ITEM 171 — Pathologie des glandes salivaires
  171: [
    { itemNumero: 171, itemTitre: 'Pathologie des glandes salivaires', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une pathologie salivaire (lithiase, tumeur)' },
    { itemNumero: 171, itemTitre: 'Pathologie des glandes salivaires', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de prise en charge' },
  ],
  // ITEM 179 — Prescription d'un régime diététique
  179: [
    { itemNumero: 179, itemTitre: 'Prescription d\'un régime diététique', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de prescription diététique dans les pathologies courantes' },
    { itemNumero: 179, itemTitre: 'Prescription d\'un régime diététique', rang: 'B', rubrique: 'Prise en charge', intitule: 'Adapter un régime diététique au contexte clinique (diabète, IRC, insuffisance cardiaque)' },
  ],
  // ITEM 180 — Risques sanitaires liés à l'eau et à l'alimentation
  180: [
    { itemNumero: 180, itemTitre: 'Risques sanitaires liés à l\'eau et à l\'alimentation. Toxi-infections alimentaires', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître une toxi-infection alimentaire collective (TIAC)' },
    { itemNumero: 180, itemTitre: 'Risques sanitaires liés à l\'eau et à l\'alimentation. Toxi-infections alimentaires', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître la déclaration obligatoire et les mesures de prévention' },
  ],
  // ITEM 182 — Allergies et hypersensibilités
  182: [
    { itemNumero: 182, itemTitre: 'Hypersensibilités et allergies chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les manifestations allergiques (urticaire, anaphylaxie, rhinite)' },
    { itemNumero: 182, itemTitre: 'Hypersensibilités et allergies chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter un choc anaphylactique' },
    { itemNumero: 182, itemTitre: 'Hypersensibilités et allergies chez l\'enfant et l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du bilan allergologique' },
  ],
  // ITEM 185 — Déficit immunitaire
  185: [
    { itemNumero: 185, itemTitre: 'Déficit immunitaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évoquer un déficit immunitaire devant des infections récidivantes' },
    { itemNumero: 185, itemTitre: 'Déficit immunitaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître le bilan de première intention d\'un déficit immunitaire' },
    { itemNumero: 185, itemTitre: 'Déficit immunitaire', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales causes de déficit immunitaire acquis' },
  ],
  // ITEM 191 — Fièvre chez un patient immunodéprimé
  191: [
    { itemNumero: 191, itemTitre: 'Fièvre chez un patient immunodéprimé', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et prendre en charge une aplasie fébrile' },
    { itemNumero: 191, itemTitre: 'Fièvre chez un patient immunodéprimé', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les infections opportunistes selon le type de déficit immunitaire' },
  ],
  // ITEM 192 — Pathologies auto-immunes
  192: [
    { itemNumero: 192, itemTitre: 'Pathologies auto-immunes : aspects épidémiologiques, diagnostiques et principes de traitement', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principaux auto-anticorps et leurs pathologies associées' },
    { itemNumero: 192, itemTitre: 'Pathologies auto-immunes : aspects épidémiologiques, diagnostiques et principes de traitement', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement immunosuppresseur' },
  ],
  // ITEM 197 — Transplantation d'organes
  197: [
    { itemNumero: 197, itemTitre: 'Transplantation d\'organes', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les principes de la transplantation et du traitement immunosuppresseur' },
    { itemNumero: 197, itemTitre: 'Transplantation d\'organes', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications des traitements immunosuppresseurs' },
  ],
  // ITEM 200 — Toux chez l'adulte et l'enfant
  200: [
    { itemNumero: 200, itemTitre: 'Toux chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant une toux aiguë et chronique' },
    { itemNumero: 200, itemTitre: 'Toux chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la démarche diagnostique et thérapeutique d\'une toux chronique' },
  ],
  // ITEM 204 — Insuffisance respiratoire chronique
  204: [
    { itemNumero: 204, itemTitre: 'Insuffisance respiratoire chronique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une IRC et en évaluer la sévérité' },
    { itemNumero: 204, itemTitre: 'Insuffisance respiratoire chronique', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de l\'oxygénothérapie de longue durée et de la VNI' },
  ],
  // ITEM 209 — Anémie
  209: [
    { itemNumero: 209, itemTitre: 'Anémie chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une anémie et l\'orienter selon le VGM et les réticulocytes' },
    { itemNumero: 209, itemTitre: 'Anémie chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies des anémies microcytaires et macrocytaires' },
    { itemNumero: 209, itemTitre: 'Anémie chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Urgence', intitule: 'Reconnaître les signes de gravité d\'une anémie aiguë' },
  ],
  // ITEM 211 — Purpuras
  211: [
    { itemNumero: 211, itemTitre: 'Purpuras chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un purpura fulminans et initier le traitement en urgence' },
    { itemNumero: 211, itemTitre: 'Purpuras chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer purpura thrombopénique et purpura vasculaire' },
    { itemNumero: 211, itemTitre: 'Purpuras chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des purpuras thrombopéniques' },
  ],
  // ITEM 212 — Hémogramme : indications et interprétation
  212: [
    { itemNumero: 212, itemTitre: 'Hémogramme chez l\'adulte et l\'enfant : indications et interprétation', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter les anomalies de l\'hémogramme' },
    { itemNumero: 212, itemTitre: 'Hémogramme chez l\'adulte et l\'enfant : indications et interprétation', rang: 'B', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant une anomalie de l\'hémogramme' },
  ],
  // ITEM 213 — Syndrome mononucléosique
  213: [
    { itemNumero: 213, itemTitre: 'Syndrome mononucléosique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître un syndrome mononucléosique et ses étiologies' },
    { itemNumero: 213, itemTitre: 'Syndrome mononucléosique', rang: 'B', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une mononucléose infectieuse (MNI-test, sérologie EBV)' },
  ],
  // ITEM 216 — Adénopathie superficielle
  216: [
    { itemNumero: 216, itemTitre: 'Adénopathie superficielle de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant une adénopathie superficielle' },
    { itemNumero: 216, itemTitre: 'Adénopathie superficielle de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les indications de la biopsie ganglionnaire' },
    { itemNumero: 216, itemTitre: 'Adénopathie superficielle de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies (infectieuses, hématologiques, métastatiques)' },
  ],
  // ITEM 222 — Hypertension artérielle pulmonaire
  222: [
    { itemNumero: 222, itemTitre: 'Hypertension artérielle pulmonaire de l\'enfant et de l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évoquer une HTAP devant une dyspnée d\'effort inexpliquée' },
    { itemNumero: 222, itemTitre: 'Hypertension artérielle pulmonaire de l\'enfant et de l\'adulte', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les examens de confirmation (échographie, cathétérisme)' },
  ],
  // ITEM 224 — Thrombose veineuse profonde et embolie pulmonaire
  224: [
    { itemNumero: 224, itemTitre: 'Thrombose veineuse profonde et embolie pulmonaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une TVP et une EP (scores de probabilité, D-dimères)' },
    { itemNumero: 224, itemTitre: 'Thrombose veineuse profonde et embolie pulmonaire', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître les signes de gravité d\'une EP (choc, cœur pulmonaire aigu)' },
    { itemNumero: 224, itemTitre: 'Thrombose veineuse profonde et embolie pulmonaire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de la thrombolyse dans l\'EP massive' },
  ],
  // ITEM 225 — Insuffisance veineuse chronique. Varices
  225: [
    { itemNumero: 225, itemTitre: 'Insuffisance veineuse chronique. Varices', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une insuffisance veineuse chronique et ses stades (CEAP)' },
    { itemNumero: 225, itemTitre: 'Insuffisance veineuse chronique. Varices', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la prise en charge (contention, sclérothérapie)' },
  ],
  // ITEM 231 — Valvulopathies
  231: [
    { itemNumero: 231, itemTitre: 'Valvulopathies', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer les principales valvulopathies (RA, IM, IA, RM)' },
    { itemNumero: 231, itemTitre: 'Valvulopathies', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications chirurgicales et la surveillance' },
  ],
  // ITEM 232 — Insuffisance cardiaque de l'adulte
  232: [
    { itemNumero: 232, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une insuffisance cardiaque et en déterminer la sévérité (NYHA)' },
    { itemNumero: 232, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement médical optimal (IEC, bêtabloquant, diurétiques)' },
    { itemNumero: 232, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'B', rubrique: 'Urgence', intitule: 'Reconnaître et traiter un OAP cardiogénique' },
  ],
  // ITEM 239 — Goitre, nodule thyroïdien et cancer thyroïdien
  239: [
    { itemNumero: 239, itemTitre: 'Goitre, nodules thyroïdiens et cancers thyroïdiens', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant un nodule thyroïdien (EU-TIRADS)' },
    { itemNumero: 239, itemTitre: 'Goitre, nodules thyroïdiens et cancers thyroïdiens', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications de la cytoponction thyroïdienne' },
    { itemNumero: 239, itemTitre: 'Goitre, nodules thyroïdiens et cancers thyroïdiens', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les types histologiques des cancers thyroïdiens' },
  ],
  // ITEM 240 — Hypoglycémie
  240: [
    { itemNumero: 240, itemTitre: 'Hypoglycémie chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une hypoglycémie en urgence' },
    { itemNumero: 240, itemTitre: 'Hypoglycémie chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître la triade de Whipple et les étiologies principales' },
    { itemNumero: 240, itemTitre: 'Hypoglycémie chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Étiologie', intitule: 'Orienter le diagnostic étiologique d\'une hypoglycémie non diabétique' },
  ],
  // ITEM 246 — Prévention primaire par la nutrition
  246: [
    { itemNumero: 246, itemTitre: 'Prévention primaire par la nutrition chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître les recommandations nutritionnelles (PNNS)' },
    { itemNumero: 246, itemTitre: 'Prévention primaire par la nutrition chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Prévention', intitule: 'Appliquer les recommandations nutritionnelles selon le contexte' },
  ],
  // ITEM 247 — Obésité de l'adulte et de l'enfant
  247: [
    { itemNumero: 247, itemTitre: 'Modifications thérapeutiques du mode de vie (alimentation et activité physique) chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évaluer le surpoids et l\'obésité (IMC, tour de taille)' },
    { itemNumero: 247, itemTitre: 'Modifications thérapeutiques du mode de vie (alimentation et activité physique) chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Proposer des modifications du mode de vie adaptées' },
    { itemNumero: 247, itemTitre: 'Modifications thérapeutiques du mode de vie (alimentation et activité physique) chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de la chirurgie bariatrique' },
  ],
  // ITEM 249 — Amaigrissement
  249: [
    { itemNumero: 249, itemTitre: 'Amaigrissement à tous les âges', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant un amaigrissement involontaire' },
    { itemNumero: 249, itemTitre: 'Amaigrissement à tous les âges', rang: 'B', rubrique: 'Diagnostic', intitule: 'Prescrire le bilan de première intention devant un amaigrissement' },
  ],
  // ITEM 251 — Insuffisance rénale aiguë – Anurie
  251: [
    { itemNumero: 251, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une IRA et rechercher les signes de gravité' },
    { itemNumero: 251, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'A', rubrique: 'Étiologie', intitule: 'Distinguer IRA fonctionnelle, obstructive et organique' },
    { itemNumero: 251, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de dialyse en urgence' },
  ],
  // ITEM 258 — Élévation de la créatininémie
  258: [
    { itemNumero: 258, itemTitre: 'Élévation de la créatininémie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter une élévation de la créatininémie et estimer le DFG' },
    { itemNumero: 258, itemTitre: 'Élévation de la créatininémie', rang: 'B', rubrique: 'Diagnostic', intitule: 'Distinguer IRA et IRC devant une élévation de la créatininémie' },
  ],
  // ITEM 259 — Protéinurie et syndrome néphrotique
  259: [
    { itemNumero: 259, itemTitre: 'Protéinurie et syndrome néphrotique de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un syndrome néphrotique et un syndrome néphritique' },
    { itemNumero: 259, itemTitre: 'Protéinurie et syndrome néphrotique de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales causes de syndrome néphrotique' },
  ],
  // ITEM 261 — Néphropathie glomérulaire
  261: [
    { itemNumero: 261, itemTitre: 'Néphropathie glomérulaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les syndromes glomérulaires (néphrotique, néphritique)' },
    { itemNumero: 261, itemTitre: 'Néphropathie glomérulaire', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les indications de la ponction biopsie rénale' },
  ],
  // ITEM 264 — Lithiase urinaire
  264: [
    { itemNumero: 264, itemTitre: 'Lithiase urinaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une colique néphrétique et connaître les signes de gravité' },
    { itemNumero: 264, itemTitre: 'Lithiase urinaire', rang: 'A', rubrique: 'Prise en charge', intitule: 'Traiter une colique néphrétique (AINS, antalgiques)' },
    { itemNumero: 264, itemTitre: 'Lithiase urinaire', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître les mesures préventives de la récidive lithiasique' },
  ],
  // ITEM 266 — Hypercalcémie
  266: [
    { itemNumero: 266, itemTitre: 'Hypercalcémie', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une hypercalcémie sévère' },
    { itemNumero: 266, itemTitre: 'Hypercalcémie', rang: 'A', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies (hyperparathyroïdie, cancers)' },
    { itemNumero: 266, itemTitre: 'Hypercalcémie', rang: 'B', rubrique: 'Diagnostic', intitule: 'Interpréter un bilan phosphocalcique complet' },
  ],
  // ITEM 267 — Douleur abdominale et lombaire aiguë
  267: [
    { itemNumero: 267, itemTitre: 'Douleurs abdominales et lombaires aiguës chez l\'enfant et chez l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic selon la topographie et le caractère de la douleur' },
    { itemNumero: 267, itemTitre: 'Douleurs abdominales et lombaires aiguës chez l\'enfant et chez l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier les situations nécessitant un avis chirurgical urgent' },
    { itemNumero: 267, itemTitre: 'Douleurs abdominales et lombaires aiguës chez l\'enfant et chez l\'adulte', rang: 'B', rubrique: 'Diagnostic', intitule: 'Prescrire le bilan d\'imagerie adapté' },
  ],
  // ITEM 268 — Reflux gastro-œsophagien
  268: [
    { itemNumero: 268, itemTitre: 'Reflux gastro-œsophagien chez le nourrisson, chez l\'enfant et chez l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un RGO typique et atypique' },
    { itemNumero: 268, itemTitre: 'Reflux gastro-œsophagien chez le nourrisson, chez l\'enfant et chez l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Prescrire un traitement par IPP et connaître les règles hygiéno-diététiques' },
    { itemNumero: 268, itemTitre: 'Reflux gastro-œsophagien chez le nourrisson, chez l\'enfant et chez l\'adulte', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications du RGO (œsophagite, sténose, Barrett)' },
  ],
  // ITEM 270 — Dysphagie
  270: [
    { itemNumero: 270, itemTitre: 'Dysphagie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant une dysphagie (organique vs fonctionnelle)' },
    { itemNumero: 270, itemTitre: 'Dysphagie', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies (cancer, sténose, achalasie)' },
  ],
  // ITEM 275 — Ictère
  275: [
    { itemNumero: 275, itemTitre: 'Ictère', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant un ictère' },
    { itemNumero: 275, itemTitre: 'Ictère', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer ictère à bilirubine libre et conjuguée' },
    { itemNumero: 275, itemTitre: 'Ictère', rang: 'B', rubrique: 'Urgence', intitule: 'Reconnaître une angiocholite et prendre en charge en urgence' },
  ],
  // ITEM 276 — Hépatomégalie et masse abdominale
  276: [
    { itemNumero: 276, itemTitre: 'Hépatomégalie et masse abdominale', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant une hépatomégalie' },
    { itemNumero: 276, itemTitre: 'Hépatomégalie et masse abdominale', rang: 'B', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant une masse abdominale' },
  ],
  // ITEM 277 — Ascite
  277: [
    { itemNumero: 277, itemTitre: 'Ascite', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une ascite et en déterminer l\'étiologie (gradient d\'albumine)' },
    { itemNumero: 277, itemTitre: 'Ascite', rang: 'A', rubrique: 'Urgence', intitule: 'Diagnostiquer et traiter une infection du liquide d\'ascite' },
    { itemNumero: 277, itemTitre: 'Ascite', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de traitement de l\'ascite réfractaire' },
  ],
  // ITEM 280 — Constipation
  280: [
    { itemNumero: 280, itemTitre: 'Constipation chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une constipation et rechercher les signes d\'alarme' },
    { itemNumero: 280, itemTitre: 'Constipation chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement (RHD, laxatifs)' },
  ],
  // ITEM 284 — Diverticulose colique et diverticulite aiguë
  284: [
    { itemNumero: 284, itemTitre: 'Diverticulose colique et diverticulite aiguë du sigmoïde', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une diverticulite aiguë (clinique et scanner)' },
    { itemNumero: 284, itemTitre: 'Diverticulose colique et diverticulite aiguë du sigmoïde', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement de la diverticulite non compliquée' },
    { itemNumero: 284, itemTitre: 'Diverticulose colique et diverticulite aiguë du sigmoïde', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications (abcès, péritonite, fistule)' },
  ],
  // ITEM 290 — Cancer colorectal
  290: [
    { itemNumero: 290, itemTitre: 'Cancer colorectal', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les facteurs de risque et le dépistage du cancer colorectal' },
    { itemNumero: 290, itemTitre: 'Cancer colorectal', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les modes de révélation et le bilan d\'extension' },
    { itemNumero: 290, itemTitre: 'Cancer colorectal', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement (chirurgie, chimiothérapie)' },
  ],
  // ITEM 297 — Tumeurs du col utérin, tumeur du corps utérin
  297: [
    { itemNumero: 297, itemTitre: 'Tumeurs du col utérin, tumeur du corps utérin', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître le dépistage du cancer du col utérin (frottis, HPV)' },
    { itemNumero: 297, itemTitre: 'Tumeurs du col utérin, tumeur du corps utérin', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les modalités diagnostiques et le bilan d\'extension' },
  ],
  // ITEM 298 — Tumeurs de l'ovaire
  298: [
    { itemNumero: 298, itemTitre: 'Tumeurs de l\'ovaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évoquer une tumeur ovarienne et connaître le bilan initial' },
    { itemNumero: 298, itemTitre: 'Tumeurs de l\'ovaire', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les critères de suspicion de malignité' },
  ],
  // ITEM 309 — Tumeurs de la prostate
  309: [
    { itemNumero: 309, itemTitre: 'Tumeurs de la prostate', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître le dépistage, les modes de révélation et le bilan diagnostique' },
    { itemNumero: 309, itemTitre: 'Tumeurs de la prostate', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement selon le stade' },
  ],
  // ITEM 310 — Tumeurs du rein
  310: [
    { itemNumero: 310, itemTitre: 'Tumeurs du rein', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les modes de découverte des tumeurs du rein (fortuit, hématurie)' },
    { itemNumero: 310, itemTitre: 'Tumeurs du rein', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement chirurgical' },
  ],
  // ITEM 319 — Lymphomes malins
  319: [
    { itemNumero: 319, itemTitre: 'Lymphomes malins', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évoquer un lymphome devant une adénopathie et prescrire le bilan initial' },
    { itemNumero: 319, itemTitre: 'Lymphomes malins', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la classification et les principes de traitement' },
  ],
  // ITEM 321 — Thérapeutiques non médicamenteuses et dispositifs médicaux
  321: [
    { itemNumero: 321, itemTitre: 'Éducation thérapeutique, observance et automédication', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de l\'éducation thérapeutique du patient' },
    { itemNumero: 321, itemTitre: 'Éducation thérapeutique, observance et automédication', rang: 'B', rubrique: 'Prise en charge', intitule: 'Évaluer et améliorer l\'observance thérapeutique' },
  ],
  // ITEM 325 — Transfusion sanguine et produits dérivés du sang
  325: [
    { itemNumero: 325, itemTitre: 'Transfusion sanguine et produits dérivés du sang', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications des produits sanguins labiles' },
    { itemNumero: 325, itemTitre: 'Transfusion sanguine et produits dérivés du sang', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître les règles de sécurité transfusionnelle et les accidents' },
    { itemNumero: 325, itemTitre: 'Transfusion sanguine et produits dérivés du sang', rang: 'B', rubrique: 'Surveillance', intitule: 'Surveiller un patient transfusé et déclarer un effet indésirable' },
  ],
  // ITEM 329 — Brûlures
  329: [
    { itemNumero: 329, itemTitre: 'Prise en charge immédiate pré-hospitalière et à l\'arrivée à l\'hôpital d\'un brûlé', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer la gravité d\'une brûlure (surface, profondeur, localisation)' },
    { itemNumero: 329, itemTitre: 'Prise en charge immédiate pré-hospitalière et à l\'arrivée à l\'hôpital d\'un brûlé', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la réanimation du brûlé (Parkland)' },
    { itemNumero: 329, itemTitre: 'Prise en charge immédiate pré-hospitalière et à l\'arrivée à l\'hôpital d\'un brûlé', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les critères d\'hospitalisation en centre de brûlés' },
  ],
  // ITEM 331 — Noyade
  331: [
    { itemNumero: 331, itemTitre: 'Noyade. Prise en charge', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître la prise en charge initiale d\'un noyé (libération des voies aériennes, RCP)' },
    { itemNumero: 331, itemTitre: 'Noyade. Prise en charge', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications pulmonaires et neurologiques de la noyade' },
  ],
  // ITEM 333 — Œdème de Quincke et anaphylaxie
  333: [
    { itemNumero: 333, itemTitre: 'Œdème de Quincke et anaphylaxie', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter un œdème de Quincke et un choc anaphylactique (adrénaline IM)' },
    { itemNumero: 333, itemTitre: 'Œdème de Quincke et anaphylaxie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principaux allergènes en cause' },
    { itemNumero: 333, itemTitre: 'Œdème de Quincke et anaphylaxie', rang: 'B', rubrique: 'Prévention', intitule: 'Prescrire une trousse d\'urgence et éduquer le patient allergique' },
  ],
  // ITEM 335 — Traumatisme de la face et du rachis
  335: [
    { itemNumero: 335, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme crânio-facial', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer et prendre en charge un traumatisme de la face (fractures, plaies)' },
    { itemNumero: 335, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme crânio-facial', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les complications des fractures de la face' },
  ],
  // ITEM 336 — Traumatisme du rachis
  336: [
    { itemNumero: 336, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme du rachis', rang: 'A', rubrique: 'Urgence', intitule: 'Immobiliser un traumatisme du rachis et rechercher un déficit neurologique' },
    { itemNumero: 336, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme du rachis', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les indications de l\'imagerie dans les traumatismes rachidiens' },
  ],
  // ITEM 341 — Convulsions de l'enfant (dont convulsions fébriles)
  341: [
    { itemNumero: 341, itemTitre: 'Convulsions chez le nourrisson et chez l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une convulsion fébrile' },
    { itemNumero: 341, itemTitre: 'Convulsions chez le nourrisson et chez l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer convulsion fébrile simple et complexe' },
    { itemNumero: 341, itemTitre: 'Convulsions chez le nourrisson et chez l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de traitement antiépileptique chez l\'enfant' },
  ],
};
