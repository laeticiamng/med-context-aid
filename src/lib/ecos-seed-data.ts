import { FicheSDD, ScenarioECOS } from './ecos-types';

function scenario(overrides: Partial<ScenarioECOS> & { id: string; titre: string; consigneEtudiant: string; correctionDetaillee: string }): ScenarioECOS {
  return {
    sddPrincipale: 0, sddSecondaires: [], domainePrincipal: 'Entretien / Interrogatoire',
    specialite: 'Médecine interne', dureeMinutes: 8, lieuSoin: 'Urgences',
    typeStation: 'avec_PS', difficulte: 3, tags: [], grilleEvaluation: [],
    ...overrides,
  };
}

function sdd(overrides: Partial<FicheSDD> & { numero: number; titre: string }): FicheSDD {
  return {
    famille: 'I', familleLabel: 'Symptômes et signes cliniques',
    tags: [], abreviations: [], synonymes: [], termesAssocies: [],
    resumeRapide: '', definition: '', etiologiesPrincipales: '', signesGravite: '',
    interrogatoireCible: '', examenCliniqueCible: '', bilanPremiereIntention: '',
    strategieDiagnostique: '', principesTraitement: '', surveillance: '', educationPatient: '',
    reflexesECOS: [], piegesFrequents: [], phrasesCles: [], aNeJamaisOublier: [],
    presentationsTypiques: [],
    domainesECOS: [], specialites: [], itemsR2C: [],
    difficulte: 3, tombabilite: 'moyenne',
    scenariosExemples: [],
    statutRevision: 'non_vue', datesDernieresRevisions: [], notesPersonnelles: '',
    scoresMoyens: [], favori: false,
    ...overrides,
  };
}

export function buildEcosSeedData(): FicheSDD[] {
  return [
    // ─── SDD 44 — Hyperthermie / Fièvre ───
    sdd({
      numero: 44,
      titre: 'Hyperthermie / Fièvre',
      famille: 'I',
      familleLabel: 'Symptômes et signes cliniques',
      tags: ['fièvre', 'hyperthermie', 'température', 'infection', 'sepsis', 'hémocultures'],
      abreviations: ['T°', 'HC', 'NFS', 'CRP', 'PCT', 'ATB'],
      synonymes: ['pyrexie', 'état fébrile', 'syndrome infectieux'],
      termesAssocies: ['frissons', 'sueurs', 'AEG', 'porte d\'entrée', 'foyer infectieux'],
      resumeRapide: 'Fièvre = T° > 38°C (ou > 37.8°C le soir). Rechercher signes de gravité (sepsis, purpura fulminans), porte d\'entrée, terrain immunodéprimé. Hémocultures AVANT antibiothérapie.',
      definition: 'La fièvre est définie par une température corporelle > 38°C le matin ou > 37.8°C le soir, en l\'absence d\'effort physique intense. Elle traduit une réaction de l\'organisme, le plus souvent infectieuse (90%), parfois inflammatoire, néoplasique ou médicamenteuse.',
      etiologiesPrincipales: `**Infectieuses (90%)** :
• Pneumopathie (toux, dyspnée, crépitants)
• Pyélonéphrite (BU+, douleur lombaire)
• Méningite (céphalées, raideur, photophobie)
• Endocardite (souffle, terrain valvulaire)
• Infections cutanées (érysipèle, abcès)

**Non infectieuses (10%)** :
• TVP / EP
• Néoplasie (AEG, sueurs nocturnes)
• Maladie inflammatoire (connectivite, vascularite)
• Fièvre médicamenteuse
• Hyperthermie maligne`,
      signesGravite: `🚨 **Sepsis / Choc septique** :
• qSOFA ≥ 2 (FR ≥ 22, PAS ≤ 100, Glasgow < 15)
• Marbrures, TRC > 3s
• Tachycardie > 120/min
• Hypotension (PAS < 90 mmHg)
• Oligurie
• Confusion

🚨 **Purpura fulminans** :
• Purpura nécrotique extensif
• = Méningococcémie → ATB en urgence absolue (ceftriaxone IV)`,
      interrogatoireCible: `• "Depuis quand avez-vous de la fièvre ?"
• "Avez-vous des frissons ? Des sueurs ?"
• "Avez-vous voyagé récemment ?" (paludisme ++)
• "Y a-t-il des signes urinaires ? Toux ? Céphalées ?"
• "Êtes-vous vacciné à jour ?"
• "Prenez-vous des médicaments ? Corticoïdes ? Chimiothérapie ?"
• ATCD : valve cardiaque, splénectomie, VIH, diabète, néoplasie
• Contage, profession, animaux`,
      examenCliniqueCible: `• **Constantes complètes** : T°, FC, PA, FR, SpO2, glycémie capillaire
• **Recherche porte d'entrée** :
  - ORL : angine, otite, sinusite
  - Pulmonaire : crépitants, matité
  - Urinaire : douleur lombaire, BU
  - Cutanée : érysipèle, abcès, escarre
  - Abdominale : défense, Murphy
• **Signes de gravité** : purpura, marbrures, TRC
• Adénopathies, hépato/splénomégalie
• Raideur méningée (Kernig, Brudzinski)
• Examen des dispositifs (cathéter, sonde)`,
      bilanPremiereIntention: `**Systématique** :
• NFS, CRP (± PCT si doute sepsis)
• Ionogramme, créatinine, bilan hépatique
• Hémocultures x2 (AVANT toute antibiothérapie)
• BU ± ECBU
• Radiographie thoracique face

**Selon contexte** :
• PL si syndrome méningé
• Frottis / goutte épaisse si voyage en zone d'endémie
• Scanner TAP si fièvre prolongée sans point d'appel
• ETT si suspicion d'endocardite`,
      strategieDiagnostique: `**Raisonnement structuré** :
1. **Éliminer l'urgence vitale** : sepsis, méningite, purpura fulminans
2. **Chercher la porte d'entrée** (examen clinique + bilan orienté)
3. **Évaluer le terrain** (immunodépression, comorbidités)
4. **Classer la fièvre** : aiguë (<5j) vs prolongée (>3 sem)

**Orientation étiologique** :
• Fièvre + toux + dyspnée → pneumopathie
• Fièvre + BU+ + douleur lombaire → PNA
• Fièvre + céphalées + raideur → méningite
• Fièvre + souffle + terrain → endocardite
• Fièvre + voyage → paludisme en priorité`,
      principesTraitement: `• **Antipyrétiques** : paracétamol 1g/6h (max 4g/j)
• **ATB probabiliste si sepsis** :
  - Sans point d'appel : C3G (ceftriaxone 2g IV)
  - Pneumopathie : amoxicilline 1g x3/j (± macrolide)
  - PNA : C3G ou fluoroquinolone
  - Méningite : C3G IV + dexaméthasone
• **Remplissage si sepsis** : NaCl 0.9% 30mL/kg en 1h
• **Noradrénaline** si choc réfractaire au remplissage
• **NE PAS donner** : AINS, corticoïdes en 1ère intention
• **Déclaration obligatoire** si maladie à DO (méningocoque…)`,
      surveillance: `• Courbe thermique / 4h
• Constantes (FC, PA, FR, SpO2, diurèse)
• Réévaluation clinique à 48-72h
• Résultats microbiologiques → adaptation ATB
• Rechercher foyer secondaire si bactériémie`,
      educationPatient: `• Signes de reconsultation en urgence : confusion, purpura, dyspnée
• Hydratation abondante, repos
• Quand reconsulter : persistance >3j, apparition de nouveaux symptômes
• Observance du traitement antibiotique (durée complète)
• Mise à jour du calendrier vaccinal`,
      urgenceVitale: `**Sepsis / Choc septique** :
1. Monitorage continu, VVP x2
2. Remplissage NaCl 0.9% 30mL/kg en 1h
3. Hémocultures AVANT ATB
4. ATB probabiliste IV dans l'heure (C3G)
5. Noradrénaline si PAS < 65 malgré remplissage
6. Lactates artériels
7. Appel réanimation

**Purpura fulminans** :
→ Ceftriaxone IV/IM immédiate, même avant les prélèvements`,
      annonce: `• "Vous avez de la fièvre, ce qui est le signe que votre corps se bat contre quelque chose, probablement une infection."
• "Nous allons faire des examens pour en trouver la cause et commencer un traitement adapté."
• "Avez-vous des questions ?"
• Vérifier la compréhension
• Prévenir des signes de reconsultation`,
      communicationInterpro: `**Format SBAR** :
• S : "Patient de X ans, fébrile à X°C depuis X jours"
• B : "ATCD de... Traitement habituel par..."
• A : "Je suspecte une [diagnostic] car [arguments]. qSOFA = X."
• R : "Je souhaite votre avis pour la prise en charge / un transfert en réa."`,
      reflexesECOS: [
        'Toujours commencer par les constantes complètes',
        'Toujours chercher un purpura (déshabiller le patient)',
        'Hémocultures AVANT les antibiotiques',
        'Penser au paludisme si voyage en zone d\'endémie',
        'Adapter l\'ATB au terrain et au site suspecté',
      ],
      piegesFrequents: [
        'Oublier de prendre les constantes',
        'Prescrire les ATB avant les hémocultures',
        'Ne pas chercher de porte d\'entrée',
        'Oublier le terrain immunodéprimé',
        'Ne pas évoquer le paludisme si voyage',
      ],
      phrasesCles: [
        '"Je vais d\'abord prendre vos constantes pour évaluer la gravité."',
        '"Avant de commencer les antibiotiques, je vais prélever des hémocultures."',
        '"Avez-vous voyagé récemment dans une zone d\'endémie palustre ?"',
        '"Je vais rechercher une raideur méningée."',
        '"Je vais vous déshabiller pour rechercher un purpura."',
      ],
      aNeJamaisOublier: [
        'Prendre les constantes (T°, FC, PA, FR, SpO2) → score 0 si oublié',
        'Rechercher un purpura fulminans',
        'Hémocultures AVANT antibiothérapie',
        'Évaluer le terrain (immunodépression)',
      ],
      domainesECOS: ['Entretien / Interrogatoire', 'Examen clinique', 'Stratégie diagnostique', 'Urgence vitale', 'Annonce et information du patient'],
      specialites: ['Infectiologie', 'Médecine interne', 'Pédiatrie', 'Médecine d\'urgence'],
      itemsR2C: [151, 155, 158],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [scenario({
        id: 'sdd44-s1',
        titre: 'Fièvre au retour de voyage',
        sddPrincipale: 44,
        domainePrincipal: 'Entretien / Interrogatoire',
        domaineSecondaire: 'Stratégie diagnostique',
        consigneEtudiant: 'Vous êtes interne aux urgences. M. Dupont, 32 ans, consulte pour fièvre à 39.5°C depuis 48h, de retour du Cameroun il y a 10 jours. Interrogez ce patient et proposez une stratégie diagnostique.',
        specialite: 'Infectiologie',
        lieuSoin: 'Urgences',
        dureeMinutes: 8,
        difficulte: 3,
        tags: ['fièvre', 'voyage', 'paludisme'],
        grilleEvaluation: [
          { description: 'Prend les constantes', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Recherche le voyage et la destination', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Évoque le paludisme', points: 3, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Prescrit frottis / goutte épaisse', points: 3, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Prescrit hémocultures avant ATB', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Prescrit NFS, CRP, bilan hépatique', points: 2, section: 'aptitudes_cliniques', obligatoire: false },
          { description: 'Recherche signes de gravité du paludisme', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Communication adaptée', points: 2, section: 'communication', obligatoire: false },
          { description: 'Structure l\'entretien', points: 2, section: 'communication', obligatoire: false },
        ],
        correctionDetaillee: `**Points clés de la correction :**
1. Constantes complètes (T°, FC, PA, FR, SpO2)
2. Interrogatoire : voyage au Cameroun → zone d'endémie palustre
3. Diagnostic prioritaire : PALUDISME jusqu'à preuve du contraire
4. Bilan urgent : frottis sanguin + goutte épaisse (résultat en 2h)
5. NFS (thrombopénie évocatrice), CRP, bilan hépatique, créat
6. Hémocultures x2
7. Signes de gravité du paludisme : troubles de conscience, ictère, anémie sévère, insuffisance rénale
8. Si paludisme grave → artésunate IV, réanimation`,
      })],
    }),

    // ─── SDD 17 — Douleur thoracique ───
    sdd({
      numero: 17,
      titre: 'Douleur thoracique',
      famille: 'I',
      tags: ['douleur thoracique', 'SCA', 'EP', 'dissection', 'pneumothorax', 'péricardite'],
      abreviations: ['SCA', 'IDM', 'EP', 'PNO', 'ECG', 'TNI'],
      synonymes: ['précordialgie', 'oppression thoracique', 'serrement'],
      termesAssocies: ['troponine', 'D-dimères', 'angor', 'irradiation', 'dyspnée'],
      resumeRapide: 'Douleur thoracique = éliminer en urgence les 4 diagnostics mortels : SCA (ECG + troponine), EP (D-dimères, angioscanner), dissection aortique (scanner), pneumothorax compressif (radio).',
      definition: 'Motif fréquent de consultation aux urgences. La priorité est d\'éliminer les urgences vitales cardiovasculaires et pulmonaires avant d\'évoquer les causes bénignes (musculo-squelettique, RGO, anxiété).',
      etiologiesPrincipales: `**Urgences vitales** :
• SCA ST+ / ST- (troponine, ECG)
• Embolie pulmonaire (D-dimères, angioscanner)
• Dissection aortique (scanner injecté)
• Pneumothorax compressif (radio, clinique)
• Tamponnade (échographie)

**Causes fréquentes** :
• Péricardite (douleur posturale, frottement)
• Pneumopathie (fièvre, toux, crépitants)
• RGO (pyrosis, position penchée)
• Douleur pariétale (reproduction à la palpation)
• Crise d'angoisse (diagnostic d'élimination)`,
      signesGravite: `• Instabilité hémodynamique (hypotension, choc)
• Détresse respiratoire (SpO2 < 90%, FR > 30)
• Douleur syncopale
• Signes de choc : marbrures, TRC > 3s
• Sus-décalage ST à l'ECG
• Asymétrie des pouls (dissection)`,
      interrogatoireCible: `• Type de douleur : constrictive, en coup de poignard, brûlure
• Irradiation : mâchoire, bras gauche, dos
• Facteurs déclenchants : effort, repos, respiration, position
• Durée, mode de début (brutal vs progressif)
• ATCD cardio, FRCV (tabac, HTA, diabète, dyslipidémie, hérédité)
• Facteurs de risque de MTEV (immobilisation, chirurgie, cancer, pilule)
• Traitement habituel`,
      examenCliniqueCible: `• Constantes : FC, PA aux 2 bras, FR, SpO2, T°
• Auscultation cardio-pulmonaire
• Palpation thoracique (reproduction douleur ?)
• Signes de TVP (mollet)
• Turgescence jugulaire, reflux hépato-jugulaire
• Pouls périphériques (asymétrie → dissection)
• Signes de choc`,
      bilanPremiereIntention: `• **ECG 18 dérivations** (dans les 10 min)
• Troponine (à H0 et H3)
• NFS, ionogramme, créatinine
• D-dimères (si probabilité EP non forte)
• Radio thorax
• GDS si détresse respiratoire
• ± Angioscanner thoracique si suspicion EP
• ± Scanner aortique si suspicion dissection`,
      strategieDiagnostique: `1. ECG immédiat → ST+ = coronarographie en urgence
2. Si ST normal : troponine H0/H3 → SCA ST-
3. Score de Wells / Genève → EP ?
4. Si asymétrie PA/pouls → dissection → scanner
5. Si fièvre + douleur positionnelle → péricardite
6. Si reproduction palpation → pariétal (diag d'élimination)`,
      principesTraitement: `**SCA ST+** : coronarographie < 120 min, double antiagrégation, héparine
**SCA ST-** : héparine, aspirine, clopidogrel, coronarographie < 24-72h
**EP** : anticoagulation (héparine → AOD), thrombolyse si massif
**Dissection** : contrôle PA (BB IV), chirurgie si type A
**Pneumothorax** : exsufflation si compressif, drain
**Péricardite** : aspirine + colchicine, repos sportif`,
      surveillance: '', educationPatient: '',
      reflexesECOS: [
        'ECG dans les 10 premières minutes',
        'Toujours prendre la PA aux 2 bras',
        'Penser aux 4 urgences vitales systématiquement',
        'Troponine à H0 et H3 (pas de valeur isolée)',
        'D-dimères inutiles si forte probabilité clinique d\'EP',
      ],
      piegesFrequents: [
        'Se rassurer trop vite sur un ECG normal (SCA ST- possible)',
        'Oublier de chercher les FRCV',
        'Ne pas évoquer la dissection aortique',
        'Attribuer à l\'anxiété sans avoir éliminé les urgences',
        'Oublier la troponine à H3',
      ],
      phrasesCles: [
        '"Je vais réaliser un ECG immédiatement."',
        '"Pouvez-vous me décrire cette douleur ? Est-ce qu\'elle serre, brûle, pique ?"',
        '"Je vais prendre votre tension aux deux bras."',
        '"Avez-vous des facteurs de risque cardiovasculaire ?"',
      ],
      aNeJamaisOublier: [
        'ECG dans les 10 min',
        'Troponine H0 + H3',
        'PA aux 2 bras',
        'Éliminer les 4 urgences vitales',
      ],
      domainesECOS: ['Entretien / Interrogatoire', 'Examen clinique', 'Stratégie diagnostique', 'Urgence vitale'],
      specialites: ['Cardiologie', 'Médecine d\'urgence', 'Pneumologie'],
      itemsR2C: [228, 229, 230],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [scenario({
        id: 'sdd17-s1', titre: 'Douleur thoracique aiguë aux urgences',
        sddPrincipale: 17, domainePrincipal: 'Stratégie diagnostique',
        consigneEtudiant: 'Vous recevez aux urgences M. Martin, 58 ans, tabagique, pour douleur thoracique constrictive irradiant au bras gauche depuis 2h. Prenez en charge ce patient.',
        specialite: 'Cardiologie', difficulte: 4, tags: ['SCA', 'douleur thoracique'],
        grilleEvaluation: [
          { description: 'ECG dans les 10 min', points: 3, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Interroge les FRCV', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Prescrit troponine', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Évoque SCA', points: 3, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Met en condition d\'urgence', points: 2, section: 'aptitudes_cliniques', obligatoire: false },
        ],
        correctionDetaillee: 'ECG immédiat → rechercher sus-décalage ST. Si SCA ST+ → coronarographie en urgence. Monitoring, VVP, O2 si SpO2 < 94%, aspirine 250mg, héparine.',
      })],
    }),

    // ─── SDD 4 — Douleur abdominale ───
    sdd({
      numero: 4,
      titre: 'Douleur abdominale',
      famille: 'I',
      tags: ['douleur abdominale', 'abdomen aigu', 'péritonite', 'appendicite', 'occlusion'],
      abreviations: ['ASP', 'TDM', 'NFS', 'CRP', 'β-HCG'],
      synonymes: ['mal de ventre', 'abdomen chirurgical', 'défense abdominale'],
      termesAssocies: ['vomissements', 'arrêt des matières', 'défense', 'contracture', 'Murphy'],
      resumeRapide: 'Douleur abdominale = toujours éliminer une urgence chirurgicale (péritonite, occlusion, appendicite, GEU). β-HCG chez toute femme en âge de procréer. Scanner abdominal en 1ère intention si doute.',
      definition: 'Motif très fréquent de consultation. L\'enjeu est de trier les urgences chirurgicales des pathologies médicales. L\'examen clinique et le contexte orientent le bilan.',
      etiologiesPrincipales: `**Urgences chirurgicales** :
• Appendicite (FID, défense, Blumberg)
• Péritonite (contracture généralisée)
• Occlusion intestinale (arrêt matières+gaz, niveaux hydro-aériques)
• GEU rompue (β-HCG+, douleur pelvienne, métrorragies)
• Torsion d'annexe / testicule
• Dissection / rupture d'AAA

**Causes médicales fréquentes** :
• Colique hépatique / cholécystite
• Colique néphrétique
• Pancréatite aiguë
• Gastro-entérite, ulcère`,
      signesGravite: `• Contracture abdominale (ventre de bois)
• Défense généralisée
• Choc (tachycardie, hypotension, marbrures)
• Arrêt complet des matières et des gaz
• Rectorragies abondantes, hématémèse
• Fièvre + douleur = infection chirurgicale`,
      interrogatoireCible: `• Siège, type, irradiation, mode de début
• Transit : arrêt des matières et des gaz ?
• DDR, β-HCG ? (femme en âge de procréer → GEU)
• Vomissements, diarrhée, méléna, rectorragies
• ATCD chirurgicaux (brides → occlusion)
• ATCD gynécologiques, DIU
• Médicaments (AINS → ulcère, anticoagulants)`,
      examenCliniqueCible: `• Constantes
• Inspection : cicatrices, météorisme, voussure
• Palpation des 9 quadrants, défense, contracture
• Signes spécifiques : Murphy, McBurney, Blumberg, Rovsing
• TR si besoin (fécalome, sensibilité Douglas)
• Palpation orifices herniaires
• Palpation des bourses chez l'homme
• Bandelette urinaire`,
      bilanPremiereIntention: `• NFS, CRP, ionogramme, créatinine
• Lipasémie (si douleur épigastrique)
• Bilan hépatique (si HCD)
• β-HCG (femme en âge de procréer)
• BU
• Scanner abdomino-pelvien injecté (gold standard)
• ± ASP (si suspicion occlusion)
• ± Échographie pelvienne si suspicion gynéco`,
      strategieDiagnostique: `1. Éliminer l'urgence chirurgicale (clinique)
2. β-HCG systématique chez la femme en âge de procréer
3. Scanner AP injecté si doute (examen roi)
4. Orientation par le siège de la douleur :
   - HCD → biliaire, hépatique
   - Épigastre → gastrique, pancréatique
   - FID → appendicite, GEU, torsion
   - FIG → sigmoïdite, torsion`,
      principesTraitement: `• **Antalgiques** : paracétamol IV ± morphine titration si EVA > 6
• **À jeun** si suspicion chirurgicale
• **Chirurgie** si : péritonite, appendicite, occlusion mécanique, GEU rompue
• **Antibiothérapie** si infection : amox-clav, C3G + métronidazole
• **SNG** si occlusion (aspiration)`,
      surveillance: '', educationPatient: '',
      reflexesECOS: [
        'β-HCG chez toute femme en âge de procréer',
        'Toujours palper les orifices herniaires',
        'À jeun si suspicion chirurgicale',
        'Scanner AP injecté = examen roi en urgence',
      ],
      piegesFrequents: [
        'Oublier le β-HCG (= GEU méconnue)',
        'Ne pas examiner les orifices herniaires',
        'Oublier les ATCD chirurgicaux (brides)',
        'Ne pas évoquer l\'IDM inférieur devant une douleur épigastrique',
      ],
      phrasesCles: [
        '"Quand avez-vous eu vos dernières règles ?"',
        '"Avez-vous encore des gaz ?"',
        '"Je vais palper les orifices herniaires."',
      ],
      aNeJamaisOublier: [
        'β-HCG chez la femme en âge de procréer',
        'Palper les orifices herniaires',
        'À jeun',
      ],
      domainesECOS: ['Entretien / Interrogatoire', 'Examen clinique', 'Stratégie diagnostique'],
      specialites: ['Chirurgie digestive', 'Médecine d\'urgence', 'Gynécologie'],
      itemsR2C: [267, 268],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [],
    }),

    // ─── SDD 21 — Dyspnée ───
    sdd({
      numero: 21,
      titre: 'Dyspnée',
      famille: 'I',
      tags: ['dyspnée', 'essoufflement', 'détresse respiratoire', 'OAP', 'asthme', 'BPCO'],
      abreviations: ['OAP', 'BPCO', 'EP', 'PNO', 'VNI', 'GDS'],
      synonymes: ['gêne respiratoire', 'souffle court', 'orthopnée'],
      termesAssocies: ['SpO2', 'tirage', 'wheezing', 'crépitants', 'sibilants'],
      resumeRapide: 'Dyspnée = évaluer la gravité (FR, SpO2, signes de lutte), identifier l\'étiologie (cardiaque vs pulmonaire vs autre). Urgences : OAP, EP, pneumothorax, asthme aigu grave, anaphylaxie.',
      definition: 'Sensation subjective de gêne respiratoire, aiguë ou chronique. Peut être d\'origine pulmonaire, cardiaque, métabolique, neuromusculaire ou psychogène.',
      etiologiesPrincipales: `**Causes pulmonaires** :
• Exacerbation BPCO / Asthme aigu grave
• Pneumopathie
• Pneumothorax
• EP
• Pleurésie

**Causes cardiaques** :
• OAP / Insuffisance cardiaque
• Tamponnade
• Trouble du rythme

**Autres** :
• Anaphylaxie
• Acidose métabolique (Kussmaul)
• Anémie aiguë
• Crise d'angoisse (diag d'élimination)`,
      signesGravite: `• FR > 30/min ou < 10/min
• SpO2 < 90%
• Tirage, balancement thoraco-abdominal
• Cyanose
• Troubles de conscience
• Impossibilité de parler
• Silence auscultatoire (asthme grave)
• Choc associé`,
      interrogatoireCible: `• Mode de début : brutal vs progressif
• Dyspnée inspiratoire vs expiratoire
• Orthopnée (cardiaque)
• ATCD : BPCO, asthme, IC, MTEV
• Traitements inhalés, traitement cardiaque
• Facteurs déclenchants : effort, allergène, infection`,
      examenCliniqueCible: `• Constantes : FR, SpO2, FC, PA, T°
• Signes de lutte : tirage, balancement, BAN
• Auscultation : crépitants (OAP), sibilants (asthme/BPCO), silence (gravité), abolition MV (PNO/pleurésie)
• Signes d'IC droite : OMI, turgescence jugulaire
• Mollets (TVP → EP)
• DEP si asthme connu`,
      bilanPremiereIntention: `• GDS artériels
• Radio thorax
• ECG
• NFS, BNP/NT-proBNP
• D-dimères si suspicion EP
• Troponine si douleur thoracique associée
• ± Angioscanner si suspicion EP`,
      strategieDiagnostique: '', principesTraitement: '',
      surveillance: '', educationPatient: '',
      reflexesECOS: [
        'SpO2 et FR en premier',
        'Auscultation pulmonaire bilatérale et comparative',
        'BNP pour différencier cardiaque vs pulmonaire',
        'DEP si asthme connu',
      ],
      piegesFrequents: [
        'Attribuer à l\'anxiété sans bilan',
        'Oublier l\'EP devant une dyspnée isolée',
        'Ne pas rechercher le pneumothorax',
      ],
      phrasesCles: [
        '"Depuis quand êtes-vous essoufflé ?"',
        '"Êtes-vous plus essoufflé allongé ?"',
        '"Je vais mesurer votre saturation en oxygène."',
      ],
      aNeJamaisOublier: ['SpO2 + FR', 'Auscultation comparative', 'Évoquer l\'EP'],
      domainesECOS: ['Examen clinique', 'Stratégie diagnostique', 'Urgence vitale'],
      specialites: ['Pneumologie', 'Cardiologie', 'Médecine d\'urgence'],
      itemsR2C: [203, 204],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [],
    }),

    // ─── SDD 35 — Céphalée ───
    sdd({
      numero: 35,
      titre: 'Céphalée',
      famille: 'I',
      tags: ['céphalée', 'migraine', 'méningite', 'hémorragie méningée', 'HSA', 'HTIC'],
      abreviations: ['HSA', 'HTIC', 'PL', 'TDM', 'IRM'],
      synonymes: ['mal de tête', 'douleur crânienne', 'algie faciale'],
      termesAssocies: ['photophobie', 'raideur méningée', 'Kernig', 'Brudzinski', 'nausées'],
      resumeRapide: 'Céphalée = éliminer les urgences : HSA (brutale, en coup de tonnerre → scanner sans injection ± PL), méningite (fièvre + raideur), HTIC (céphalée matinale + vomissements + œdème papillaire). Toute céphalée inhabituelle ou brutale nécessite un scanner.',
      definition: 'Douleur de la région crânienne, extrêmement fréquente. L\'enjeu est de distinguer les céphalées primaires bénignes (migraine, tension) des céphalées secondaires potentiellement graves.',
      etiologiesPrincipales: `**Urgences** :
• HSA (brutale, coup de tonnerre)
• Méningite (fièvre, raideur)
• HTIC (tumeur, HSD, thrombophlébite)
• Dissection des artères cervicales
• Maladie de Horton (> 50 ans)
• Pré-éclampsie / éclampsie

**Primaires (bénignes)** :
• Migraine (unilatérale, pulsatile, aura)
• Céphalée de tension (bilatérale, en casque)
• Algie vasculaire de la face (péri-orbitaire, larmoiement)`,
      signesGravite: `• Début brutal "en coup de tonnerre"
• Fièvre associée
• Signes neurologiques focaux
• Troubles de conscience
• Œdème papillaire au fond d'œil
• Raideur méningée
• HTA sévère (pré-éclampsie)`,
      interrogatoireCible: `• Mode de début : brutal (HSA) vs progressif
• "Pire céphalée de votre vie ?" → HSA
• Caractéristiques : uni/bilatéral, pulsatile, en casque
• Aura ? Photophobie ? Phonophobie ?
• Fièvre associée ?
• ATCD de migraines connues
• Traumatisme crânien récent
• Grossesse (pré-éclampsie)
• Traitement anticoagulant`,
      examenCliniqueCible: `• Constantes (PA ++)
• Glasgow
• Syndrome méningé (raideur, Kernig, Brudzinski)
• Examen neurologique complet (paires crâniennes, déficit focal)
• Fond d'œil (œdème papillaire → HTIC)
• Artères temporales (Horton)
• ROT, Babinski`,
      bilanPremiereIntention: `• Scanner cérébral sans injection (en urgence)
• ± PL si scanner normal et suspicion HSA (xanthochromie)
• ± PL si suspicion méningite (APRÈS scanner si signes focaux)
• NFS, CRP, VS (Horton)
• ± Angio-scanner ou angio-IRM si suspicion dissection/thrombophlébite`,
      strategieDiagnostique: `1. Céphalée brutale → scanner en urgence (HSA ?)
2. Fièvre + céphalée → méningite → PL (après scanner si signes focaux)
3. Céphalée progressive + signes focaux → HTIC → imagerie
4. > 50 ans + céphalée temporale → Horton (VS, CRP, biopsie)
5. Si tout normal → céphalée primaire (migraine, tension)`,
      principesTraitement: '', surveillance: '', educationPatient: '',
      reflexesECOS: [
        'Céphalée brutale = scanner en urgence',
        'PL après scanner si HSA suspectée et scanner normal',
        'Fièvre + céphalée = méningite jusqu\'à preuve du contraire',
        'Fond d\'œil si suspicion d\'HTIC',
      ],
      piegesFrequents: [
        'Se rassurer sur une céphalée brutale sans scanner',
        'Faire une PL sans scanner préalable si signes focaux',
        'Oublier Horton chez le sujet âgé',
        'Oublier la pré-éclampsie chez la femme enceinte',
      ],
      phrasesCles: [
        '"Comment a commencé cette céphalée ? D\'un seul coup ?"',
        '"Est-ce la pire céphalée que vous ayez jamais eue ?"',
        '"Je vais rechercher une raideur de la nuque."',
      ],
      aNeJamaisOublier: ['Scanner si céphalée brutale', 'Syndrome méningé', 'Fond d\'œil'],
      domainesECOS: ['Entretien / Interrogatoire', 'Examen clinique', 'Stratégie diagnostique', 'Urgence vitale'],
      specialites: ['Neurologie', 'Médecine d\'urgence'],
      itemsR2C: [97, 98],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [],
    }),

    // ─── SDD 62 — Troubles de la marche / chutes ───
    sdd({
      numero: 62,
      titre: 'Troubles de la marche et de l\'équilibre / Chutes chez le sujet âgé',
      famille: 'I',
      tags: ['chute', 'trouble marche', 'équilibre', 'personne âgée', 'fracture col fémoral'],
      abreviations: ['FRCF', 'OMI'],
      synonymes: ['instabilité posturale', 'perte d\'équilibre'],
      termesAssocies: ['ostéoporose', 'iatrogénie', 'hypotension orthostatique', 'dénutrition'],
      resumeRapide: 'Chute du sujet âgé = rechercher la cause (cardiaque, neuro, iatrogène, mécanique), les conséquences (fracture, rhabdomyolyse si station au sol prolongée), et les facteurs de risque de récidive. Approche multifactorielle.',
      definition: 'La chute est un événement fréquent et grave chez le sujet âgé. C\'est un syndrome gériatrique multifactoriel avec un risque élevé de fracture, de perte d\'autonomie et de surmortalité.',
      etiologiesPrincipales: `**Facteurs intrinsèques** :
• Cardiaques : trouble du rythme, hypotension orthostatique, syncope
• Neurologiques : AVC, Parkinson, neuropathie, démence
• Musculo-squelettiques : arthrose, sarcopénie
• Sensoriels : troubles visuels, vestibulaires
• Métaboliques : hypoglycémie, déshydratation

**Facteurs extrinsèques** :
• Iatrogénie (psychotropes ++, antihypertenseurs, hypoglycémiants)
• Environnement (tapis, éclairage, chaussures)
• Alcool`,
      signesGravite: `• Station au sol prolongée (> 1h) → rhabdomyolyse, hypothermie, escarres
• Fracture (col fémoral ++)
• Traumatisme crânien sous anticoagulants → HSD
• Récidive (≥ 2 chutes en 12 mois)`,
      interrogatoireCible: `• Circonstances exactes de la chute
• Perte de connaissance ? Prodromes ?
• Station au sol prolongée ?
• Nombre de chutes dans l'année
• Traitements (psychotropes, antihypertenseurs)
• Autonomie antérieure (ADL, IADL)
• Aides techniques (canne, déambulateur)
• Habitat (escaliers, tapis)`,
      examenCliniqueCible: `• Constantes + recherche d'hypotension orthostatique
• Examen neuro complet
• Évaluation de la marche : get up and go test, appui unipodal
• Examen ostéo-articulaire (douleur hanche, poignet)
• Recherche de complications de la station au sol
• Examen cardio, auscultation
• Acuité visuelle
• MMS / évaluation cognitive`,
      bilanPremiereIntention: `• NFS, ionogramme, créatinine, glycémie
• CPK (rhabdomyolyse si station au sol)
• Calcémie, vitamine D
• ECG (trouble du rythme)
• Radio bassin si douleur hanche
• ± Scanner cérébral si TC ou anticoagulants
• ± Holter ECG si malaise`,
      strategieDiagnostique: '', principesTraitement: '', surveillance: '', educationPatient: '',
      reflexesECOS: [
        'Toujours rechercher l\'hypotension orthostatique',
        'Lister TOUS les médicaments (iatrogénie)',
        'CPK si station au sol prolongée',
        'Scanner cérébral si anticoagulants',
      ],
      piegesFrequents: [
        'Ne pas rechercher l\'hypotension orthostatique',
        'Oublier de rechercher la iatrogénie',
        'Ignorer la station au sol prolongée',
        'Ne pas évaluer le risque de récidive',
      ],
      phrasesCles: [
        '"Je vais mesurer votre tension couché puis debout."',
        '"Combien de fois êtes-vous tombé cette année ?"',
        '"Combien de temps êtes-vous resté au sol ?"',
      ],
      aNeJamaisOublier: ['Hypotension orthostatique', 'Iatrogénie', 'Station au sol prolongée'],
      domainesECOS: ['Entretien / Interrogatoire', 'Examen clinique', 'Stratégie pertinente de prise en charge', 'Éducation et prévention'],
      specialites: ['Gériatrie', 'Médecine d\'urgence'],
      itemsR2C: [128],
      difficulte: 2,
      tombabilite: 'haute',
      scenariosExemples: [],
    }),

    // ─── SDD 190 — Anomalie de la glycémie ───
    sdd({
      numero: 190,
      titre: 'Anomalie de la glycémie',
      famille: 'II',
      familleLabel: 'Données paracliniques',
      tags: ['glycémie', 'diabète', 'hypoglycémie', 'hyperglycémie', 'HbA1c'],
      abreviations: ['DT1', 'DT2', 'HbA1c', 'ACD', 'SHH', 'GAJ'],
      synonymes: ['dysglycémie', 'trouble glycémique'],
      termesAssocies: ['insuline', 'metformine', 'cétonurie', 'polyurie', 'polydipsie'],
      resumeRapide: 'Anomalie glycémique : hypoglycémie (< 0.7 g/L, resucrage urgent) ou hyperglycémie (> 1.26 g/L à jeun x2 = diabète). Complications aiguës : ACD (DT1), SHH (DT2), hypoglycémie sous insuline/sulfamides.',
      definition: 'Les anomalies de la glycémie incluent l\'hypoglycémie (urgence) et l\'hyperglycémie (diagnostic de diabète ou décompensation). Le diabète est défini par une glycémie à jeun ≥ 1.26 g/L à 2 reprises ou HbA1c ≥ 6.5%.',
      etiologiesPrincipales: `**Hyperglycémie** :
• Diabète de type 1 (auto-immun, jeune)
• Diabète de type 2 (métabolique, > 40 ans)
• Diabète gestationnel
• Diabète secondaire (corticoïdes, pancréatite)

**Hypoglycémie** :
• Iatrogène (insuline, sulfamides)
• Alcool
• Insuffisance surrénalienne
• Insulinome (rare)`,
      signesGravite: `**Hyperglycémie** :
• ACD : glycémie > 2.5 g/L, pH < 7.3, cétonurie ++
• SHH : glycémie > 6 g/L, osmolarité > 320, pas de cétose
• Déshydratation sévère, troubles de conscience

**Hypoglycémie** :
• Glycémie < 0.5 g/L
• Troubles de conscience, convulsions
• Coma hypoglycémique`,
      interrogatoireCible: '', examenCliniqueCible: '', bilanPremiereIntention: '',
      strategieDiagnostique: '', principesTraitement: '', surveillance: '', educationPatient: '',
      reflexesECOS: [
        'Glycémie capillaire immédiate si trouble de conscience',
        'Resucrage PO si conscient, G30 IV si coma',
        'Rechercher la cause de l\'hypoglycémie (iatrogénie ++)',
        'HbA1c pour évaluer l\'équilibre glycémique',
      ],
      piegesFrequents: [
        'Oublier le dextro devant un trouble de conscience',
        'Ne pas contrôler la glycémie après resucrage',
        'Oublier la cétonurie devant une hyperglycémie sévère',
      ],
      phrasesCles: [
        '"Je vais immédiatement vérifier votre glycémie au bout du doigt."',
        '"Avez-vous pris votre insuline / vos comprimés aujourd\'hui ?"',
      ],
      aNeJamaisOublier: ['Dextro si trouble de conscience', 'Cétonurie si hyperglycémie'],
      domainesECOS: ['Stratégie diagnostique', 'Urgence vitale', 'Éducation et prévention'],
      specialites: ['Endocrinologie', 'Médecine d\'urgence'],
      itemsR2C: [245, 246],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [],
    }),

    // ─── SDD 259 — Prise en charge d'une plaie ───
    sdd({
      numero: 259,
      titre: 'Évaluation et prise en charge d\'une plaie',
      famille: 'III',
      familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['plaie', 'suture', 'parage', 'tétanos', 'antibiothérapie', 'SAT-VAT'],
      abreviations: ['SAT', 'VAT'],
      synonymes: ['blessure', 'coupure', 'lacération'],
      termesAssocies: ['profondeur', 'tendon', 'nerf', 'vasculaire', 'corps étranger'],
      resumeRapide: 'Plaie = évaluer la profondeur et les lésions associées (tendons, nerfs, vaisseaux). Parage, lavage, exploration. Toujours vérifier le statut antitétanique (SAT-VAT). Ne jamais suturer à l\'aveugle une plaie profonde.',
      definition: 'Solution de continuité du revêtement cutané, pouvant être superficielle ou profonde avec atteinte des structures sous-jacentes. L\'évaluation systématique des lésions associées est cruciale.',
      etiologiesPrincipales: '', signesGravite: '', interrogatoireCible: '',
      examenCliniqueCible: `• Localisation, taille, profondeur
• Exploration systématique (tendons, nerfs, vaisseaux)
• Testing tendineux (flexion/extension)
• Sensibilité distale (nerfs)
• Pouls distaux
• Recherche de corps étranger
• Mobilité articulaire si plaie péri-articulaire`,
      bilanPremiereIntention: `• Radio si suspicion de corps étranger
• Statut vaccinal antitétanique (SAT-VAT)
• ± Bilan pré-opératoire si chirurgie nécessaire`,
      strategieDiagnostique: '', principesTraitement: '', surveillance: '', educationPatient: '',
      procedure: `1. Anesthésie locale (lidocaïne sans adrénaline aux extrémités)
2. Lavage abondant sérum physiologique
3. Parage des berges dévitalisées
4. Exploration complète (fond de la plaie)
5. Suture plan par plan si propre
6. Pansement stérile
7. SAT-VAT selon statut vaccinal`,
      reflexesECOS: [
        'Toujours vérifier le statut antitétanique',
        'Explorer avant de suturer',
        'Testing tendineux systématique (main ++)',
        'Pas d\'adrénaline aux extrémités',
      ],
      piegesFrequents: [
        'Suturer sans explorer',
        'Oublier le SAT-VAT',
        'Ne pas tester les tendons',
        'Lidocaïne adrénalinée sur un doigt',
      ],
      phrasesCles: [
        '"Je vais d\'abord explorer la plaie avant de la suturer."',
        '"Êtes-vous à jour de votre vaccination contre le tétanos ?"',
        '"Pouvez-vous plier et étendre vos doigts un par un ?"',
      ],
      aNeJamaisOublier: ['SAT-VAT', 'Exploration avant suture', 'Testing tendineux'],
      domainesECOS: ['Procédure / Examen clinique et paraclinique', 'Examen clinique'],
      specialites: ['Chirurgie', 'Médecine d\'urgence'],
      itemsR2C: [330],
      difficulte: 2,
      tombabilite: 'moyenne',
      scenariosExemples: [],
    }),

    // ─── SDD 306 — Dépistage des cancers ───
    sdd({
      numero: 306,
      titre: 'Dépistage des cancers',
      famille: 'IV',
      familleLabel: 'Prévention',
      tags: ['dépistage', 'cancer', 'mammographie', 'frottis', 'coloscopie', 'PSA'],
      abreviations: ['FCU', 'CCR', 'HPV'],
      synonymes: ['screening', 'prévention secondaire'],
      termesAssocies: ['sein', 'col utérin', 'côlon', 'poumon', 'prostate'],
      resumeRapide: 'Dépistages organisés en France : cancer du sein (mammographie 50-74 ans / 2 ans), cancer colorectal (test immunologique 50-74 ans / 2 ans), cancer du col (frottis/HPV 25-65 ans / 3-5 ans). Connaître les modalités et la population cible.',
      definition: 'Le dépistage vise à détecter un cancer à un stade précoce, asymptomatique, pour améliorer le pronostic. Il peut être organisé (population cible) ou individuel (terrain à risque).',
      etiologiesPrincipales: '', signesGravite: '', interrogatoireCible: '',
      examenCliniqueCible: '', bilanPremiereIntention: '',
      strategieDiagnostique: '', principesTraitement: '', surveillance: '',
      educationPatient: `**Cancer du sein** :
• Mammographie bilatérale / 2 ans, 50-74 ans
• Autopalpation mensuelle (en complément, pas en remplacement)
• Haut risque (BRCA) : IRM + mammographie dès 30 ans

**Cancer colorectal** :
• Test immunologique fécal / 2 ans, 50-74 ans
• Si test + → coloscopie
• Haut risque (ATCD familiaux) : coloscopie directe

**Cancer du col utérin** :
• 25-30 ans : cytologie / 3 ans
• 30-65 ans : test HPV / 5 ans
• Vaccination HPV (filles ET garçons, 11-14 ans + rattrapage)

**Cancer du poumon** :
• Pas de dépistage organisé en France (en cours d'évaluation)
• Scanner low-dose discuté si gros fumeur`,
      reflexesECOS: [
        'Connaître les 3 dépistages organisés et leurs modalités',
        'Savoir adapter le dépistage au niveau de risque',
        'Vaccination HPV = prévention primaire du col',
      ],
      piegesFrequents: [
        'Confondre dépistage organisé et individuel',
        'Oublier que le test HPV remplace le frottis après 30 ans',
        'Ne pas proposer la coloscopie si ATCD familiaux',
      ],
      phrasesCles: [
        '"Avez-vous participé au dernier dépistage du cancer du sein ?"',
        '"Le test est simple, il se fait à domicile avec un kit."',
        '"La vaccination HPV protège contre le cancer du col de l\'utérus."',
      ],
      aNeJamaisOublier: ['3 dépistages organisés', 'Populations cibles', 'Vaccination HPV'],
      domainesECOS: ['Éducation et prévention', 'Annonce et information du patient'],
      specialites: ['Médecine générale', 'Gynécologie', 'Gastro-entérologie', 'Oncologie'],
      itemsR2C: [290, 291, 297],
      difficulte: 2,
      tombabilite: 'haute',
      scenariosExemples: [],
    }),

    // ─── SDD 339 — Refus de soins et opposition ───
    sdd({
      numero: 339,
      titre: 'Refus de soins, opposition et obstruction aux soins',
      famille: 'V',
      familleLabel: 'Situations diverses',
      tags: ['refus de soins', 'consentement', 'opposition', 'éthique', 'autonomie'],
      abreviations: [],
      synonymes: ['opposition aux soins', 'non-compliance', 'refus de traitement'],
      termesAssocies: ['autonomie', 'information éclairée', 'personne de confiance', 'directives anticipées'],
      resumeRapide: 'Le patient a le droit de refuser tout soin (loi Kouchner 2002). Le médecin doit : informer clairement des risques, s\'assurer de la compréhension, réitérer l\'information, tracer dans le dossier, proposer un accompagnement alternatif. Ne jamais imposer un soin (sauf urgence vitale + patient incapable de consentir).',
      definition: 'Le refus de soins est un droit fondamental du patient, inscrit dans la loi du 4 mars 2002. Le médecin doit respecter ce droit tout en s\'assurant que le patient est correctement informé des conséquences.',
      etiologiesPrincipales: '', signesGravite: '', interrogatoireCible: '',
      examenCliniqueCible: '', bilanPremiereIntention: '',
      strategieDiagnostique: '', principesTraitement: '', surveillance: '',
      educationPatient: '',
      annonce: `**Étapes face au refus** :
1. Écouter les raisons du refus (sans jugement)
2. Informer clairement des risques et conséquences
3. S'assurer de la compréhension (reformulation)
4. Proposer des alternatives thérapeutiques
5. Réitérer l'information (pas de pression)
6. Proposer un délai de réflexion
7. Tracer dans le dossier : information donnée, refus exprimé, risques expliqués
8. Rester disponible, ne pas rompre la relation

**Cas particuliers** :
• Mineur : les parents décident, mais avis du mineur selon maturité
• Urgence vitale + patient inconscient → soins sans consentement
• Personne sous tutelle → tuteur décide avec le médecin`,
      reflexesECOS: [
        'Écouter AVANT d\'argumenter',
        'Informer des risques sans menacer',
        'Tracer dans le dossier médical',
        'Ne jamais rompre la relation de soins',
        'Proposer un délai de réflexion',
      ],
      piegesFrequents: [
        'Essayer de convaincre par la peur',
        'Oublier de tracer le refus dans le dossier',
        'Ne pas explorer les raisons du refus',
        'Imposer un soin malgré le refus',
      ],
      phrasesCles: [
        '"Je comprends votre décision et je la respecte."',
        '"Pouvez-vous m\'expliquer ce qui vous inquiète ?"',
        '"Je souhaite m\'assurer que vous avez bien compris les risques."',
        '"Je reste disponible si vous changez d\'avis."',
        '"Je vais noter dans votre dossier que je vous ai informé des risques."',
      ],
      aNeJamaisOublier: ['Respecter l\'autonomie du patient', 'Tracer dans le dossier', 'Ne pas rompre la relation'],
      domainesECOS: ['Annonce et information du patient', 'Communication interprofessionnelle'],
      specialites: ['Toutes spécialités', 'Éthique médicale'],
      itemsR2C: [8, 9],
      difficulte: 3,
      tombabilite: 'haute',
      scenariosExemples: [scenario({
        id: 'sdd339-s1', titre: 'Refus de transfusion (Témoin de Jéhovah)',
        sddPrincipale: 339,
        domainePrincipal: 'Annonce et information du patient',
        domaineSecondaire: 'Communication interprofessionnelle',
        consigneEtudiant: 'Mme Duval, 45 ans, Témoin de Jéhovah, est hospitalisée pour une anémie sévère (Hb 5 g/dL) post-opératoire. Elle refuse la transfusion sanguine. Gérez cette situation.',
        specialite: 'Éthique médicale', difficulte: 4, tags: ['refus', 'transfusion', 'éthique'],
        grilleEvaluation: [
          { description: 'Écoute les raisons du refus', points: 3, section: 'communication', obligatoire: true },
          { description: 'Informe des risques vitaux', points: 3, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Propose des alternatives (EPO, fer IV)', points: 2, section: 'aptitudes_cliniques', obligatoire: false },
          { description: 'Respecte la décision', points: 2, section: 'communication', obligatoire: true },
          { description: 'Trace dans le dossier', points: 2, section: 'aptitudes_cliniques', obligatoire: true },
          { description: 'Attitude empathique, non jugeante', points: 3, section: 'communication', obligatoire: true },
        ],
        correctionDetaillee: 'Écouter, informer des risques (décès possible), proposer alternatives (EPO, fer IV, acide tranexamique). Respecter le refus si patient compétent. Tracer. Réévaluer régulièrement.',
      })],
    }),
  ];
}
