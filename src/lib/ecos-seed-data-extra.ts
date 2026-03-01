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

export function buildAdditionalSddData(): FicheSDD[] {
  return [
    // ═══════════════════════════════════════════
    // FAMILLE I — Symptômes et signes cliniques
    // ═══════════════════════════════════════════

    sdd({
      numero: 161,
      titre: 'Douleur thoracique',
      tags: ['douleur', 'thorax', 'angor', 'stable', 'chronique'],
      abreviations: ['ECG', 'EE'],
      resumeRapide: 'Angor stable = douleur thoracique d\'effort, reproductible, cédant au repos/trinitrine. Bilan : ECG repos + épreuve d\'effort. Traitement : BB + statine + aspirine + contrôle FRCV.',
      interrogatoireCible: `• Type constrictif, rétrosternal, irradiation bras gauche/mâchoire
• Effort déclenchant, durée < 15 min, repos soulageant
• FRCV : tabac, HTA, diabète, dyslipidémie, hérédité
• Capacité fonctionnelle (nombre d'étages)`,
      reflexesECOS: ['Différencier angor stable vs SCA', 'FRCV systématiques', 'Épreuve d\'effort si angor stable', 'Trinitrine sublinguale d\'épreuve'],
      piegesFrequents: ['Confondre angor stable et SCA', 'Oublier les FRCV', 'Ne pas prescrire d\'épreuve d\'effort'],
      phrasesCles: ['"La douleur survient-elle toujours à l\'effort ?"', '"Combien d\'étages pouvez-vous monter ?"'],
      aNeJamaisOublier: ['FRCV', 'ECG de repos', 'Épreuve d\'effort'],
      domainesECOS: ['Entretien / Interrogatoire', 'Stratégie diagnostique'],
      specialites: ['Cardiologie'],
      difficulte: 2, tombabilite: 'moyenne',
      scenariosExemples: [scenario({ id: 'sdd161-s2', titre: 'Angor d\'effort chez un patient de 60 ans', sddPrincipale: 161, consigneEtudiant: 'M. Bernard, 60 ans, consulte pour douleur thoracique à l\'effort depuis 3 mois. Interrogez-le et proposez une stratégie diagnostique.', correctionDetaillee: 'Interroger FRCV, caractériser la douleur, ECG repos, épreuve d\'effort, traitement de fond.', grilleEvaluation: [{ description: 'Caractérise la douleur', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Recherche les FRCV', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Prescrit épreuve d\'effort', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Communication adaptée', points: 2, section: 'communication', obligatoire: false }] })],
    }),

    sdd({
      numero: 54,
      titre: 'Oedème localisé ou diffus',
      tags: ['œdème', 'OMI', 'insuffisance cardiaque', 'TVP', 'syndrome néphrotique'],
      abreviations: ['IC', 'TVP', 'BNP', 'EPP'],
      resumeRapide: 'OMI = bilatéral (IC, cirrhose, néphrotique, médicaments) vs unilatéral (TVP, érysipèle, compression). Bilan : BNP, albuminémie, bilan rénal, écho-doppler veineux si unilatéral.',
      interrogatoireCible: `• Uni ou bilatéral ? Depuis quand ?
• Prend-il le godet ? Douloureux ?
• Dyspnée associée (IC) ? Prise de poids ?
• ATCD : IC, cirrhose, néphropathie, cancer
• Médicaments : inhibiteurs calciques, corticoïdes`,
      reflexesECOS: ['OMI unilatéral douloureux = TVP jusqu\'à preuve du contraire', 'BNP si suspicion IC', 'Albuminémie si bilatéral blanc mou'],
      piegesFrequents: ['Ne pas évoquer la TVP si unilatéral', 'Oublier les causes médicamenteuses'],
      phrasesCles: ['"L\'œdème est-il plus marqué d\'un côté ?"', '"Avez-vous pris du poids récemment ?"'],
      aNeJamaisOublier: ['Écho-doppler si unilatéral', 'BNP si IC suspectée'],
      domainesECOS: ['Entretien / Interrogatoire', 'Stratégie diagnostique'],
      specialites: ['Médecine interne', 'Cardiologie'],
      difficulte: 2, tombabilite: 'moyenne',
    }),

    sdd({
      numero: 138,
      titre: 'Anomalie de la vision',
      tags: ['baisse acuité visuelle', 'BAV', 'œil rouge', 'diplopie', 'OACR', 'OVCR'],
      abreviations: ['BAV', 'OACR', 'OVCR', 'DMLA', 'GFA'],
      resumeRapide: 'BAV brutale = urgence ophtalmologique : OACR (indolore, fond d\'œil blanc), OVCR, décollement de rétine, GFA (œil rouge douloureux, semi-mydriase). BAV progressive = cataracte, DMLA, glaucome chronique.',
      signesGravite: `• BAV brutale unilatérale indolore → OACR/OVCR/DR
• Œil rouge douloureux + BAV + semi-mydriase → GFA (urgence)
• Douleur oculaire + photophobie → uvéite, kératite`,
      reflexesECOS: ['BAV brutale = urgence ophtalmo', 'Œil rouge douloureux + BAV = GFA', 'OACR = embolie → bilan cardio-vasculaire'],
      piegesFrequents: ['Confondre GFA et conjonctivite', 'Oublier le bilan vasculaire après une OACR'],
      phrasesCles: ['"Depuis quand avez-vous perdu la vue ?"', '"C\'est brutal ou progressif ?"'],
      aNeJamaisOublier: ['BAV brutale = urgence', 'GFA = semi-mydriase aréflexique'],
      domainesECOS: ['Stratégie diagnostique', 'Urgence vitale'],
      specialites: ['Ophtalmologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 71,
      titre: 'Douleur d\'un membre',
      tags: ['ischémie aiguë', 'TVP', 'artériopathie', 'douleur membre', 'AOMI'],
      abreviations: ['AOMI', 'IPS', 'TVP'],
      resumeRapide: 'Douleur du membre = éliminer ischémie aiguë (6P : Pain, Pâleur, Pouls absent, Paralysie, Paresthésie, Perishing cold) et TVP (score de Wells). AOMI = claudication intermittente, IPS < 0.9.',
      signesGravite: `• Ischémie aiguë : membre froid, pâle, impotent, abolition des pouls
• TVP proximale → risque d'EP
• Syndrome des loges (post-traumatique)`,
      reflexesECOS: ['Palper tous les pouls', 'Score de Wells si suspicion TVP', 'Ischémie aiguë = urgence vasculaire absolue'],
      piegesFrequents: ['Ne pas palper les pouls', 'Oublier le syndrome des loges'],
      phrasesCles: ['"Je vais palper vos pouls aux deux jambes."'],
      aNeJamaisOublier: ['Pouls périphériques', '6P de l\'ischémie aiguë'],
      domainesECOS: ['Examen clinique', 'Urgence vitale'],
      specialites: ['Chirurgie vasculaire', 'Médecine d\'urgence'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 47,
      titre: 'Ictère',
      tags: ['ictère', 'jaunisse', 'bilirubine', 'cholestase', 'hépatite', 'lithiase'],
      abreviations: ['BL', 'BC', 'GGT', 'PAL', 'ALAT', 'ASAT'],
      resumeRapide: 'Ictère = bilirubine > 50 µmol/L. Ictère à bilirubine conjuguée : cholestase (obstruction : lithiase, cancer pancréas) ou hépatocellulaire (hépatite virale, alcool, médicaments). Bilirubine libre : hémolyse.',
      interrogatoireCible: `• Date d'apparition, prurit associé
• Selles décolorées, urines foncées → cholestase
• Alcool, médicaments hépatotoxiques
• Voyage, conduites à risque (hépatites virales)
• ATCD lithiase biliaire, cancer`,
      bilanPremiereIntention: `• Bilirubine totale et conjuguée
• Transaminases ALAT/ASAT
• GGT, PAL (cholestase)
• NFS + réticulocytes + haptoglobine (hémolyse)
• TP/INR (insuffisance hépatique)
• Échographie hépatobiliaire (1ère intention)
• Sérologies hépatites A, B, C`,
      reflexesECOS: ['Échographie hépatobiliaire en 1ère intention', 'Distinguer conjugué vs libre', 'Prurit + selles décolorées = cholestase'],
      piegesFrequents: ['Oublier l\'échographie', 'Ne pas doser la bilirubine conjuguée et libre', 'Oublier les sérologies virales'],
      phrasesCles: ['"Vos selles sont-elles décolorées ?"', '"Avez-vous des démangeaisons ?"'],
      aNeJamaisOublier: ['Bilirubine conjuguée vs libre', 'Écho hépatobiliaire', 'TP/INR'],
      domainesECOS: ['Stratégie diagnostique', 'Entretien / Interrogatoire'],
      specialites: ['Hépato-gastro-entérologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 119,
      titre: 'Confusion mentale / désorientation',
      tags: ['confusion', 'délirium', 'agitation', 'désorientation', 'syndrome confusionnel'],
      abreviations: ['CAM', 'DTS'],
      resumeRapide: 'Confusion = trouble de la vigilance + désorientation temporo-spatiale, d\'installation aiguë. Toujours chercher une cause organique : infection, métabolique, iatrogénie, rétention urinaire, fécalome, douleur. Globe vésical et TR systématiques chez le sujet âgé.',
      interrogatoireCible: `• Début brutal = vasculaire ; subaigu = infectieux/métabolique
• Fluctuation dans la journée (typique)
• Médicaments introduits récemment (BZD, anticholinergiques)
• Chute récente → HSD
• Constipation, rétention urinaire
• État cognitif antérieur (démence sous-jacente ?)`,
      examenCliniqueCible: `• Glasgow, orientation temporo-spatiale
• Recherche globe vésical (bladder scan)
• TR (fécalome)
• Constantes complètes (fièvre → infection)
• Examen neurologique (déficit focal → AVC)
• Recherche douleur (EVS si non communicant)`,
      bilanPremiereIntention: `• Glycémie capillaire
• NFS, CRP, ionogramme, créatinine, calcémie
• BU ± ECBU
• TSH
• Scanner cérébral si signes focaux ou anticoagulants
• ECG`,
      reflexesECOS: ['Globe vésical + TR systématiques chez le sujet âgé', 'Lister tous les médicaments', 'Glycémie capillaire immédiate', 'Scanner si anticoagulants ou signes focaux'],
      piegesFrequents: ['Oublier le globe vésical', 'Ne pas rechercher le fécalome', 'Attribuer à la démence sans chercher une cause aiguë', 'Oublier l\'hypoglycémie'],
      phrasesCles: ['"Quel jour sommes-nous ?"', '"Je vais vérifier s\'il n\'y a pas un globe vésical."', '"Quels médicaments ont été introduits récemment ?"'],
      aNeJamaisOublier: ['Globe vésical', 'Fécalome (TR)', 'Glycémie', 'Iatrogénie'],
      domainesECOS: ['Examen clinique', 'Stratégie diagnostique'],
      specialites: ['Gériatrie', 'Médecine d\'urgence', 'Neurologie'],
      difficulte: 3, tombabilite: 'haute',
      scenariosExemples: [scenario({ id: 'sdd119-s1', titre: 'Confusion chez un patient âgé hospitalisé', sddPrincipale: 119, consigneEtudiant: 'M. Moreau, 82 ans, hospitalisé pour pneumopathie, est trouvé confus et agité à 3h du matin. Il arrache sa perfusion. Prenez en charge cette situation.', correctionDetaillee: 'Évaluer Glasgow, constantes, globe vésical, fécalome, glycémie, iatrogénie. Rassurer, lumière tamisée, pas de contention physique en 1ère intention.', grilleEvaluation: [{ description: 'Prend les constantes', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Recherche globe vésical', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Vérifie la glycémie', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Revoit les médicaments', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Approche non pharmacologique d\'abord', points: 3, section: 'communication', obligatoire: true }] })],
    }),

    sdd({
      numero: 64,
      titre: 'Vertiges',
      tags: ['vertige', 'VPPB', 'névrite vestibulaire', 'Ménière', 'nystagmus', 'AVC'],
      abreviations: ['VPPB', 'HIT', 'HINTS'],
      resumeRapide: 'Vertige = éliminer une cause centrale (AVC fosse postérieure). HINTS au lit : Head Impulse normal + Nystagmus direction-changing + Test of Skew positif = central. VPPB = vertige positionnel bref, Dix-Hallpike positif, manœuvre d\'Epley.',
      signesGravite: `• Signes neurologiques associés (diplopie, dysarthrie, ataxie) → AVC
• Nystagmus multidirectionnel → central
• HIT normal + vertige = suspect central
• Surdité brutale unilatérale`,
      reflexesECOS: ['HINTS pour différencier central vs périphérique', 'Dix-Hallpike si suspicion VPPB', 'Scanner/IRM si doute central'],
      piegesFrequents: ['Confondre VPPB et AVC vertébro-basilaire', 'Oublier le HINTS', 'Ne pas rechercher de surdité'],
      phrasesCles: ['"Le vertige dure quelques secondes ou plusieurs heures ?"', '"Je vais tester vos yeux en tournant votre tête."'],
      aNeJamaisOublier: ['HINTS', 'Examen neurologique', 'Recherche surdité'],
      domainesECOS: ['Examen clinique', 'Stratégie diagnostique'],
      specialites: ['ORL', 'Neurologie', 'Médecine d\'urgence'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 16,
      titre: 'Adénopathies uniques ou multiples',
      tags: ['adénopathie', 'ganglion', 'lymphome', 'métastase', 'ADP'],
      abreviations: ['ADP', 'NFS', 'LDH'],
      resumeRapide: 'ADP = chercher une cause infectieuse (locale/générale), inflammatoire ou tumorale (lymphome, métastase). ADP > 2 cm, dure, fixée, sus-claviculaire = suspect. Biopsie-exérèse si > 3 sem sans explication.',
      interrogatoireCible: `• Durée d'évolution, évolutivité
• Signes généraux : AEG, fièvre, sueurs nocturnes (lymphome)
• Foyer infectieux local (ORL, dentaire, cutané)
• Profession, animaux (griffure de chat)
• Voyage (tuberculose, leishmaniose)`,
      reflexesECOS: ['ADP sus-claviculaire = toujours pathologique', 'Signes généraux = hémopathie', 'Biopsie-exérèse (pas de cytoponction seule)'],
      piegesFrequents: ['Rassurer trop vite sur une ADP persistante', 'Oublier Troisier (sus-claviculaire gauche = cancer digestif)'],
      phrasesCles: ['"Depuis combien de temps avez-vous remarqué ce ganglion ?"', '"Avez-vous perdu du poids récemment ?"'],
      aNeJamaisOublier: ['ADP sus-claviculaire gauche = Troisier', 'Biopsie si > 3 semaines'],
      domainesECOS: ['Entretien / Interrogatoire', 'Stratégie diagnostique'],
      specialites: ['Hématologie', 'Médecine interne'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 121,
      titre: 'Déficit neurologique sensitif et/ou moteur',
      tags: ['déficit neurologique', 'AVC', 'hémiplégie', 'parésie', 'NIHSS', 'thrombolyse'],
      abreviations: ['AVC', 'AIT', 'NIHSS', 'IRM'],
      resumeRapide: 'Déficit neurologique brutal = AVC jusqu\'à preuve du contraire. Course contre la montre : IRM (ou scanner) en urgence, thrombolyse IV si < 4h30, thrombectomie si < 6h (voire 24h si mismatch). NIHSS pour quantifier.',
      signesGravite: `• Troubles de conscience (Glasgow < 8)
• Déficit massif (hémiplégie complète)
• Déviation du regard
• Troubles de la déglutition
• NIHSS > 25`,
      interrogatoireCible: `• Heure exacte de début (ou dernière fois vu normal)
• Mode d'installation : brutal = vasculaire
• Déficit : moteur, sensitif, langage, vision
• ATCD : ACFA, HTA, diabète, carotides`,
      bilanPremiereIntention: `• IRM cérébrale en urgence (séquence diffusion)
• À défaut : scanner cérébral sans injection
• NFS, TP, INR, glycémie, ionogramme
• ECG (ACFA ?)
• Score NIHSS`,
      urgenceVitale: `**AVC ischémique < 4h30** :
1. Alerte neuro-vasculaire (UNV)
2. IRM en urgence
3. Thrombolyse IV (altéplase) si pas de CI
4. ± Thrombectomie mécanique si occlusion gros vaisseau
5. Monitoring PA, glycémie
6. Pas d'antihypertenseur sauf si > 220/120 (ou > 185/110 si thrombolyse)`,
      reflexesECOS: ['Heure de début = information cruciale', 'IRM diffusion en urgence', 'NIHSS systématique', 'Thrombolyse < 4h30, thrombectomie < 6h'],
      piegesFrequents: ['Ne pas noter l\'heure de début', 'Faire baisser la PA trop vite', 'Oublier la glycémie (AVC = différentiel d\'hypoglycémie)'],
      phrasesCles: ['"À quelle heure exactement les symptômes ont-ils commencé ?"', '"Je vais réaliser le score NIHSS."'],
      aNeJamaisOublier: ['Heure de début', 'IRM en urgence', 'NIHSS', 'Glycémie (différentiel)'],
      domainesECOS: ['Urgence vitale', 'Examen clinique', 'Stratégie diagnostique'],
      specialites: ['Neurologie', 'Médecine d\'urgence'],
      itemsR2C: [335, 336],
      difficulte: 4, tombabilite: 'haute',
      scenariosExemples: [scenario({ id: 'sdd121-s1', titre: 'AVC ischémique aigu', sddPrincipale: 121, domainePrincipal: 'Urgence vitale', consigneEtudiant: 'Mme Petit, 72 ans, ACFA connue, présente une hémiplégie droite brutale avec aphasie depuis 1h30. Prenez en charge cette urgence.', correctionDetaillee: 'Alerte UNV, NIHSS, IRM diffusion, thrombolyse IV si pas de CI, monitoring, pas d\'antihypertenseur sauf seuils.', grilleEvaluation: [{ description: 'Note l\'heure de début', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Alerte neuro-vasculaire', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'NIHSS', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Prescrit IRM en urgence', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Évoque la thrombolyse', points: 3, section: 'aptitudes_cliniques', obligatoire: true }] })],
    }),

    sdd({
      numero: 36,
      titre: 'Douleur de la région lombaire',
      tags: ['lombalgie', 'sciatique', 'cruralgie', 'hernie discale', 'canal lombaire étroit'],
      abreviations: ['IRM', 'EMG'],
      resumeRapide: 'Lombalgie = rechercher les drapeaux rouges (syndrome de la queue de cheval, fracture, infection, tumeur). Sciatique L5 ou S1 par hernie discale : repos relatif, antalgiques, IRM si > 6 semaines ou drapeau rouge.',
      signesGravite: `• Syndrome de la queue de cheval (troubles sphinctériens, anesthésie en selle) → IRM + chirurgie urgente
• Fracture vertébrale (ostéoporose, traumatisme)
• Spondylodiscite (fièvre + lombalgie)
• Compression médullaire / radiculaire sévère`,
      reflexesECOS: ['Drapeaux rouges systématiques', 'Syndrome de la queue de cheval = IRM en urgence', 'Pas d\'imagerie avant 6 semaines si lombalgie commune'],
      piegesFrequents: ['Prescrire une IRM trop tôt dans la lombalgie commune', 'Oublier le syndrome de la queue de cheval', 'Ne pas rechercher les troubles sphinctériens'],
      phrasesCles: ['"Avez-vous des difficultés à uriner ou des fuites ?"', '"Ressentez-vous un engourdissement entre les jambes ?"'],
      aNeJamaisOublier: ['Troubles sphinctériens', 'Anesthésie en selle', 'Drapeaux rouges'],
      domainesECOS: ['Entretien / Interrogatoire', 'Examen clinique', 'Stratégie diagnostique'],
      specialites: ['Rhumatologie', 'Médecine générale', 'Neurochirurgie'],
      difficulte: 2, tombabilite: 'haute',
    }),

    sdd({
      numero: 97,
      titre: 'Rétention aiguë d\'urines',
      tags: ['dysurie', 'rétention urinaire', 'globe vésical', 'incontinence', 'HBP'],
      abreviations: ['RAU', 'HBP', 'PSA', 'BU'],
      resumeRapide: 'Rétention aiguë d\'urine = globe vésical = sondage urinaire en urgence. Causes : HBP (homme > 50 ans), iatrogénie (anticholinergiques, morphiniques), neurologique. Rechercher le résidu post-mictionnel.',
      reflexesECOS: ['Globe vésical = sondage en urgence', 'TR systématique chez l\'homme', 'Rechercher iatrogénie', 'BU systématique'],
      piegesFrequents: ['Oublier le globe vésical devant une agitation', 'Ne pas faire de TR', 'Oublier les médicaments anticholinergiques'],
      phrasesCles: ['"Avez-vous pu uriner aujourd\'hui ?"', '"Je vais palper votre abdomen pour chercher un globe vésical."'],
      aNeJamaisOublier: ['Palpation sus-pubienne', 'Sondage si globe', 'TR'],
      domainesECOS: ['Examen clinique', 'Stratégie pertinente de prise en charge'],
      specialites: ['Urologie', 'Gériatrie'],
      difficulte: 2, tombabilite: 'moyenne',
    }),

    sdd({
      numero: 165,
      titre: 'Palpitations',
      tags: ['palpitations', 'tachycardie', 'ACFA', 'flutter', 'TSV', 'WPW'],
      abreviations: ['ACFA', 'FA', 'TSV', 'TV', 'ECG'],
      resumeRapide: 'Palpitations = ECG pendant la crise si possible. Éliminer un trouble du rythme grave (TV, FA rapide, WPW). Bilan : ECG 12 dérivations, Holter 24h, TSH, ionogramme. FA = anticoagulation selon CHA2DS2-VASc.',
      signesGravite: `• Syncope associée (TV ?)
• Douleur thoracique (SCA ?)
• Dyspnée (IC décompensée)
• Instabilité hémodynamique`,
      reflexesECOS: ['ECG per-critique si possible', 'Holter 24h si ECG normal', 'TSH systématique', 'CHA2DS2-VASc si FA'],
      piegesFrequents: ['Se rassurer sur un ECG post-critique normal', 'Oublier la TSH', 'Ne pas anticoaguler une FA'],
      phrasesCles: ['"Les palpitations sont-elles régulières ou irrégulières ?"', '"Avez-vous perdu connaissance ?"'],
      aNeJamaisOublier: ['ECG', 'TSH', 'Score CHA2DS2-VASc si FA'],
      domainesECOS: ['Stratégie diagnostique', 'Examen clinique'],
      specialites: ['Cardiologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 45,
      titre: 'Hypothermie',
      tags: ['hypothermie', 'température basse', 'réchauffement', 'T° < 35°C'],
      abreviations: [],
      resumeRapide: 'Hypothermie = T° < 35°C. Légère 32-35°C, modérée 28-32°C, sévère < 28°C (risque FV). Causes : exposition, endocrinien (hypothyroïdie), sepsis, intoxication. Réchauffement passif (couverture) ou actif (perfusion tiède, couverture chauffante).',
      reflexesECOS: ['ECG systématique (onde J d\'Osborn)', 'Réchauffement progressif', 'Traiter la cause'],
      piegesFrequents: ['Déclarer le décès trop vite (pas mort tant que pas réchauffé)', 'Réchauffement trop rapide (risque FV)'],
      phrasesCles: ['"On ne déclare pas le décès d\'un patient hypotherme avant de l\'avoir réchauffé."'],
      aNeJamaisOublier: ['T° rectale', 'ECG', 'Réchauffement progressif'],
      domainesECOS: ['Urgence vitale', 'Stratégie pertinente de prise en charge'],
      specialites: ['Médecine d\'urgence', 'Réanimation'],
      difficulte: 3, tombabilite: 'basse',
    }),

    sdd({
      numero: 160,
      titre: 'Détresse respiratoire aiguë du nourrisson et de l\'enfant',
      tags: ['détresse respiratoire', 'bronchiolite', 'laryngite', 'asthme enfant', 'nourrisson'],
      abreviations: ['FR', 'SpO2', 'DRA'],
      resumeRapide: 'DRA de l\'enfant : évaluer signes de lutte (tirage, BAN, balancement), FR adaptée à l\'âge, SpO2. Causes fréquentes : bronchiolite (< 1 an, VRS), laryngite (stridor, dysphonie), asthme, corps étranger inhalé.',
      signesGravite: `• FR > normes pour l'âge + signes de lutte
• SpO2 < 92%
• Difficultés alimentaires (< 50% des apports)
• Apnées
• Troubles de conscience
• Cyanose`,
      reflexesECOS: ['FR et SpO2 adaptées à l\'âge', 'Corps étranger = urgence si début brutal', 'Pas de radio cervicale en inspiration si suspicion épiglottite'],
      piegesFrequents: ['Utiliser les normes adultes de FR pour l\'enfant', 'Oublier le corps étranger devant un syndrome de pénétration'],
      phrasesCles: ['"L\'enfant mange-t-il normalement ?"', '"Y a-t-il eu un épisode de suffocation brutal (syndrome de pénétration) ?"'],
      aNeJamaisOublier: ['Normes de FR par âge', 'Corps étranger', 'Alimentation'],
      domainesECOS: ['Examen clinique', 'Urgence vitale'],
      specialites: ['Pédiatrie', 'Médecine d\'urgence'],
      difficulte: 3, tombabilite: 'haute',
    }),

    // ═══════════════════════════════════════════
    // FAMILLE II — Données paracliniques
    // ═══════════════════════════════════════════

    sdd({
      numero: 217,
      titre: 'Baisse de l\'hémoglobine',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['anémie', 'NFS', 'hémoglobine', 'VGM', 'réticulocytes', 'carence martiale'],
      abreviations: ['NFS', 'VGM', 'CCMH', 'ferritine', 'B12'],
      resumeRapide: 'Anémie = Hb < 13 g/dL (H) ou < 12 g/dL (F). Raisonnement par le VGM : microcytaire (carence fer, thalassémie), normocytaire (inflammation, IRC, hémolyse), macrocytaire (B12/folates, alcool, hypothyroïdie). Réticulocytes : régénérative vs arégénérative.',
      bilanPremiereIntention: `• NFS + réticulocytes
• Ferritine, CST (carence martiale)
• CRP (anémie inflammatoire)
• Créatinine (IRC)
• Si macrocytaire : B12, folates, TSH
• Si régénérative : bilirubine, LDH, haptoglobine (hémolyse ?)
• Frottis sanguin`,
      reflexesECOS: ['VGM pour orienter', 'Réticulocytes pour régénérative vs arégénérative', 'Ferritine = carence martiale (1ère cause)', 'Rechercher la cause (cancer digestif si carence fer chez l\'homme)'],
      piegesFrequents: ['Supplémenter en fer sans chercher la cause', 'Oublier les réticulocytes', 'Ne pas évoquer un cancer digestif devant une carence martiale'],
      phrasesCles: ['"Une anémie ferriprive chez un homme impose de rechercher un saignement digestif."'],
      aNeJamaisOublier: ['VGM', 'Réticulocytes', 'Ferritine', 'Recherche étiologique'],
      domainesECOS: ['Stratégie diagnostique', 'Synthèse des résultats d\'examens paracliniques'],
      specialites: ['Hématologie', 'Médecine interne'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 206,
      titre: 'Élévation des transaminases sans cholestase',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['cytolyse', 'cholestase', 'transaminases', 'GGT', 'PAL', 'foie'],
      abreviations: ['ALAT', 'ASAT', 'GGT', 'PAL', 'TP'],
      resumeRapide: 'Cytolyse = ALAT/ASAT élevées (hépatocellulaire). Cholestase = GGT + PAL élevées (obstruction). Insuffisance hépatocellulaire = TP bas + facteur V bas. Étiologies : alcool (ASAT > ALAT), virus, médicaments, auto-immun, stéatose.',
      reflexesECOS: ['ALAT > ASAT = viral/toxique ; ASAT > ALAT = alcool', 'TP = gravité (insuffisance hépatique)', 'Échographie hépatique systématique'],
      piegesFrequents: ['Oublier le TP (gravité)', 'Ne pas évoquer la cause médicamenteuse', 'Confondre cytolyse et cholestase'],
      aNeJamaisOublier: ['TP/INR', 'Échographie', 'Sérologies virales'],
      domainesECOS: ['Synthèse des résultats d\'examens paracliniques', 'Stratégie diagnostique'],
      specialites: ['Hépato-gastro-entérologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 201,
      titre: 'Dyskaliémie',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['kaliémie', 'hyperkaliémie', 'hypokaliémie', 'potassium', 'ECG'],
      abreviations: ['K+', 'ECG'],
      resumeRapide: 'Hyperkaliémie > 5.5 mmol/L : urgence si > 6.5 ou signes ECG (ondes T amples, QRS larges). Traitement : gluconate de calcium IV, insuline-glucose, kayexalate. Hypokaliémie < 3.5 mmol/L : risque de TdR, supplémentation K+.',
      urgenceVitale: `**Hyperkaliémie sévère (K+ > 6.5 ou signes ECG)** :
1. ECG immédiat (ondes T pointues → élargissement QRS → FV)
2. Gluconate de calcium 10% IV (stabilise la membrane)
3. Insuline 10 UI + G30 (fait entrer le K+ dans les cellules)
4. Salbutamol nébulisation
5. Kayexalate PO ou lavement
6. Arrêt IEC/ARA2/spironolactone
7. Dialyse si réfractaire`,
      reflexesECOS: ['ECG systématique si dyskaliémie', 'Gluconate de calcium en 1er si signes ECG', 'Arrêter les médicaments hyperkaliémiants'],
      piegesFrequents: ['Oublier l\'ECG', 'Ne pas arrêter les IEC/ARA2', 'Fausse hyperkaliémie (garrot, hémolyse du prélèvement)'],
      phrasesCles: ['"Je prescris un ECG en urgence pour vérifier le retentissement cardiaque."'],
      aNeJamaisOublier: ['ECG', 'Gluconate de calcium si signes ECG', 'Arrêt IEC/ARA2'],
      domainesECOS: ['Urgence vitale', 'Synthèse des résultats d\'examens paracliniques'],
      specialites: ['Néphrologie', 'Médecine d\'urgence', 'Réanimation'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 194,
      titre: 'Analyse du bilan thyroïdien',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['TSH', 'T4L', 'hypothyroïdie', 'hyperthyroïdie', 'thyroïde', 'Basedow'],
      abreviations: ['TSH', 'T4L', 'T3L'],
      resumeRapide: 'TSH élevée + T4L basse = hypothyroïdie (Hashimoto ++). TSH basse + T4L élevée = hyperthyroïdie (Basedow, nodule toxique). TSH seule en dépistage. Crise thyréotoxique = urgence vitale.',
      reflexesECOS: ['TSH en 1ère intention', 'Si TSH anormale → T4L', 'Ac anti-TPO si hypothyroïdie, Ac anti-RTSH si Basedow', 'Échographie thyroïdienne'],
      piegesFrequents: ['Doser T4L sans TSH', 'Oublier la crise thyréotoxique comme urgence', 'Ne pas adapter le traitement chez la femme enceinte'],
      aNeJamaisOublier: ['TSH d\'abord', 'Anticorps', 'Échographie'],
      domainesECOS: ['Synthèse des résultats d\'examens paracliniques', 'Stratégie diagnostique'],
      specialites: ['Endocrinologie'],
      difficulte: 2, tombabilite: 'haute',
    }),

    sdd({
      numero: 195,
      titre: 'Analyse du bilan lipidique',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['dyslipidémie', 'cholestérol', 'LDL', 'HDL', 'triglycérides', 'statine'],
      abreviations: ['LDL-c', 'HDL-c', 'TG', 'EAL'],
      resumeRapide: 'Bilan lipidique à jeun : cholestérol total, HDL, LDL, TG. Objectif de LDL selon le risque cardiovasculaire (SCORE2). Statines en 1ère intention. Régime + activité physique toujours.',
      reflexesECOS: ['Calcul du risque CV global (SCORE2)', 'Objectif LDL selon le niveau de risque', 'Statines = 1er traitement médicamenteux', 'Règles hygiéno-diététiques toujours'],
      piegesFrequents: ['Traiter le chiffre sans évaluer le risque global', 'Oublier les causes secondaires (hypothyroïdie, diabète)'],
      aNeJamaisOublier: ['Risque CV global', 'Objectif LDL personnalisé', 'RHD'],
      domainesECOS: ['Éducation et prévention', 'Stratégie pertinente de prise en charge'],
      specialites: ['Cardiologie', 'Médecine générale', 'Endocrinologie'],
      difficulte: 2, tombabilite: 'moyenne',
    }),

    sdd({
      numero: 199,
      titre: 'Créatinine augmentée',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['insuffisance rénale', 'créatinine', 'DFG', 'IRA', 'IRC', 'dialyse'],
      abreviations: ['IRA', 'IRC', 'DFG', 'MDRD', 'CKD-EPI'],
      resumeRapide: 'Créatinine élevée = insuffisance rénale. Distinguer IRA (récente, réversible) vs IRC (chronique, irréversible). IRA : pré-rénale (déshydratation), rénale (NTA, glomérulonéphrite), post-rénale (obstacle → écho). IRC : adapter médicaments, préparer EER.',
      reflexesECOS: ['Écho rénale pour distinguer IRA/IRC et chercher obstacle', 'Ionogramme complet (K+ +++)', 'Adapter les médicaments au DFG', 'Obstacle = urgence urologique'],
      piegesFrequents: ['Ne pas faire d\'écho rénale', 'Oublier de vérifier le potassium', 'Prescrire des néphrotoxiques (AINS, produit de contraste)'],
      phrasesCles: ['"Je prescris une échographie rénale pour rechercher un obstacle."'],
      aNeJamaisOublier: ['Écho rénale', 'Kaliémie', 'Adaptation posologique'],
      domainesECOS: ['Synthèse des résultats d\'examens paracliniques', 'Stratégie diagnostique'],
      specialites: ['Néphrologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 200,
      titre: 'Dyscalcémie',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['calcémie', 'hypercalcémie', 'hypocalcémie', 'PTH', 'vitamine D'],
      abreviations: ['PTH', 'Ca²+', 'ECG'],
      resumeRapide: 'Hypercalcémie > 2.6 mmol/L : 2 causes principales = hyperparathyroïdie primaire (PTH élevée) et métastases osseuses/myélome (PTH basse). Urgence si > 3.5 mmol/L : réhydratation + biphosphonates. Hypocalcémie : Chvostek, Trousseau.',
      reflexesECOS: ['ECG systématique (QT court si hyper, QT long si hypo)', 'Doser PTH pour orienter', 'Réhydratation en urgence si hypercalcémie sévère', 'Signe de Chvostek et Trousseau si hypocalcémie'],
      piegesFrequents: ['Oublier de corriger la calcémie sur l\'albumine', 'Ne pas doser la PTH'],
      aNeJamaisOublier: ['Calcémie corrigée', 'PTH', 'ECG'],
      domainesECOS: ['Synthèse des résultats d\'examens paracliniques', 'Urgence vitale'],
      specialites: ['Endocrinologie', 'Oncologie', 'Néphrologie'],
      difficulte: 3, tombabilite: 'moyenne',
    }),

    sdd({
      numero: 185,
      titre: 'Réalisation et interprétation d\'un ECG',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['ECG', 'électrocardiogramme', 'trouble du rythme', 'BAV', 'BBG', 'BBD', 'onde Q'],
      abreviations: ['ECG', 'BAV', 'BBG', 'BBD', 'FA', 'TV', 'FV'],
      resumeRapide: 'Lecture systématique de l\'ECG : fréquence, rythme (sinusal ?), axe, PR (BAV ?), QRS (large = bloc de branche ou TV), segment ST (sus/sous-décalage), QT (allongé = risque TdP). 12 dérivations, 25mm/s, 10mm/mV.',
      reflexesECOS: ['Lecture systématique en 7 étapes', 'ST+ = SCA ST+ = coronarographie en urgence', 'QRS large + tachycardie = TV jusqu\'à preuve du contraire', 'QT long = risque de torsade de pointe'],
      piegesFrequents: ['Lire l\'ECG sans méthode', 'Oublier de vérifier l\'étalonnage', 'Confondre BBG et SCA (ST+ en V1-V3 dans le BBG)'],
      phrasesCles: ['"Je vais lire l\'ECG de manière systématique."'],
      aNeJamaisOublier: ['Lecture systématique', 'Fréquence, rythme, axe, PR, QRS, ST, QT'],
      domainesECOS: ['Synthèse des résultats d\'examens paracliniques', 'Iconographie'],
      specialites: ['Cardiologie', 'Médecine d\'urgence'],
      difficulte: 4, tombabilite: 'haute',
    }),

    sdd({
      numero: 233,
      titre: 'Identifier / reconnaître les différents examens d\'imagerie',
      famille: 'II', familleLabel: 'Données paracliniques',
      tags: ['radio thorax', 'radiographie', 'opacité', 'pneumothorax', 'pleurésie', 'cardiomégalie'],
      abreviations: ['RP', 'ICT'],
      resumeRapide: 'Lecture systématique de la radio thorax : identification, technique (face, debout, inspiration), os, médiastin, cœur (ICT), hiles, parenchyme, plèvre, coupoles, parties molles. Opacité systématisée = pneumopathie, opacité de la ligne axillaire = pleurésie.',
      reflexesECOS: ['Lecture systématique', 'Vérifier l\'identification et la technique', 'Comparer aux clichés antérieurs', 'Ne pas oublier les coupoles et les parties molles'],
      piegesFrequents: ['Se focaliser sur le parenchyme en oubliant le reste', 'Oublier de vérifier la technique (face, debout, bonne inspiration)'],
      aNeJamaisOublier: ['Identification', 'Technique', 'Lecture systématique complète'],
      domainesECOS: ['Iconographie', 'Synthèse des résultats d\'examens paracliniques'],
      specialites: ['Radiologie', 'Pneumologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    // ═══════════════════════════════════════════
    // FAMILLE III — Prise en charge
    // ═══════════════════════════════════════════

    sdd({
      numero: 42,
      titre: 'Hypertension artérielle',
      famille: 'I', familleLabel: 'Symptômes et signes cliniques',
      tags: ['HTA', 'hypertension', 'pression artérielle', 'antihypertenseur', 'MAPA'],
      abreviations: ['HTA', 'PA', 'IEC', 'ARA2', 'IC', 'MAPA'],
      resumeRapide: 'HTA = PA ≥ 140/90 mmHg confirmée (MAPA ou automesure). Bilan de retentissement : rein (créatinine, BU), cœur (ECG, ETT), fond d\'œil. Traitement : RHD + monothérapie (IEC/ARA2, IC, diurétique). Objectif < 130/80 mmHg.',
      educationPatient: `• Régime hyposodé (< 6g/j)
• Activité physique régulière (30 min/j)
• Perte de poids si surpoids
• Limiter l'alcool
• Observance du traitement (pas d'arrêt brutal des BB)
• Automesure tensionnelle (règle des 3)`,
      reflexesECOS: ['Confirmation par MAPA ou automesure', 'Bilan de retentissement (rein, cœur, fond d\'œil)', 'Rechercher HTA secondaire si < 30 ans ou résistante', 'RHD toujours'],
      piegesFrequents: ['Traiter sans confirmer (mesure unique)', 'Oublier le bilan de retentissement', 'Ne pas rechercher une HTA secondaire chez le jeune'],
      phrasesCles: ['"Je vous propose de confirmer votre tension par des mesures à domicile."'],
      aNeJamaisOublier: ['Confirmation diagnostique', 'Retentissement', 'RHD'],
      domainesECOS: ['Stratégie pertinente de prise en charge', 'Éducation et prévention'],
      specialites: ['Cardiologie', 'Médecine générale'],
      difficulte: 2, tombabilite: 'haute',
      scenariosExemples: [scenario({ id: 'sdd42-s1', titre: 'Découverte fortuite d\'HTA', sddPrincipale: 42, domainePrincipal: 'Éducation et prévention', consigneEtudiant: 'M. Legrand, 52 ans, vient pour un certificat de sport. Vous découvrez une PA à 165/95 mmHg. Prenez en charge.', correctionDetaillee: 'Confirmation par automesure/MAPA, bilan de retentissement, RHD, monothérapie, objectifs, suivi.', grilleEvaluation: [{ description: 'Propose confirmation par MAPA/automesure', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Prescrit bilan de retentissement', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Explique les RHD', points: 3, section: 'communication', obligatoire: true }, { description: 'Annonce clairement le diagnostic', points: 2, section: 'communication', obligatoire: true }] })],
    }),

    sdd({
      numero: 324,
      titre: 'Modification thérapeutique du mode de vie',
      famille: 'IV', familleLabel: 'Prévention',
      tags: ['régime', 'diététique', 'nutrition', 'diabète', 'insuffisance rénale'],
      abreviations: ['IMC', 'RHD'],
      resumeRapide: 'Régime adapté à la pathologie : diabète (équilibré, IG bas), HTA (hyposodé < 6g/j), IRC (hypoprotidique, restriction K+), insuffisance cardiaque (restriction sodée + hydrique), dyslipidémie (méditerranéen), goutte (pauvre en purines).',
      reflexesECOS: ['Adapter le régime à la pathologie', 'Impliquer une diététicienne', 'Objectifs réalistes et progressifs'],
      piegesFrequents: ['Régime trop restrictif (dénutrition chez le sujet âgé)', 'Oublier la restriction potassique dans l\'IRC'],
      aNeJamaisOublier: ['Évaluation nutritionnelle préalable', 'Pas de régime restrictif chez le sujet âgé dénutri'],
      domainesECOS: ['Éducation et prévention', 'Stratégie pertinente de prise en charge'],
      specialites: ['Nutrition', 'Médecine générale'],
      difficulte: 2, tombabilite: 'moyenne',
    }),

    sdd({
      numero: 250,
      titre: 'Prescrire des antalgiques',
      famille: 'III', familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['douleur', 'antalgique', 'morphine', 'palier', 'EVA', 'titration'],
      abreviations: ['EVA', 'EN', 'PCA', 'LP', 'LI'],
      resumeRapide: 'Évaluation de la douleur (EVA/EN). Palier I : paracétamol ± AINS. Palier II : tramadol, codéine. Palier III : morphine (titration IV puis relais PO). Toujours : prévenir les effets secondaires des opioïdes (constipation, nausées).',
      principesTraitement: `**Palier I** : Paracétamol 1g/6h (max 4g/j), AINS si pas de CI
**Palier II** : Tramadol 50-100mg/6h ou codéine + paracétamol
**Palier III** : Morphine
• Titration IV : bolus 2-3mg/5min jusqu'à EVA < 3
• Relais PO : dose des 24h / 6 prises (LI) ou /2 (LP)
• Prévention systématique : laxatifs + antiémétiques
• Ordonnance sécurisée, durée max 28j

**Co-antalgiques** : néfopam, kétamine, prégabaline (douleur neuropathique)`,
      reflexesECOS: ['Évaluer la douleur (EVA) avant et après traitement', 'Prévention systématique de la constipation sous morphine', 'Ordonnance sécurisée pour les opioïdes', 'Titration morphine IV aux urgences'],
      piegesFrequents: ['Oublier les laxatifs avec la morphine', 'AINS chez l\'insuffisant rénal ou l\'ulcéreux', 'Sous-doser la morphine par crainte'],
      phrasesCles: ['"Sur une échelle de 0 à 10, comment évaluez-vous votre douleur ?"', '"Je vais vous donner un traitement contre la douleur et un laxatif pour prévenir la constipation."'],
      aNeJamaisOublier: ['EVA', 'Laxatifs avec opioïdes', 'Ordonnance sécurisée'],
      domainesECOS: ['Stratégie pertinente de prise en charge', 'Éducation et prévention'],
      specialites: ['Médecine d\'urgence', 'Médecine générale', 'Soins palliatifs'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 38,
      titre: 'État de mort apparente',
      famille: 'I', familleLabel: 'Symptômes et signes cliniques',
      tags: ['ACR', 'arrêt cardiaque', 'réanimation', 'MCE', 'défibrillation', 'adrénaline'],
      abreviations: ['ACR', 'MCE', 'DSA', 'RCP', 'RACS'],
      resumeRapide: 'ACR = inconscient + pas de respiration normale → appeler le 15, MCE 100-120/min, 30:2, DSA dès que possible. Adrénaline 1mg/3min. Rechercher causes réversibles (4H/4T). Ne jamais interrompre le MCE.',
      urgenceVitale: `**Algorithme ACR** :
1. Vérifier conscience + respiration (< 10s)
2. Alerter (15/SAMU) + demander un DSA
3. MCE 100-120/min, profondeur 5-6cm
4. 30 compressions : 2 insufflations
5. DSA dès disponible → choc si recommandé
6. Adrénaline 1mg IV/IO toutes les 3 min
7. Amiodarone 300mg si FV/TV réfractaire
8. Rechercher causes : 4H (Hypoxie, Hypovolémie, Hypo/Hyperkaliémie, Hypothermie) + 4T (Tamponnade, Tension PNO, Thrombose coronaire, Thrombose pulmonaire)
9. Évaluer RACS toutes les 2 min`,
      reflexesECOS: ['MCE de qualité = priorité absolue', 'Ne JAMAIS interrompre le MCE > 10s', 'DSA le plus tôt possible', 'Adrénaline 1mg/3min'],
      piegesFrequents: ['Compressions trop superficielles', 'Interrompre le MCE trop longtemps', 'Oublier de rechercher les causes réversibles'],
      phrasesCles: ['"Le patient est inconscient et ne respire pas, je commence le massage cardiaque."'],
      aNeJamaisOublier: ['MCE immédiat', 'DSA', 'Adrénaline', '4H4T'],
      domainesECOS: ['Urgence vitale', 'Procédure / Examen clinique et paraclinique'],
      specialites: ['Médecine d\'urgence', 'Réanimation'],
      difficulte: 4, tombabilite: 'haute',
      scenariosExemples: [scenario({ id: 'sdd38-s1', titre: 'ACR intra-hospitalier', sddPrincipale: 38, domainePrincipal: 'Urgence vitale', consigneEtudiant: 'Vous êtes de garde. Un patient s\'effondre dans le couloir. Il est inconscient et ne respire pas. Prenez en charge.', correctionDetaillee: 'Appel à l\'aide, MCE immédiat, DSA, algorithme ACR, recherche causes réversibles.', grilleEvaluation: [{ description: 'Vérifie conscience et respiration', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Appelle le 15/réa', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'MCE immédiat', points: 3, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Demande un DSA', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Adrénaline', points: 2, section: 'aptitudes_cliniques', obligatoire: true }] })],
    }),

    sdd({
      numero: 272,
      titre: 'Prescrire et réaliser une transfusion sanguine',
      famille: 'III', familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['transfusion', 'CGR', 'groupe sanguin', 'RAI', 'hémovigilance'],
      abreviations: ['CGR', 'PFC', 'CPA', 'RAI'],
      resumeRapide: 'Transfusion CGR : seuil Hb < 7 g/dL (< 8 si coronarien, < 10 si mauvaise tolérance). Bilan pré-transfusionnel : 2 déterminations de groupe + RAI < 72h. Contrôle ultime au lit du patient. Surveillance T°, FC, PA. Hémovigilance.',
      reflexesECOS: ['2 déterminations de groupe + RAI', 'Contrôle ultime au lit du patient', 'Surveillance rapprochée (T°, FC, PA)', 'Consentement éclairé', 'Information post-transfusionnelle + RAI à 3 mois'],
      piegesFrequents: ['Oublier le contrôle ultime au lit', 'Transfuser sans consentement', 'Oublier l\'information post-transfusionnelle'],
      aNeJamaisOublier: ['Contrôle ultime au lit', 'Consentement', '2 groupes + RAI'],
      domainesECOS: ['Procédure / Examen clinique et paraclinique', 'Annonce et information du patient'],
      specialites: ['Hématologie', 'Médecine d\'urgence'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 255,
      titre: 'Prescrire un anti-infectieux',
      famille: 'III', familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['antibiotique', 'antibiothérapie', 'résistance', 'BMR', 'antibiogramme'],
      abreviations: ['ATB', 'BMR', 'CMI'],
      resumeRapide: 'ATB : prélèvements AVANT traitement, spectre le plus étroit possible, voie orale si possible, réévaluation à 48-72h, désescalade sur antibiogramme, durée courte. Pas d\'ATB si viral.',
      principesTraitement: `**Règles de prescription** :
1. Prélèvements bactériologiques AVANT ATB
2. ATB probabiliste adapté au site et à la gravité
3. Réévaluation à 48-72h (clinique + résultats)
4. Désescalade sur antibiogramme
5. Durée la plus courte possible
6. Voie orale dès que possible

**Associations fréquentes** :
• Pneumopathie communautaire : amoxicilline 1g x3/j
• Pyélonéphrite : C3G ou FQ
• Méningite bactérienne : C3G + dexaméthasone
• Endocardite : bithérapie bactéricide`,
      reflexesECOS: ['Prélèvements AVANT ATB', 'Réévaluation à 48-72h', 'Désescalade', 'Allergie pénicilline = interroger (souvent fausse allergie)'],
      piegesFrequents: ['ATB sans prélèvement', 'Pas de réévaluation à 48h', 'Spectre trop large', 'ATB pour une infection virale'],
      phrasesCles: ['"Avant de commencer l\'antibiotique, je vais réaliser des prélèvements."', '"Je réévaluerai le traitement à 48 heures avec les résultats."'],
      aNeJamaisOublier: ['Prélèvements avant ATB', 'Réévaluation 48-72h', 'Désescalade'],
      domainesECOS: ['Stratégie pertinente de prise en charge'],
      specialites: ['Infectiologie', 'Médecine d\'urgence'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 248,
      titre: 'Prescription et suivi d\'un traitement par anticoagulant et/ou anti-agrégant',
      famille: 'III', familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['anticoagulant', 'AVK', 'AOD', 'héparine', 'INR', 'MTEV'],
      abreviations: ['AVK', 'AOD', 'HBPM', 'HNF', 'INR'],
      resumeRapide: 'Anticoagulation curative : HBPM ou HNF en phase aiguë, relais AOD (préféré) ou AVK. INR cible 2-3 pour AVK. Surveillance : plaquettes sous héparine (risque TIH), INR sous AVK, fonction rénale sous AOD. Éducation patient +++.',
      educationPatient: `**Sous AVK** :
• Carnet AVK
• INR cible 2-3, contrôle régulier
• Interactions alimentaires (vitamine K)
• Interactions médicamenteuses nombreuses
• Pas d'automédication (AINS, aspirine)
• Signes d'alerte : saignement, hématomes

**Sous AOD** :
• Prise régulière (pas de saut de dose)
• Adaptation à la fonction rénale
• Pas de contrôle INR mais surveillance fonction rénale
• Carte de porteur d'AOD`,
      reflexesECOS: ['Évaluer le risque hémorragique avant prescription', 'Surveillance plaquettes sous héparine', 'Éducation patient systématique', 'Carte anticoagulant'],
      piegesFrequents: ['Oublier la surveillance des plaquettes (TIH)', 'AOD sans vérifier la fonction rénale', 'Pas d\'éducation patient'],
      aNeJamaisOublier: ['Risque hémorragique', 'Surveillance plaquettes', 'Éducation patient'],
      domainesECOS: ['Stratégie pertinente de prise en charge', 'Éducation et prévention'],
      specialites: ['Hématologie', 'Cardiologie', 'Médecine vasculaire'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 281,
      titre: 'Prescription médicamenteuse, consultation de suivi et éducation d\'un patient diabétique de type 2',
      famille: 'III', familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['diabète', 'HbA1c', 'suivi', 'complications', 'microangiopathie', 'macroangiopathie'],
      abreviations: ['HbA1c', 'DT2', 'FRCV', 'DFG'],
      resumeRapide: 'Suivi DT2 : HbA1c /3 mois (objectif < 7% en général). Dépistage complications : fond d\'œil /an, microalbuminurie /an, ECG /an, examen des pieds /consultation, bilan lipidique, créatinine.',
      educationPatient: `• Autosurveillance glycémique (si insuline)
• Alimentation équilibrée
• Activité physique 150 min/semaine
• Soins des pieds (inspection quotidienne)
• Signes d'hypo et d'hyperglycémie
• Resucrage si hypoglycémie
• Ne jamais arrêter l'insuline seul`,
      reflexesECOS: ['HbA1c /3 mois', 'Fond d\'œil /an', 'Microalbuminurie /an', 'Examen des pieds à chaque consultation', 'Bilan lipidique + créatinine /an'],
      piegesFrequents: ['Oublier le fond d\'œil annuel', 'Ne pas examiner les pieds', 'Objectif HbA1c non adapté (trop strict chez le sujet âgé)'],
      phrasesCles: ['"Je vais examiner vos pieds."', '"Quand avez-vous fait votre dernier fond d\'œil ?"'],
      aNeJamaisOublier: ['Fond d\'œil', 'Pieds', 'Microalbuminurie', 'HbA1c'],
      domainesECOS: ['Éducation et prévention', 'Stratégie pertinente de prise en charge'],
      specialites: ['Endocrinologie', 'Médecine générale'],
      difficulte: 2, tombabilite: 'haute',
    }),

    sdd({
      numero: 297,
      titre: 'Consultation de suivi en cancérologie',
      famille: 'III', familleLabel: 'Prise en charge aiguë et chronique',
      tags: ['cancer', 'suivi', 'rémission', 'rechute', 'effets secondaires chimiothérapie'],
      abreviations: ['RCP', 'PPS', 'ALD'],
      resumeRapide: 'Suivi post-cancer : clinique + imagerie + marqueurs selon le type de cancer. Rechercher rechute, 2nd cancer, effets tardifs des traitements. Soutien psychologique. Reprise activité professionnelle. ALD 30.',
      reflexesECOS: ['Calendrier de surveillance adapté au type de cancer', 'Rechercher effets tardifs (cardiotoxicité, neuropathie)', 'Soutien psychologique', 'ALD 30 et PPS'],
      piegesFrequents: ['Oublier les effets tardifs des traitements', 'Ne pas proposer de soutien psychologique', 'Surveiller avec les mauvais marqueurs'],
      aNeJamaisOublier: ['Calendrier de surveillance', 'Effets tardifs', 'Qualité de vie'],
      domainesECOS: ['Stratégie pertinente de prise en charge', 'Annonce et information du patient'],
      specialites: ['Oncologie'],
      difficulte: 3, tombabilite: 'moyenne',
    }),

    // ═══════════════════════════════════════════
    // FAMILLE IV — Prévention
    // ═══════════════════════════════════════════

    sdd({
      numero: 313,
      titre: 'Prévention des risques liés à l\'alcool',
      famille: 'IV', familleLabel: 'Prévention',
      tags: ['alcool', 'sevrage', 'délirium tremens', 'AUDIT', 'addiction'],
      abreviations: ['AUDIT', 'GGT', 'VGM', 'CDT'],
      resumeRapide: 'Repérage : questionnaire AUDIT-C. Seuils : ≤ 10 verres/sem, ≤ 2 verres/j, jours sans consommation. Complications : stéatose, cirrhose, pancréatite, neuropathie, Korsakoff. Sevrage : benzodiazépines + B1 + hydratation. Prévenir le delirium tremens.',
      urgenceVitale: `**Delirium tremens** (24-72h après sevrage) :
• Confusion, agitation, hallucinations
• Tremblements, sueurs, tachycardie
• Convulsions possibles
• Traitement : diazépam IV/PO titré, B1 IV, réhydratation, monitoring`,
      educationPatient: `• Repères de consommation à faible risque
• Bénéfices du sevrage (hépatiques, cardiovasculaires, cognitifs)
• Accompagnement (addictologue, groupes de parole)
• Médicaments d'aide au sevrage (nalméfène, baclofène, acamprosate)
• Suivi régulier`,
      reflexesECOS: ['AUDIT-C en dépistage', 'Vitamine B1 AVANT glucose', 'Benzodiazépines pour le sevrage', 'Entretien motivationnel'],
      piegesFrequents: ['Donner du glucose sans B1 (→ Gayet-Wernicke)', 'Sevrage brutal sans surveillance', 'Attitude moralisatrice'],
      phrasesCles: ['"Combien de verres d\'alcool consommez-vous par semaine ?"', '"Je ne vous juge pas, je souhaite vous aider."'],
      aNeJamaisOublier: ['B1 AVANT glucose', 'Benzodiazépines si sevrage', 'Entretien motivationnel'],
      domainesECOS: ['Éducation et prévention', 'Urgence vitale', 'Annonce et information du patient'],
      specialites: ['Addictologie', 'Médecine générale', 'Hépato-gastro-entérologie'],
      difficulte: 3, tombabilite: 'haute',
    }),

    sdd({
      numero: 314,
      titre: 'Prévention des risques liés au tabac',
      famille: 'IV', familleLabel: 'Prévention',
      tags: ['tabac', 'sevrage tabagique', 'substituts nicotiniques', 'varénicline', 'BPCO'],
      abreviations: ['PA', 'CO'],
      resumeRapide: 'Conseil minimal systématique ("Fumez-vous ? Souhaitez-vous arrêter ?"). Test de Fagerström (dépendance). Substituts nicotiniques en 1ère intention (patchs + formes orales). Varénicline en 2ème ligne. Suivi rapproché.',
      educationPatient: `• Bénéfices de l'arrêt à court et long terme
• Substituts nicotiniques : patchs + pastilles/gommes
• Dosage adapté au test de Fagerström
• Prise en charge 65% CNAM
• Gestion du stress et de la prise de poids
• Prévention des rechutes
• Application Tabac info service`,
      reflexesECOS: ['Conseil minimal à chaque consultation', 'Test de Fagerström', 'Substituts nicotiniques = 1ère intention', 'Suivi rapproché (J8, J15, M1, M3, M6)'],
      piegesFrequents: ['Ne pas aborder le sujet', 'Sous-doser les substituts', 'Attitude culpabilisante'],
      phrasesCles: ['"Fumez-vous ? Avez-vous déjà envisagé d\'arrêter ?"', '"Des traitements efficaces existent et sont remboursés."'],
      aNeJamaisOublier: ['Conseil minimal', 'Fagerström', 'Substituts nicotiniques'],
      domainesECOS: ['Éducation et prévention'],
      specialites: ['Médecine générale', 'Pneumologie', 'Addictologie'],
      difficulte: 2, tombabilite: 'haute',
    }),

    sdd({
      numero: 322,
      titre: 'Vaccinations de l\'adulte et de l\'enfant',
      famille: 'IV', familleLabel: 'Prévention',
      tags: ['vaccination', 'vaccin', 'calendrier vaccinal', 'rappel', 'DTP', 'ROR'],
      abreviations: ['DTP', 'ROR', 'HPV', 'BCG'],
      resumeRapide: 'Calendrier vaccinal : DTP tous les 20 ans (25, 45, 65 puis /10 ans). ROR : 2 doses avant 18 mois. HPV : 11-14 ans (garçons et filles). Grippe : > 65 ans, grossesse, comorbidités. Rattrapage vaccinal systématique.',
      educationPatient: `**Calendrier simplifié adulte** :
• DTP : 25, 45, 65 ans puis tous les 10 ans
• Coqueluche : rappel à 25 ans, stratégie cocooning
• Grippe : annuel si > 65 ans ou comorbidités
• Zona : > 65 ans
• Pneumocoque : terrain à risque

**Vaccins obligatoires du nourrisson** (depuis 2018) :
DTP, coqueluche, HIB, hépatite B, pneumocoque, méningocoque C, ROR (11 vaccins)`,
      reflexesECOS: ['Vérifier le carnet vaccinal à chaque consultation', 'Rattrapage vaccinal', 'Stratégie cocooning (coqueluche) pour les futurs parents'],
      piegesFrequents: ['Ne pas vérifier le statut vaccinal', 'Confondre vaccins obligatoires et recommandés', 'Contre-indications mal connues (immunodépression + vaccins vivants)'],
      phrasesCles: ['"Êtes-vous à jour de vos vaccinations ?"', '"La vaccination est le moyen le plus efficace de vous protéger."'],
      aNeJamaisOublier: ['Calendrier vaccinal', 'Vaccins vivants CI si immunodéprimé', 'Rattrapage'],
      domainesECOS: ['Éducation et prévention'],
      specialites: ['Médecine générale', 'Pédiatrie', 'Infectiologie'],
      difficulte: 2, tombabilite: 'haute',
    }),

    sdd({
      numero: 317,
      titre: 'Dépistage et prévention des violences faites aux femmes',
      famille: 'IV', familleLabel: 'Prévention',
      tags: ['violences', 'maltraitance', 'violences conjugales', 'signalement', 'certificat médical'],
      abreviations: ['ITT'],
      resumeRapide: 'Dépistage systématique des violences (conjugales, enfants, personnes âgées). Certificat médical descriptif (pas d\'interprétation). ITT. Signalement au procureur si mineur ou personne vulnérable. Secret médical levé si danger immédiat.',
      interrogatoireCible: `• "Vous sentez-vous en sécurité chez vous ?"
• Dépistage systématique (pas uniquement si lésions visibles)
• Entretien seul(e), sans le conjoint
• Documenter : photos, schémas, description précise des lésions
• Évaluer le danger immédiat`,
      reflexesECOS: ['Entretien seul(e)', 'Certificat médical descriptif', 'ITT', 'Signalement si mineur/vulnérable', 'Proposer hébergement d\'urgence si danger'],
      piegesFrequents: ['Poser la question devant le conjoint', 'Certificat médical interprétatif', 'Ne pas évaluer le danger pour les enfants'],
      phrasesCles: ['"Vous sentez-vous en sécurité chez vous ?"', '"Je vais rédiger un certificat médical décrivant vos blessures."', '"Souhaitez-vous que je vous oriente vers une association ?"'],
      aNeJamaisOublier: ['Entretien seul(e)', 'Certificat descriptif', 'Signalement si mineur', 'Évaluer le danger'],
      domainesECOS: ['Annonce et information du patient', 'Communication interprofessionnelle'],
      specialites: ['Médecine générale', 'Médecine légale', 'Pédiatrie'],
      difficulte: 3, tombabilite: 'haute',
      scenariosExemples: [scenario({ id: 'sdd317-s1', titre: 'Suspicion de violences conjugales', sddPrincipale: 317, domainePrincipal: 'Annonce et information du patient', consigneEtudiant: 'Mme Dubois, 35 ans, consulte pour des douleurs abdominales. Vous remarquez des ecchymoses sur les bras. Gérez cette situation.', correctionDetaillee: 'Éloigner le conjoint, poser la question directement, certificat descriptif, évaluer le danger, proposer ressources, signalement si enfants exposés.', grilleEvaluation: [{ description: 'Entretien seul(e)', points: 3, section: 'communication', obligatoire: true }, { description: 'Pose la question des violences', points: 3, section: 'communication', obligatoire: true }, { description: 'Rédige un certificat descriptif', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Évalue le danger', points: 2, section: 'aptitudes_cliniques', obligatoire: true }, { description: 'Propose des ressources', points: 2, section: 'communication', obligatoire: false }] })],
    }),

    // ═══════════════════════════════════════════
    // FAMILLE V — Situations diverses
    // ═══════════════════════════════════════════

    sdd({
      numero: 327,
      titre: 'Annonce d\'un diagnostic de maladie grave',
      famille: 'V', familleLabel: 'Situations diverses',
      tags: ['annonce', 'diagnostic grave', 'cancer', 'dispositif d\'annonce', 'empathie'],
      abreviations: [],
      resumeRapide: 'Annonce en 4 temps (dispositif d\'annonce cancer) : 1) consultation médicale d\'annonce, 2) consultation paramédicale, 3) accès aux soins de support, 4) articulation avec la médecine de ville. Protocole SPIKES.',
      annonce: `**Protocole SPIKES** :
1. **S**etting : lieu calme, sans interruption, assis
2. **P**erception : "Que savez-vous de votre maladie ?"
3. **I**nvitation : "Souhaitez-vous que je vous donne les résultats ?"
4. **K**nowledge : annonce progressive, mots simples, pas de jargon
5. **E**mpathy : accueillir les émotions, silence, reformulation
6. **S**ummary : résumer, plan de soins, prochaine consultation

**Règles essentielles** :
• Jamais par téléphone
• Jamais dans un couloir
• Jamais en passant
• S'assurer d'avoir du temps
• Proposer la présence d'un proche
• Vérifier la compréhension`,
      reflexesECOS: ['SPIKES', 'Lieu calme et temps dédié', 'Explorer ce que sait le patient avant d\'annoncer', 'Accueillir les émotions (silences)', 'Proposer un plan de soins et un RDV rapproché'],
      piegesFrequents: ['Annoncer brutalement', 'Utiliser du jargon médical', 'Ne pas laisser de silences', 'Remplir le silence par du bavardage', 'Oublier de proposer un soutien psychologique'],
      phrasesCles: ['"Que savez-vous de votre situation ?"', '"Les résultats montrent quelque chose de sérieux..."', '"Prenez le temps qu\'il vous faut."', '"Nous allons tout mettre en œuvre pour vous accompagner."'],
      aNeJamaisOublier: ['Lieu adapté', 'Temps dédié', 'SPIKES', 'Soutien psychologique'],
      domainesECOS: ['Annonce et information du patient'],
      specialites: ['Toutes spécialités', 'Oncologie'],
      difficulte: 4, tombabilite: 'haute',
      scenariosExemples: [scenario({ id: 'sdd327-s1', titre: 'Annonce d\'un cancer du poumon', sddPrincipale: 327, domainePrincipal: 'Annonce et information du patient', consigneEtudiant: 'M. Leclerc, 62 ans, tabagique, attend les résultats de sa biopsie pulmonaire. Les résultats confirment un adénocarcinome. Annoncez-lui le diagnostic.', correctionDetaillee: 'SPIKES, explorer ce qu\'il sait, annoncer progressivement, accueillir les émotions, proposer un plan, orientation vers soins de support.', grilleEvaluation: [{ description: 'Installe un cadre adapté', points: 2, section: 'communication', obligatoire: true }, { description: 'Explore les connaissances du patient', points: 2, section: 'communication', obligatoire: true }, { description: 'Annonce progressive et claire', points: 3, section: 'communication', obligatoire: true }, { description: 'Accueille les émotions', points: 3, section: 'communication', obligatoire: true }, { description: 'Propose un plan de soins', points: 2, section: 'aptitudes_cliniques', obligatoire: true }] })],
    }),

    sdd({
      numero: 346,
      titre: 'Situation sanitaire exceptionnelle',
      famille: 'V', familleLabel: 'Situations diverses',
      tags: ['catastrophe', 'attentat', 'plan blanc', 'NRBC', 'triage', 'afflux massif'],
      abreviations: ['NRBC', 'PMA', 'DSM'],
      resumeRapide: 'Plan blanc : organisation hospitalière en cas d\'afflux massif. Triage START (Simple Triage And Rapid Treatment) : urgences absolues (UA) → urgences relatives (UR) → impliqués. Principe : sauver le maximum de victimes. Ne pas s\'arrêter sur un patient au détriment des autres.',
      reflexesECOS: ['Triage = priorité (sauver le maximum)', 'Ne pas s\'arrêter sur un seul patient', 'Alerte (15, plan blanc)', 'Se protéger (NRBC : décontamination AVANT entrée dans l\'hôpital)'],
      piegesFrequents: ['S\'occuper du premier patient au détriment du triage', 'Oublier sa propre sécurité (NRBC)', 'Ne pas alerter'],
      aNeJamaisOublier: ['Triage', 'Alerte', 'Protection personnelle'],
      domainesECOS: ['Urgence vitale', 'Communication interprofessionnelle'],
      specialites: ['Médecine d\'urgence', 'Médecine de catastrophe'],
      difficulte: 3, tombabilite: 'basse',
    }),

    sdd({
      numero: 342,
      titre: 'Rédaction d\'un certificat médical / Législation',
      famille: 'V', familleLabel: 'Situations diverses',
      tags: ['certificat', 'certificat médical', 'ITT', 'secret médical', 'responsabilité'],
      abreviations: ['ITT', 'IPP'],
      resumeRapide: 'Certificat médical = acte médico-légal. Règles : descriptif (pas interprétatif), objectif, sur papier à en-tête, daté et signé, remis en main propre au patient (pas à un tiers). Ne jamais certifier ce qu\'on n\'a pas constaté personnellement.',
      reflexesECOS: ['Descriptif, pas interprétatif', 'Ne certifier que ce qu\'on a constaté', 'Remis en main propre au patient', 'ITT = incapacité totale de travail personnel (pas professionnel)'],
      piegesFrequents: ['Certificat interprétatif ("coups de poing")', 'Certificat de complaisance', 'Remise à un tiers sans accord', 'Confondre ITT et arrêt de travail'],
      phrasesCles: ['"Je constate ce jour des ecchymoses de X cm au niveau de..."', '"L\'ITT est évaluée à X jours."'],
      aNeJamaisOublier: ['Descriptif objectif', 'Constaté personnellement', 'Remis au patient'],
      domainesECOS: ['Procédure / Examen clinique et paraclinique'],
      specialites: ['Médecine légale', 'Médecine générale'],
      difficulte: 2, tombabilite: 'haute',
    }),

    sdd({
      numero: 337,
      titre: 'Identification, prise en soin et suivi d\'un patient en situation palliative',
      famille: 'V', familleLabel: 'Situations diverses',
      tags: ['décès', 'certificat de décès', 'mort', 'obstacle médico-légal', 'don d\'organes'],
      abreviations: [],
      resumeRapide: 'Constat de décès : examen du corps (absence de pouls, de respiration, mydriase bilatérale fixe). Certificat de décès obligatoire (partie administrative + partie médicale). Cocher "obstacle médico-légal" si mort suspecte. Information de la famille avec empathie.',
      reflexesECOS: ['Examen complet du corps', 'Certificat de décès en 2 parties', 'Obstacle médico-légal si mort suspecte', 'Information empathique de la famille', 'Penser au don d\'organes si critères'],
      piegesFrequents: ['Oublier de cocher obstacle médico-légal si mort suspecte', 'Certificat de décès incomplet', 'Annonce brutale à la famille'],
      phrasesCles: ['"Je suis vraiment désolé de vous annoncer que votre proche est décédé."', '"Nous avons fait tout ce qui était possible."'],
      aNeJamaisOublier: ['Certificat de décès complet', 'Obstacle médico-légal si suspect', 'Accompagnement de la famille'],
      domainesECOS: ['Annonce et information du patient', 'Procédure / Examen clinique et paraclinique'],
      specialites: ['Médecine légale', 'Médecine d\'urgence'],
      difficulte: 3, tombabilite: 'moyenne',
    }),
  ];
}
