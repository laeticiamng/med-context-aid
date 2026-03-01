import type { ItemConnaissanceR2C } from './ecos-types';

// ====== RÉFÉRENTIEL ITEMS DE CONNAISSANCE R2C ======
// Mapping des items R2C principaux avec leurs items de connaissance Rang A et Rang B
// Source : Annexe 1 de l'arrêté du 8 avril 2013 modifié (référentiel R2C 2023-2024)
// Couverture : 60+ items les plus tombables aux ECOS

const ITEMS_CONNAISSANCE_DB: Record<number, ItemConnaissanceR2C[]> = {
  // ITEM 1 — La relation médecin-malade
  1: [
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les bases de la communication médecin-malade' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les principes de l\'annonce d\'une maladie grave' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'B', rubrique: 'Prise en charge', intitule: 'Adapter sa communication à la situation clinique et au patient' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les mécanismes de défense du patient et du médecin' },
    { itemNumero: 1, itemTitre: 'La relation médecin-malade', rang: 'B', rubrique: 'Prise en charge', intitule: 'Savoir gérer les situations de conflit dans la relation de soin' },
  ],
  // ITEM 2 — Les valeurs professionnelles du médecin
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
  // ITEM 10 — Violences sexuelles
  10: [
    { itemNumero: 10, itemTitre: 'Violences sexuelles', rang: 'A', rubrique: 'Définition', intitule: 'Connaître la définition médico-légale des violences sexuelles' },
    { itemNumero: 10, itemTitre: 'Violences sexuelles', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge médico-judiciaire d\'une victime' },
    { itemNumero: 10, itemTitre: 'Violences sexuelles', rang: 'B', rubrique: 'Prise en charge', intitule: 'Savoir rédiger un certificat médical initial descriptif' },
  ],
  // ITEM 12 — Responsabilité médicale
  12: [
    { itemNumero: 12, itemTitre: 'Responsabilité médicale pénale, civile, administrative', rang: 'A', rubrique: 'Définition', intitule: 'Connaître les différents types de responsabilité médicale' },
    { itemNumero: 12, itemTitre: 'Responsabilité médicale pénale, civile, administrative', rang: 'B', rubrique: 'Définition', intitule: 'Connaître les procédures d\'indemnisation (CRCI, expertise)' },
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
  // ITEM 47 — Puberté normale et pathologique
  47: [
    { itemNumero: 47, itemTitre: 'Puberté normale et pathologique', rang: 'A', rubrique: 'Définition', intitule: 'Connaître le déroulement normal de la puberté (Tanner)' },
    { itemNumero: 47, itemTitre: 'Puberté normale et pathologique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître une puberté précoce ou retardée' },
    { itemNumero: 47, itemTitre: 'Puberté normale et pathologique', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des pubertés pathologiques' },
  ],
  // ITEM 55 — Ménopause
  55: [
    { itemNumero: 55, itemTitre: 'Ménopause, péri-ménopause', rang: 'A', rubrique: 'Définition', intitule: 'Connaître la définition et le diagnostic de la ménopause' },
    { itemNumero: 55, itemTitre: 'Ménopause, péri-ménopause', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les complications de la ménopause (ostéoporose, cardiovasculaire)' },
    { itemNumero: 55, itemTitre: 'Ménopause, péri-ménopause', rang: 'B', rubrique: 'Prise en charge', intitule: 'Discuter les indications du traitement hormonal substitutif' },
  ],
  // ITEM 64 — Troubles anxieux et troubles de l'adaptation
  64: [
    { itemNumero: 64, itemTitre: 'Troubles anxieux et troubles de l\'adaptation', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les différents troubles anxieux (TAG, phobie, TOC, PTSD)' },
    { itemNumero: 64, itemTitre: 'Troubles anxieux et troubles de l\'adaptation', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement des troubles anxieux' },
    { itemNumero: 64, itemTitre: 'Troubles anxieux et troubles de l\'adaptation', rang: 'B', rubrique: 'Prise en charge', intitule: 'Prescrire un traitement anxiolytique de manière raisonnée' },
  ],
  // ITEM 66 — Troubles dépressifs
  66: [
    { itemNumero: 66, itemTitre: 'Troubles dépressifs', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un épisode dépressif caractérisé (critères DSM-5)' },
    { itemNumero: 66, itemTitre: 'Troubles dépressifs', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer le risque suicidaire' },
    { itemNumero: 66, itemTitre: 'Troubles dépressifs', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes du traitement antidépresseur' },
    { itemNumero: 66, itemTitre: 'Troubles dépressifs', rang: 'B', rubrique: 'Prise en charge', intitule: 'Planifier le suivi et la durée de traitement d\'un épisode dépressif' },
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
  // ITEM 76 — Addiction à l'alcool
  76: [
    { itemNumero: 76, itemTitre: 'Addiction à l\'alcool', rang: 'A', rubrique: 'Diagnostic', intitule: 'Repérer un mésusage de l\'alcool (questionnaires AUDIT, CAGE-DETA)' },
    { itemNumero: 76, itemTitre: 'Addiction à l\'alcool', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter un syndrome de sevrage alcoolique' },
    { itemNumero: 76, itemTitre: 'Addiction à l\'alcool', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les complications somatiques de l\'alcoolisme chronique' },
    { itemNumero: 76, itemTitre: 'Addiction à l\'alcool', rang: 'B', rubrique: 'Prise en charge', intitule: 'Planifier le sevrage et le maintien de l\'abstinence' },
  ],
  // ITEM 87 — Altération de la fonction auditive
  87: [
    { itemNumero: 87, itemTitre: 'Altération de la fonction auditive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique devant une surdité' },
    { itemNumero: 87, itemTitre: 'Altération de la fonction auditive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter un audiogramme simple' },
    { itemNumero: 87, itemTitre: 'Altération de la fonction auditive', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la réhabilitation auditive' },
  ],
  // ITEM 91 — Compression médullaire non traumatique
  91: [
    { itemNumero: 91, itemTitre: 'Compression médullaire non traumatique et syndrome de la queue de cheval', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître les signes de compression médullaire' },
    { itemNumero: 91, itemTitre: 'Compression médullaire non traumatique et syndrome de la queue de cheval', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer syndrome médullaire et syndrome de la queue de cheval' },
    { itemNumero: 91, itemTitre: 'Compression médullaire non traumatique et syndrome de la queue de cheval', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les étiologies et la prise en charge urgente' },
  ],
  // ITEM 97 — Migraine, névralgies du trijumeau et algies de la face
  97: [
    { itemNumero: 97, itemTitre: 'Migraine, névralgie du trijumeau et algies de la face', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une migraine avec et sans aura (critères IHS)' },
    { itemNumero: 97, itemTitre: 'Migraine, névralgie du trijumeau et algies de la face', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement de crise et le traitement de fond de la migraine' },
    { itemNumero: 97, itemTitre: 'Migraine, névralgie du trijumeau et algies de la face', rang: 'B', rubrique: 'Diagnostic', intitule: 'Reconnaître une névralgie du trijumeau et une algie vasculaire de la face' },
  ],
  // ITEM 102 — Douleur thoracique
  102: [
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les étiologies urgentes d\'une douleur thoracique' },
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître la démarche diagnostique devant une douleur thoracique' },
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier un syndrome coronarien aigu' },
    { itemNumero: 102, itemTitre: 'Douleur thoracique aiguë', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge d\'un SCA ST+' },
  ],
  // ITEM 107 — Troubles de la marche et de l'équilibre
  107: [
    { itemNumero: 107, itemTitre: 'Troubles de la marche et de l\'équilibre', rang: 'A', rubrique: 'Diagnostic', intitule: 'Analyser un trouble de la marche selon sa sémiologie' },
    { itemNumero: 107, itemTitre: 'Troubles de la marche et de l\'équilibre', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître un syndrome cérébelleux et un syndrome vestibulaire' },
    { itemNumero: 107, itemTitre: 'Troubles de la marche et de l\'équilibre', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies des troubles de la marche du sujet âgé' },
  ],
  // ITEM 112 — Examen prénuptial
  112: [
    { itemNumero: 112, itemTitre: 'Examen prénuptial et conseil génétique', rang: 'A', rubrique: 'Prévention', intitule: 'Connaître le contenu de la consultation préconceptionnelle' },
    { itemNumero: 112, itemTitre: 'Examen prénuptial et conseil génétique', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les indications du conseil génétique' },
  ],
  // ITEM 131 — Douleur abdominale aiguë
  131: [
    { itemNumero: 131, itemTitre: 'Douleur abdominale aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les étiologies chirurgicales urgentes' },
    { itemNumero: 131, itemTitre: 'Douleur abdominale aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic selon la topographie de la douleur' },
    { itemNumero: 131, itemTitre: 'Douleur abdominale aiguë chez l\'enfant et l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Planifier le bilan de première intention' },
  ],
  // ITEM 132 — Angine et pharyngite
  132: [
    { itemNumero: 132, itemTitre: 'Angine de l\'adulte et de l\'enfant et rhinopharyngite', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une angine et réaliser un TDR' },
    { itemNumero: 132, itemTitre: 'Angine de l\'adulte et de l\'enfant et rhinopharyngite', rang: 'A', rubrique: 'Prise en charge', intitule: 'Prescrire une antibiothérapie adaptée selon le TDR' },
    { itemNumero: 132, itemTitre: 'Angine de l\'adulte et de l\'enfant et rhinopharyngite', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications des angines (phlegmon, RAA)' },
  ],
  // ITEM 144 — Fièvre aiguë chez l'enfant et l'adulte
  144: [
    { itemNumero: 144, itemTitre: 'Fièvre aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les critères de gravité d\'une fièvre' },
    { itemNumero: 144, itemTitre: 'Fièvre aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique d\'une fièvre aiguë' },
    { itemNumero: 144, itemTitre: 'Fièvre aiguë chez l\'enfant et l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un sepsis et un choc septique' },
    { itemNumero: 144, itemTitre: 'Fièvre aiguë chez l\'enfant et l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications d\'une hémoculture' },
  ],
  // ITEM 148 — Méningites et méningo-encéphalites
  148: [
    { itemNumero: 148, itemTitre: 'Méningites, méningo-encéphalites', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un syndrome méningé et initier le traitement en urgence' },
    { itemNumero: 148, itemTitre: 'Méningites, méningo-encéphalites', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter une ponction lombaire (LCR)' },
    { itemNumero: 148, itemTitre: 'Méningites, méningo-encéphalites', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître l\'antibiothérapie probabiliste des méningites bactériennes' },
    { itemNumero: 148, itemTitre: 'Méningites, méningo-encéphalites', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître la prophylaxie de l\'entourage d\'un cas de méningocoque' },
  ],
  // ITEM 151 — Infections broncho-pulmonaires
  151: [
    { itemNumero: 151, itemTitre: 'Infections broncho-pulmonaires communautaires', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une pneumopathie aiguë communautaire' },
    { itemNumero: 151, itemTitre: 'Infections broncho-pulmonaires communautaires', rang: 'A', rubrique: 'Prise en charge', intitule: 'Évaluer la gravité (score CRB-65) et décider du lieu de soins' },
    { itemNumero: 151, itemTitre: 'Infections broncho-pulmonaires communautaires', rang: 'A', rubrique: 'Prise en charge', intitule: 'Prescrire l\'antibiothérapie probabiliste adaptée' },
    { itemNumero: 151, itemTitre: 'Infections broncho-pulmonaires communautaires', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les particularités des pneumopathies atypiques' },
  ],
  // ITEM 153 — Infections ostéo-articulaires
  153: [
    { itemNumero: 153, itemTitre: 'Infections ostéo-articulaires', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître une arthrite septique (mono-arthrite aiguë fébrile)' },
    { itemNumero: 153, itemTitre: 'Infections ostéo-articulaires', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les indications et l\'interprétation de la ponction articulaire' },
    { itemNumero: 153, itemTitre: 'Infections ostéo-articulaires', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître l\'antibiothérapie et les principes chirurgicaux' },
  ],
  // ITEM 157 — Infections urinaires
  157: [
    { itemNumero: 157, itemTitre: 'Infections urinaires de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une infection urinaire simple et compliquée' },
    { itemNumero: 157, itemTitre: 'Infections urinaires de l\'adulte et de l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître l\'antibiothérapie de première intention' },
    { itemNumero: 157, itemTitre: 'Infections urinaires de l\'adulte et de l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications d\'imagerie dans les IU' },
  ],
  // ITEM 160 — Exanthèmes fébriles de l'enfant
  160: [
    { itemNumero: 160, itemTitre: 'Exanthèmes fébriles de l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les exanthèmes viraux classiques (rougeole, rubéole, roséole)' },
    { itemNumero: 160, itemTitre: 'Exanthèmes fébriles de l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier un purpura fulminans' },
    { itemNumero: 160, itemTitre: 'Exanthèmes fébriles de l\'enfant', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les diagnostics différentiels des éruptions fébriles' },
  ],
  // ITEM 162 — Infections sexuellement transmissibles (IST)
  162: [
    { itemNumero: 162, itemTitre: 'Infections sexuellement transmissibles (IST)', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principales IST et leur dépistage' },
    { itemNumero: 162, itemTitre: 'Infections sexuellement transmissibles (IST)', rang: 'A', rubrique: 'Prise en charge', intitule: 'Prescrire le traitement des IST courantes (chlamydia, gonocoque, syphilis)' },
    { itemNumero: 162, itemTitre: 'Infections sexuellement transmissibles (IST)', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître la notification des partenaires et le dépistage associé' },
  ],
  // ITEM 186 — Asthme
  186: [
    { itemNumero: 186, itemTitre: 'Asthme de l\'enfant et de l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer un asthme et évaluer sa sévérité' },
    { itemNumero: 186, itemTitre: 'Asthme de l\'enfant et de l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une crise d\'asthme aiguë grave' },
    { itemNumero: 186, itemTitre: 'Asthme de l\'enfant et de l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les paliers thérapeutiques du traitement de fond' },
    { itemNumero: 186, itemTitre: 'Asthme de l\'enfant et de l\'adulte', rang: 'B', rubrique: 'Éducation', intitule: 'Éduquer le patient asthmatique (plan d\'action, technique d\'inhalation)' },
  ],
  // ITEM 187 — BPCO
  187: [
    { itemNumero: 187, itemTitre: 'Bronchopneumopathie chronique obstructive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une BPCO (spirométrie, VEMS/CVF < 0,7)' },
    { itemNumero: 187, itemTitre: 'Bronchopneumopathie chronique obstructive', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement au long cours (sevrage tabac, bronchodilatateurs)' },
    { itemNumero: 187, itemTitre: 'Bronchopneumopathie chronique obstructive', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une exacerbation aiguë de BPCO' },
    { itemNumero: 187, itemTitre: 'Bronchopneumopathie chronique obstructive', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de l\'oxygénothérapie longue durée' },
  ],
  // ITEM 196 — Maladie thromboembolique veineuse
  196: [
    { itemNumero: 196, itemTitre: 'Maladie thromboembolique veineuse', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une TVP et une EP (scores de probabilité)' },
    { itemNumero: 196, itemTitre: 'Maladie thromboembolique veineuse', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître les signes de gravité d\'une EP' },
    { itemNumero: 196, itemTitre: 'Maladie thromboembolique veineuse', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement anticoagulant curatif et sa durée' },
    { itemNumero: 196, itemTitre: 'Maladie thromboembolique veineuse', rang: 'B', rubrique: 'Prévention', intitule: 'Connaître les indications de la thromboprophylaxie' },
  ],
  // ITEM 199 — Dyspnée
  199: [
    { itemNumero: 199, itemTitre: 'Dyspnée aiguë et chronique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Identifier les signes de gravité d\'une dyspnée' },
    { itemNumero: 199, itemTitre: 'Dyspnée aiguë et chronique', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic étiologique' },
    { itemNumero: 199, itemTitre: 'Dyspnée aiguë et chronique', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge en urgence d\'une dyspnée aiguë' },
  ],
  // ITEM 203 — Opacités et masses intrathoraciques
  203: [
    { itemNumero: 203, itemTitre: 'Opacités et masses intrathoraciques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Identifier une opacité intrathoracique sur une radiographie' },
    { itemNumero: 203, itemTitre: 'Opacités et masses intrathoraciques', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies (cancer bronchique, lymphome)' },
  ],
  // ITEM 210 — Pneumopathie interstitielle diffuse
  210: [
    { itemNumero: 210, itemTitre: 'Pneumopathie interstitielle diffuse', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître les signes cliniques et radiologiques' },
    { itemNumero: 210, itemTitre: 'Pneumopathie interstitielle diffuse', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les principales étiologies' },
  ],
  // ITEM 219 — Facteurs de risque cardiovasculaire et prévention
  219: [
    { itemNumero: 219, itemTitre: 'Facteurs de risque cardiovasculaire et prévention', rang: 'A', rubrique: 'Prévention', intitule: 'Identifier et hiérarchiser les FDRCV modifiables et non modifiables' },
    { itemNumero: 219, itemTitre: 'Facteurs de risque cardiovasculaire et prévention', rang: 'A', rubrique: 'Prise en charge', intitule: 'Évaluer le risque cardiovasculaire global (SCORE)' },
    { itemNumero: 219, itemTitre: 'Facteurs de risque cardiovasculaire et prévention', rang: 'B', rubrique: 'Prise en charge', intitule: 'Proposer une stratégie de prévention primaire et secondaire' },
  ],
  // ITEM 220 — Dyslipidémies
  220: [
    { itemNumero: 220, itemTitre: 'Dyslipidémies', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter un bilan lipidique et poser le diagnostic de dyslipidémie' },
    { itemNumero: 220, itemTitre: 'Dyslipidémies', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les objectifs de LDL-c selon le niveau de risque' },
    { itemNumero: 220, itemTitre: 'Dyslipidémies', rang: 'B', rubrique: 'Prise en charge', intitule: 'Prescrire un traitement hypolipémiant et en surveiller les effets' },
  ],
  // ITEM 221 — HTA de l'adulte
  221: [
    { itemNumero: 221, itemTitre: 'Hypertension artérielle de l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Confirmer le diagnostic d\'HTA (MAPA, automesure)' },
    { itemNumero: 221, itemTitre: 'Hypertension artérielle de l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les objectifs tensionnels et les règles hygiéno-diététiques' },
    { itemNumero: 221, itemTitre: 'Hypertension artérielle de l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les classes thérapeutiques et la stratégie de traitement' },
    { itemNumero: 221, itemTitre: 'Hypertension artérielle de l\'adulte', rang: 'B', rubrique: 'Étiologie', intitule: 'Rechercher une HTA secondaire (signes d\'appel)' },
  ],
  // ITEM 223 — Artériopathie oblitérante de l'aorte et des MI
  223: [
    { itemNumero: 223, itemTitre: 'Artériopathie oblitérante de l\'aorte, des MI et des TSA', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une AOMI (IPS, classification de Leriche et Fontaine)' },
    { itemNumero: 223, itemTitre: 'Artériopathie oblitérante de l\'aorte, des MI et des TSA', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître une ischémie aiguë de membre' },
    { itemNumero: 223, itemTitre: 'Artériopathie oblitérante de l\'aorte, des MI et des TSA', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge thérapeutique de l\'AOMI' },
  ],
  // ITEM 226 — Insuffisance rénale aiguë
  226: [
    { itemNumero: 226, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une IRA et la distinguer d\'une IRC' },
    { itemNumero: 226, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier les signes de gravité (hyperkaliémie, surcharge)' },
    { itemNumero: 226, itemTitre: 'Insuffisance rénale aiguë – Anurie', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications de l\'épuration extra-rénale en urgence' },
  ],
  // ITEM 227 — Insuffisance rénale chronique
  227: [
    { itemNumero: 227, itemTitre: 'Insuffisance rénale chronique chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer et classer une IRC (stades KDIGO)' },
    { itemNumero: 227, itemTitre: 'Insuffisance rénale chronique chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de néphroprotection' },
    { itemNumero: 227, itemTitre: 'Insuffisance rénale chronique chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Complications', intitule: 'Connaître les complications métaboliques et cardiovasculaires de l\'IRC' },
  ],
  // ITEM 230 — Diabète de type 1 et 2
  230: [
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les critères diagnostiques du diabète' },
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les objectifs glycémiques et la stratégie thérapeutique' },
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'A', rubrique: 'Complications', intitule: 'Connaître les complications aiguës et chroniques' },
    { itemNumero: 230, itemTitre: 'Diabète sucré de types 1 et 2', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître l\'éducation thérapeutique du patient diabétique' },
  ],
  // ITEM 233 — Hypothyroïdie
  233: [
    { itemNumero: 233, itemTitre: 'Hypothyroïdie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une hypothyroïdie (TSH, T4L)' },
    { itemNumero: 233, itemTitre: 'Hypothyroïdie', rang: 'A', rubrique: 'Prise en charge', intitule: 'Prescrire un traitement substitutif par L-thyroxine' },
    { itemNumero: 233, itemTitre: 'Hypothyroïdie', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des hypothyroïdies (Hashimoto, iatrogène)' },
  ],
  // ITEM 234 — Hyperthyroïdie
  234: [
    { itemNumero: 234, itemTitre: 'Hyperthyroïdie', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une hyperthyroïdie et ses signes de gravité' },
    { itemNumero: 234, itemTitre: 'Hyperthyroïdie', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une crise aiguë thyrotoxique' },
    { itemNumero: 234, itemTitre: 'Hyperthyroïdie', rang: 'B', rubrique: 'Étiologie', intitule: 'Distinguer maladie de Basedow, nodule toxique et thyroïdite' },
  ],
  // ITEM 237 — Acrosyndromes vasculaires
  237: [
    { itemNumero: 237, itemTitre: 'Acrosyndromes vasculaires', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer un phénomène de Raynaud primaire d\'un secondaire' },
    { itemNumero: 237, itemTitre: 'Acrosyndromes vasculaires', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies des acrosyndromes vasculaires' },
  ],
  // ITEM 245 — Insuffisance surrénale
  245: [
    { itemNumero: 245, itemTitre: 'Insuffisance surrénale chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une insuffisance surrénale aiguë' },
    { itemNumero: 245, itemTitre: 'Insuffisance surrénale chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une insuffisance surrénale chronique' },
    { itemNumero: 245, itemTitre: 'Insuffisance surrénale chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Éducation', intitule: 'Éduquer le patient sur l\'adaptation du traitement (stress, chirurgie)' },
  ],
  // ITEM 248 — Dénutrition chez l'adulte et l'enfant
  248: [
    { itemNumero: 248, itemTitre: 'Dénutrition chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Dépister et diagnostiquer une dénutrition (critères HAS)' },
    { itemNumero: 248, itemTitre: 'Dénutrition chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les stratégies de renutrition (orale, entérale, parentérale)' },
    { itemNumero: 248, itemTitre: 'Dénutrition chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Complications', intitule: 'Connaître le syndrome de renutrition inappropriée' },
  ],
  // ITEM 256 — Troubles de l'équilibre acido-basique
  256: [
    { itemNumero: 256, itemTitre: 'Troubles de l\'équilibre acido-basique et désordres hydroélectrolytiques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Interpréter une gazométrie artérielle et identifier le trouble acido-basique' },
    { itemNumero: 256, itemTitre: 'Troubles de l\'équilibre acido-basique et désordres hydroélectrolytiques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer et traiter une hypo/hyperkaliémie' },
    { itemNumero: 256, itemTitre: 'Troubles de l\'équilibre acido-basique et désordres hydroélectrolytiques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer et traiter une hypo/hypernatrémie' },
    { itemNumero: 256, itemTitre: 'Troubles de l\'équilibre acido-basique et désordres hydroélectrolytiques', rang: 'B', rubrique: 'Diagnostic', intitule: 'Calculer et interpréter le trou anionique' },
  ],
  // ITEM 260 — Hémorragie digestive
  260: [
    { itemNumero: 260, itemTitre: 'Hémorragie digestive', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer la gravité d\'une hémorragie digestive' },
    { itemNumero: 260, itemTitre: 'Hémorragie digestive', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principales étiologies selon la localisation' },
    { itemNumero: 260, itemTitre: 'Hémorragie digestive', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge en urgence' },
  ],
  // ITEM 265 — Troubles de la miction et incontinence urinaire
  265: [
    { itemNumero: 265, itemTitre: 'Troubles de la miction et incontinence urinaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Orienter le diagnostic devant des troubles mictionnels' },
    { itemNumero: 265, itemTitre: 'Troubles de la miction et incontinence urinaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer incontinence d\'effort, par urgenturie et mixte' },
    { itemNumero: 265, itemTitre: 'Troubles de la miction et incontinence urinaire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les traitements de première intention' },
  ],
  // ITEM 271 — Pathologie hémorroïdaire
  271: [
    { itemNumero: 271, itemTitre: 'Pathologie hémorroïdaire', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une pathologie hémorroïdaire et ses complications' },
    { itemNumero: 271, itemTitre: 'Pathologie hémorroïdaire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les traitements médicaux et chirurgicaux' },
  ],
  // ITEM 282 — Diarrhée chronique chez l'adulte et l'enfant
  282: [
    { itemNumero: 282, itemTitre: 'Diarrhée chronique chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître la définition et les mécanismes de la diarrhée chronique' },
    { itemNumero: 282, itemTitre: 'Diarrhée chronique chez l\'adulte et l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principales étiologies de diarrhée chronique (MICI, maladie cœliaque, troubles fonctionnels)' },
    { itemNumero: 282, itemTitre: 'Diarrhée chronique chez l\'adulte et l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Planifier le bilan étiologique d\'une diarrhée chronique' },
  ],
  // ITEM 283 — Diarrhée aiguë et déshydratation chez le nourrisson, l'enfant et l'adulte
  283: [
    { itemNumero: 283, itemTitre: 'Diarrhée aiguë et déshydratation', rang: 'A', rubrique: 'Diagnostic', intitule: 'Reconnaître une diarrhée aiguë et évaluer la déshydratation' },
    { itemNumero: 283, itemTitre: 'Diarrhée aiguë et déshydratation', rang: 'A', rubrique: 'Urgence', intitule: 'Identifier les signes de gravité d\'une diarrhée aiguë (déshydratation sévère, sepsis)' },
    { itemNumero: 283, itemTitre: 'Diarrhée aiguë et déshydratation', rang: 'B', rubrique: 'Prise en charge', intitule: 'Prescrire la réhydratation et connaître les indications d\'une antibiothérapie' },
  ],
  // ITEM 291 — Traitement antithrombotique
  291: [
    { itemNumero: 291, itemTitre: 'Traitement antithrombotique', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principales classes d\'antithrombotiques' },
    { itemNumero: 291, itemTitre: 'Traitement antithrombotique', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les indications du traitement anticoagulant' },
    { itemNumero: 291, itemTitre: 'Traitement antithrombotique', rang: 'B', rubrique: 'Surveillance', intitule: 'Surveiller un traitement anticoagulant et gérer les complications' },
  ],
  // ITEM 294 — Cancer de l'enfant
  294: [
    { itemNumero: 294, itemTitre: 'Cancer de l\'enfant : particularités épidémiologiques, diagnostiques et thérapeutiques', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les cancers les plus fréquents de l\'enfant' },
    { itemNumero: 294, itemTitre: 'Cancer de l\'enfant : particularités épidémiologiques, diagnostiques et thérapeutiques', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la prise en charge oncologique pédiatrique' },
  ],
  // ITEM 312 — Prévention cardiovasculaire
  312: [
    { itemNumero: 312, itemTitre: 'Prévention cardiovasculaire', rang: 'A', rubrique: 'Prévention', intitule: 'Identifier les facteurs de risque cardiovasculaire' },
    { itemNumero: 312, itemTitre: 'Prévention cardiovasculaire', rang: 'A', rubrique: 'Prévention', intitule: 'Évaluer le risque cardiovasculaire global' },
    { itemNumero: 312, itemTitre: 'Prévention cardiovasculaire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Proposer une stratégie de prévention adaptée' },
  ],
  // ITEM 322 — Motifs de consultation les plus fréquents en médecine générale
  322: [
    { itemNumero: 322, itemTitre: 'La décision thérapeutique personnalisée', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la décision médicale partagée' },
    { itemNumero: 322, itemTitre: 'La décision thérapeutique personnalisée', rang: 'B', rubrique: 'Prise en charge', intitule: 'Intégrer les préférences du patient dans la décision thérapeutique' },
  ],
  // ITEM 326 — Prescription et surveillance des antihypertenseurs
  326: [
    { itemNumero: 326, itemTitre: 'Prescription et surveillance des classes de médicaments les plus courantes chez l\'adulte et chez l\'enfant', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les règles de prescription des principales classes médicamenteuses' },
    { itemNumero: 326, itemTitre: 'Prescription et surveillance des classes de médicaments les plus courantes chez l\'adulte et chez l\'enfant', rang: 'A', rubrique: 'Surveillance', intitule: 'Connaître les principaux effets indésirables et interactions' },
    { itemNumero: 326, itemTitre: 'Prescription et surveillance des classes de médicaments les plus courantes chez l\'adulte et chez l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Adapter les prescriptions chez le sujet âgé et l\'insuffisant rénal' },
  ],
  // ITEM 328 — État de choc
  328: [
    { itemNumero: 328, itemTitre: 'État de choc. Principales étiologies', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un état de choc et identifier son type' },
    { itemNumero: 328, itemTitre: 'État de choc. Principales étiologies', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître la prise en charge immédiate d\'un état de choc' },
    { itemNumero: 328, itemTitre: 'État de choc. Principales étiologies', rang: 'B', rubrique: 'Diagnostic', intitule: 'Distinguer les différents types de choc par le mécanisme physiopathologique' },
  ],
  // ITEM 330 — Orientation diagnostique et CAT devant un traumatisme crânien
  330: [
    { itemNumero: 330, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme crânien', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer la gravité d\'un TC (Glasgow, signes de focalisation)' },
    { itemNumero: 330, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme crânien', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les indications du scanner cérébral (critères de la SFMU)' },
    { itemNumero: 330, itemTitre: 'Orientation diagnostique et CAT devant un traumatisme crânien', rang: 'B', rubrique: 'Surveillance', intitule: 'Connaître la surveillance d\'un TC léger à domicile' },
  ],
  // ITEM 332 — Arrêt cardio-respiratoire
  332: [
    { itemNumero: 332, itemTitre: 'Arrêt cardio-respiratoire', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître un ACR et débuter une réanimation cardio-pulmonaire' },
    { itemNumero: 332, itemTitre: 'Arrêt cardio-respiratoire', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître l\'algorithme de prise en charge de l\'ACR' },
    { itemNumero: 332, itemTitre: 'Arrêt cardio-respiratoire', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les causes réversibles d\'ACR (4H-4T)' },
  ],
  // ITEM 334 — Prise en charge d'une intoxication aiguë
  334: [
    { itemNumero: 334, itemTitre: 'Prise en charge immédiate pré-hospitalière et à l\'arrivée à l\'hôpital d\'une intoxication', rang: 'A', rubrique: 'Urgence', intitule: 'Évaluer la gravité d\'une intoxication aiguë' },
    { itemNumero: 334, itemTitre: 'Prise en charge immédiate pré-hospitalière et à l\'arrivée à l\'hôpital d\'une intoxication', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les toxidromes principaux (opiacés, BZD, anticholinergique)' },
    { itemNumero: 334, itemTitre: 'Prise en charge immédiate pré-hospitalière et à l\'arrivée à l\'hôpital d\'une intoxication', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les antidotes des intoxications les plus fréquentes' },
  ],
  // ITEM 338 — Coma non traumatique
  338: [
    { itemNumero: 338, itemTitre: 'État confusionnel et trouble de conscience chez l\'adulte et chez l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Évaluer la profondeur d\'un trouble de conscience (Glasgow)' },
    { itemNumero: 338, itemTitre: 'État confusionnel et trouble de conscience chez l\'adulte et chez l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les principales étiologies de coma' },
    { itemNumero: 338, itemTitre: 'État confusionnel et trouble de conscience chez l\'adulte et chez l\'enfant', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître la prise en charge en urgence d\'un coma' },
  ],
  // ITEM 339 — Prise en charge du polytraumatisé
  339: [
    { itemNumero: 339, itemTitre: 'Prise en charge d\'un polytraumatisé', rang: 'A', rubrique: 'Urgence', intitule: 'Connaître la prise en charge ABCDE du polytraumatisé' },
    { itemNumero: 339, itemTitre: 'Prise en charge d\'un polytraumatisé', rang: 'A', rubrique: 'Diagnostic', intitule: 'Hiérarchiser les lésions selon leur gravité' },
    { itemNumero: 339, itemTitre: 'Prise en charge d\'un polytraumatisé', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications d\'un body-scanner' },
  ],
  // ITEM 340 — Malaise, perte de connaissance, crise comitiale
  340: [
    { itemNumero: 340, itemTitre: 'Malaise, perte de connaissance, crise comitiale chez l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer syncope, lipothymie et crise d\'épilepsie' },
    { itemNumero: 340, itemTitre: 'Malaise, perte de connaissance, crise comitiale chez l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître les étiologies des syncopes (cardiaque, réflexe, orthostatique)' },
    { itemNumero: 340, itemTitre: 'Malaise, perte de connaissance, crise comitiale chez l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Orienter la prise en charge selon l\'étiologie' },
  ],
  // ITEM 345 — AVC
  345: [
    { itemNumero: 345, itemTitre: 'Accidents vasculaires cérébraux', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître les signes d\'un AVC et connaître l\'urgence thérapeutique' },
    { itemNumero: 345, itemTitre: 'Accidents vasculaires cérébraux', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer AVC ischémique et hémorragique' },
    { itemNumero: 345, itemTitre: 'Accidents vasculaires cérébraux', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications et contre-indications de la thrombolyse' },
  ],
  // ITEM 346 — Convulsions chez le nourrisson et chez l'enfant
  346: [
    { itemNumero: 346, itemTitre: 'Convulsions chez le nourrisson et chez l\'enfant', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter une convulsion fébrile' },
    { itemNumero: 346, itemTitre: 'Convulsions chez le nourrisson et chez l\'enfant', rang: 'A', rubrique: 'Diagnostic', intitule: 'Distinguer convulsion fébrile simple et complexe' },
    { itemNumero: 346, itemTitre: 'Convulsions chez le nourrisson et chez l\'enfant', rang: 'B', rubrique: 'Diagnostic', intitule: 'Connaître les étiologies des convulsions non fébriles du nourrisson' },
  ],
  // ITEM 348 — Insuffisance cardiaque
  348: [
    { itemNumero: 348, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'A', rubrique: 'Diagnostic', intitule: 'Diagnostiquer une insuffisance cardiaque (critères, BNP, échocardiographie)' },
    { itemNumero: 348, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître le traitement de fond (IEC, bêtabloquant, diurétique)' },
    { itemNumero: 348, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître et traiter un OAP' },
    { itemNumero: 348, itemTitre: 'Insuffisance cardiaque de l\'adulte', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les indications des traitements non médicamenteux (DAI, CRT)' },
  ],
  // ITEM 350 — Hémorragie méningée
  350: [
    { itemNumero: 350, itemTitre: 'Hémorragie méningée', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître une hémorragie méningée (céphalée brutale en coup de tonnerre)' },
    { itemNumero: 350, itemTitre: 'Hémorragie méningée', rang: 'A', rubrique: 'Diagnostic', intitule: 'Connaître la stratégie diagnostique (scanner puis PL si normal)' },
    { itemNumero: 350, itemTitre: 'Hémorragie méningée', rang: 'B', rubrique: 'Prise en charge', intitule: 'Connaître les complications (vasospasme, hydrocéphalie, resaignement)' },
  ],
  // ITEM 352 — Péritonite aiguë
  352: [
    { itemNumero: 352, itemTitre: 'Péritonite aiguë chez l\'enfant et chez l\'adulte', rang: 'A', rubrique: 'Urgence', intitule: 'Reconnaître une péritonite aiguë (contracture, défense généralisée)' },
    { itemNumero: 352, itemTitre: 'Péritonite aiguë chez l\'enfant et chez l\'adulte', rang: 'A', rubrique: 'Prise en charge', intitule: 'Connaître les principes de la prise en charge chirurgicale urgente' },
    { itemNumero: 352, itemTitre: 'Péritonite aiguë chez l\'enfant et chez l\'adulte', rang: 'B', rubrique: 'Étiologie', intitule: 'Connaître les étiologies (perforation d\'ulcère, appendicite, sigmoïdite)' },
  ],
};

/**
 * Mapping par défaut : SDD officielle → items R2C les plus pertinents.
 * Utilisé quand une fiche SDD n'a pas de champ itemsR2C renseigné.
 */
export const DEFAULT_SDD_TO_R2C_ITEMS: Record<number, number[]> = {
  1: [280], 2: [282, 283], 3: [283], 4: [267, 268], 5: [284], 6: [276],
  10: [298], 12: [265], 13: [266], 14: [200], 16: [216], 17: [251],
  18: [232], 21: [110], 36: [92, 93], 42: [221, 222], 43: [328],
  44: [151, 155, 158], 47: [276, 277], 49: [75], 50: [338],
  52: [270], 54: [224, 225], 57: [249], 58: [275], 62: [148],
  64: [101, 102], 66: [100], 67: [196, 197], 68: [92], 72: [92, 93],
  73: [94], 74: [95], 77: [96], 78: [109], 80: [112], 85: [108, 109],
  86: [113], 87: [152], 88: [111], 89: [325], 91: [143], 92: [113],
  93: [157], 94: [41, 42], 95: [310], 96: [157, 161], 97: [163],
  99: [35, 36], 100: [162], 102: [259, 260], 103: [121], 104: [158],
  108: [162], 112: [40], 114: [61], 116: [64], 117: [63],
  118: [97, 98], 119: [338, 339], 120: [103, 104], 121: [335, 336],
  122: [341], 123: [64, 65], 124: [66], 125: [348], 126: [100],
  127: [99], 128: [128], 130: [101, 102], 131: [129, 130],
  132: [69, 70], 134: [106], 135: [107], 138: [79, 80], 143: [81],
  144: [83], 146: [145], 147: [149], 148: [239, 240], 150: [143],
  151: [142], 152: [79], 153: [87], 155: [147], 156: [148], 157: [81],
  159: [185], 160: [203, 204], 161: [102], 162: [203, 204],
  163: [200], 164: [309], 165: [185], 166: [185], 167: [200, 204],
  168: [330], 169: [329], 170: [330], 171: [331], 172: [332],
  173: [333], 174: [334], 175: [331], 176: [328], 177: [331],
  183: [148, 151], 185: [185, 231], 188: [155], 190: [149, 152],
  192: [203], 194: [239, 240], 195: [220], 199: [258, 259],
  200: [264], 201: [261], 203: [216], 206: [276], 208: [245, 246],
  210: [319], 212: [258, 259], 213: [211], 214: [209, 210],
  215: [212], 216: [213], 223: [209], 224: [267], 226: [97],
  228: [92], 229: [35], 234: [171], 247: [247], 248: [226],
  250: [131, 132], 251: [192], 253: [222], 254: [191], 255: [154],
  256: [72], 257: [35, 36], 260: [136, 137], 266: [168], 270: [247],
  272: [325], 273: [29], 276: [113], 279: [321], 281: [245],
  303: [290, 291, 297], 304: [143, 144], 305: [179, 180], 308: [220],
  310: [154], 315: [168], 324: [348], 325: [10], 326: [128, 130],
  328: [22, 23], 333: [182], 334: [155],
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
 * Retourne les numéros d'items R2C par défaut pour un numéro SDD donné.
 */
export function getDefaultItemsR2CForSdd(sddNumero: number): number[] {
  return DEFAULT_SDD_TO_R2C_ITEMS[sddNumero] || [];
}

/**
 * Retourne tous les numéros d'items couverts dans la base
 */
export function getCoveredItemNumbers(): number[] {
  return Object.keys(ITEMS_CONNAISSANCE_DB).map(Number);
}
