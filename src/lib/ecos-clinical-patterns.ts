/**
 * Clinical presentation patterns for contextual matching.
 * These phrases represent typical ways clinical cases are presented
 * in ECOS vignettes, oral presentations, and clinical discussions.
 * They help the matching engine recognize SDD from natural speech.
 */

// Map SDD numero → array of typical clinical presentation phrases
export const CLINICAL_PATTERNS: Record<number, string[]> = {
  // SDD 44 — Fièvre
  44: [
    'patient fébrile 39 degrés',
    'fièvre depuis 3 jours',
    'température élevée frissons',
    'enfant fiévreux',
    'syndrome infectieux',
    'pic fébrile nocturne sueurs',
    'fièvre au retour de voyage',
    'immunodéprimé fébrile',
    'neutropénie fébrile',
    'fièvre prolongée inexpliquée',
  ],
  // SDD 17 — Douleur thoracique (from actual 2024 ECOS)
  161: [
    'homme 55 ans douleur thoracique effort',
    'douleur rétrosternale constrictive irradiant bras gauche',
    'oppression thoracique dyspnée',
    'douleur thoracique brutale coup de poignard',
    'douleur thoracique avec dyspnée et tachycardie',
    'patient hypertendu douleur thoracique déchirure',
    'jeune homme longiligne douleur thoracique latérale',
    'pneumothorax saturation dyspnée',
    'suspicion syndrome coronarien aigu',
    'troponine ECG douleur thoracique',
  ],
  // SDD 4 — Douleur abdominale
  4: [
    'douleur abdominale aiguë défense',
    'femme jeune douleur fosse iliaque droite',
    'douleur épigastrique post-prandiale',
    'abdomen chirurgical contracture',
    'colique néphrétique douleur lombaire irradiant',
    'douleur hypochondre droit fièvre ictère',
    'péritonite ventre de bois',
    'occlusion intestinale vomissements arrêt des matières',
    'grossesse extra-utérine douleur pelvienne',
    'appendicite migration douleur McBurney',
  ],
  // SDD 118 — Céphalée
  118: [
    'céphalées depuis plusieurs mois',
    'migraine aura pulsatile hémicrâne',
    'céphalée brutale en coup de tonnerre',
    'céphalées chroniques quotidiennes',
    'céphalée avec nausées photophobie',
    'patient 30 ans céphalées fréquentes',
    'céphalée fébrile raideur de nuque',
    'hémorragie méningée céphalée brutale',
    'algie vasculaire de la face larmoiement',
    'céphalée de tension bilatérale',
  ],
  // SDD 265 — Arrêt cardiaque (from actual 2024 ECOS)
  265: [
    'patient inconscient ne respire plus',
    'arrêt cardio-respiratoire massage cardiaque',
    'réanimation cardio-pulmonaire',
    'défibrillation rythme choquable',
    'absence de pouls',
    'mort subite prise en charge immédiate',
    'cabinet libéral patient s\'effondre',
    'ECG BAV 3 pré-arrêt',
  ],
  // SDD 327 — Annonce diagnostic grave
  327: [
    'annonce diagnostic cancer',
    'annonce maladie grave au patient',
    'dispositif d\'annonce plan cancer',
    'annonce VIH séropositivité',
    'annonce sclérose en plaques',
    'maladie chronique annonce',
    'pronostic péjoratif discussion',
  ],
  // SDD 339 — Refus de soins  
  339: [
    'patient refuse le traitement',
    'refus de soins consentement éclairé',
    'patient veut quitter l\'hôpital contre avis',
    'témoin de Jéhovah transfusion',
    'mineur refus de traitement',
    'personne de confiance directives anticipées',
  ],
  // SDD 120 — Convulsions
  120: [
    'crise convulsive généralisée tonico-clonique',
    'épilepsie première crise',
    'convulsions fébriles enfant',
    'état de mal épileptique',
    'mouvements anormaux perte de connaissance',
    'crise épileptique traitement urgence',
  ],
  // SDD 42 — HTA
  42: [
    'hypertension artérielle découverte fortuite',
    'patient hypertendu bilan initial',
    'HTA résistante',
    'urgence hypertensive céphalées',
    'poussée hypertensive traitement',
    'facteurs de risque cardiovasculaire HTA',
  ],
  // SDD 162 — Dyspnée
  162: [
    'essoufflement à l\'effort progressif',
    'dyspnée aiguë détresse respiratoire',
    'patient orthopnée crépitants bases',
    'insuffisance cardiaque décompensée',
    'asthme crise bronchospasme',
    'embolie pulmonaire dyspnée brutale',
    'BPCO exacerbation dyspnée',
  ],
  // SDD 50 — Malaise / perte de connaissance
  50: [
    'syncope perte de connaissance brève',
    'malaise vagal lipothymie',
    'patient tombé dans les pommes',
    'perte de connaissance avec retour spontané',
    'syncope à l\'effort suspicion cardiaque',
    'malaise hypoglycémie sueurs',
  ],
  // SDD 121 — Déficit neurologique
  121: [
    'déficit moteur brutal hémiplégie',
    'AVC accident vasculaire cérébral',
    'hémiparésie aphasie',
    'déficit neurologique focal aigu',
    'paresthésies membres inférieurs',
    'syndrome de la queue de cheval',
    'compression médullaire déficit sensitivo-moteur',
  ],
  // SDD 160 — Détresse respiratoire
  160: [
    'détresse respiratoire aiguë saturation basse',
    'polypnée tirage intercostal',
    'insuffisance respiratoire aiguë',
    'intubation ventilation mécanique',
    'patient cyanosé',
    'œdème aigu du poumon',
  ],
  // SDD 322 — Vaccinations
  322: [
    'calendrier vaccinal mise à jour',
    'vaccination nourrisson programme',
    'refus vaccinal parents hésitation',
    'rattrapage vaccinal adulte',
    'vaccination grippe personne âgée',
  ],
  // SDD 303 — Dépistage cancers
  303: [
    'dépistage cancer du sein mammographie',
    'dépistage cancer colorectal test immunologique',
    'dépistage cancer col utérus frottis',
    'dépistage organisé prévention',
    'PSA dépistage cancer prostate',
  ],
  // SDD 1 — Constipation (from extra seed)
  1: [
    'constipation chronique transit ralenti',
    'absence de selles plusieurs jours',
    'occlusion basse arrêt matières et gaz',
    'constipation récente alarme',
  ],
  // SDD 89 — Purpura (from actual 2024 ECOS)
  89: [
    'purpura fulminans méningocoque',
    'purpura fébrile urgence vitale',
    'ecchymoses spontanées thrombopénie',
    'purpura pétéchial ne s\'efface pas',
    'purpura palpable vascularite',
  ],
  // SDD 47 — Ictère
  47: [
    'ictère conjonctival coloration jaune',
    'ictère cholestatique prurit urines foncées',
    'ictère hémolytique bilirubine libre',
    'ictère néonatal photothérapie',
    'hépatite aiguë transaminases ictère',
  ],
  // SDD 13 — Vomissements (from actual 2024: nourrisson pylore)
  13: [
    'vomissements en jet nourrisson',
    'sténose du pylore vomissements post-prandiaux',
    'vomissements répétés déshydratation',
    'nausées vomissements grossesse',
    'vomissements bilieux occlusion',
  ],
  // SDD 10 — Rectorragie (from actual 2024)
  10: [
    'rectorragies sang rouge dans les selles',
    'rectorragie 57 ans coloscopie',
    'méléna selles noires goudronneuses',
    'hémorragie digestive basse',
    'toucher rectal rectorragie',
  ],
  // SDD 268 — Suivi grossesse (from actual 2024)
  268: [
    'suivi grossesse premier trimestre',
    'consultation prénatale échographie',
    'grossesse normale surveillance',
    'prescription examens grossesse',
    'sérologies grossesse groupe rhésus',
  ],
  // SDD 326 — Accident du travail
  326: [
    'accident du travail certificat initial',
    'lombalgie accident travail suivi',
    'maladie professionnelle déclaration',
    'arrêt de travail reconnaissance AT',
  ],
  // SDD 285 — Suivi cardiovasculaire (from actual 2024: éducation FDR)
  285: [
    'facteurs de risque cardiovasculaire éducation',
    'post-infarctus suivi traitement',
    'prévention secondaire cardiovasculaire',
    'éducation thérapeutique statines antiagrégant',
  ],
  // SDD 208 — Hyperglycémie
  208: [
    'hyperglycémie découverte fortuite',
    'syndrome cardinal polyurie polydipsie',
    'acidocétose diabétique',
    'diabète déséquilibré HbA1c élevée',
  ],
  // SDD 217 — Baisse hémoglobine / Anémie
  217: [
    'anémie fatigue pâleur',
    'hémoglobine basse carence fer',
    'anémie macrocytaire carence B12',
    'anémie aiguë hémorragique',
  ],
  // SDD 60 — Hémorragie aiguë
  60: [
    'hémorragie massive choc hypovolémique',
    'saignement actif pâleur tachycardie',
    'hémodynamique instable transfusion',
    'hémorragie digestive haute hématémèse',
  ],
  // SDD 28 — Coma
  28: [
    'patient comateux Glasgow bas',
    'troubles de conscience score Glasgow',
    'coma éthylique intoxication',
    'AVC coma hémiplégie',
    'coma hypoglycémique resucrage',
  ],
  // SDD 119 — Confusion
  119: [
    'confusion mentale personne âgée',
    'désorientation temporo-spatiale agitation',
    'syndrome confusionnel aigu',
    'delirium tremens sevrage alcool',
    'confusion fébrile infection urinaire',
  ],
  // SDD 125 — Idées suicidaires
  125: [
    'idées suicidaires urgence psychiatrique',
    'tentative de suicide intoxication médicamenteuse',
    'risque suicidaire évaluation RUD',
    'crise suicidaire prise en charge',
  ],
  // SDD 314 — Prévention tabac
  314: [
    'sevrage tabagique consultation',
    'tabagisme actif aide au sevrage',
    'substituts nicotiniques prescription',
    'éducation thérapeutique tabac BPCO',
  ],
};
