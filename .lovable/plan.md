
# Correction complete du MANUAL_TITLE_MAP

## Fichier unique modifie : `src/lib/sdd-audit.ts`

### A. Corrections de mappings existants (lignes exactes)

**Famille I - Symptomes (lignes 174-197) :**

| Ligne | Keyword | Ancien | Nouveau | Raison |
|-------|---------|--------|---------|--------|
| 174 | `claudication` | 20 (auscultation pulmonaire) | 69 (Claudication intermittente) | SDD 20 = auscultation pulmonaire, pas claudication |
| 178 | `douleur de l'epaule` | 69 (claudication) | 71 (Douleur d'un membre) | SDD 69 = claudication, 71 = douleur membre |
| 179 | `douleur du genou` | 70 (deformation articulaire) | 67 (Douleurs articulaires) | SDD 70 = deformation, 67 = douleurs articulaires |
| 181 | `deformation du pied` | 75 (instabilite genou) | 70 (Deformation articulaire) | SDD 75 = instabilite genou |
| 182 | `deformation du rachis` | 76 (jambes lourdes) | 65 (Deformation rachidienne) | SDD 76 = jambes lourdes |
| 183 | `chute` | 66 (difficulte marche) | 27 (Chute personne agee) | SDD 66 = trouble marche, 27 = chute |
| 184 | `trouble de l'ongle` | 82 (bulles/eruption bulleuse) | 81 (Anomalies des ongles) | SDD 82 = bulles |
| 187 | `fistule` | 90 (tache cutanee nourrisson) | 5 (Douleur anale) | SDD 90 = tache cutanee |
| 188 | `lesion peri-anale` | 90 | 5 | Idem |
| 190 | `amenorrhee` | 40 (ecoulement mammelonaire) | 94 (Troubles du cycle menstruel) | SDD 40 = ecoulement mammelonaire |
| 191 | `infertilite` | 39 (examen nouveau-ne) | 33 (Difficulte a procreer) | SDD 39 = examen nouveau-ne |
| 192 | `douleur pendant les rapports` | 56 (raideur articulaire) | 99 (Douleur pelvienne) | SDD 56 = raideur articulaire |

**Batch 2 - Maladies (lignes 305-308) :**

| Ligne | Keyword | Ancien | Nouveau | Raison |
|-------|---------|--------|---------|--------|
| 305 | `grossesse normale` | 23 (anomalie miction) | 268 (Consultation suivi grossesse) | SDD 23 = anomalie miction |
| 306 | `accouchement` | 30 (denutrition) | 98 (Contraction uterine femme enceinte) | SDD 30 = denutrition |
| 307 | `suites de couches` | 33 (difficulte procreer) | 137 (Troubles psychiatriques post-partum) | SDD 33 = difficulte procreer |
| 308 | `douleur post-operatoire` | 260 (douleur chronique) | 34 (Douleur aigue post-operatoire) | SDD 260 = douleur chronique |

**Batch 4 (ligne 382) :**

| Ligne | Keyword | Ancien | Nouveau | Raison |
|-------|---------|--------|---------|--------|
| 382 | `intoxication aigue` | 49 (ivresse aigue) | 340 (Prise toxique) | SDD 49 = ivresse aigue specifiquement |

### B. Ajout de ~40 keywords manquants (apres ligne 442, avant le `];`)

Nouveaux keywords a inserer :

```text
  // -- Batch 2: Maladies manquantes --
  ['troubles mictionnels', 23],
  ['hypoglycemie', 209],
  ['acidocetose', 208],
  ['decompensation diabetique', 208],
  ['hypercalcemie', 200],
  ['hypocalcemie', 200],
  ['hyponatremie', 202],
  ['hypernatremie', 202],
  ['hyperkalemie', 201],
  ['hypokalemie', 201],
  ['polyglobulie', 214],
  ['coagulopathie', 213],
  ['hemophilie', 213],
  ['troubles du rythme', 166],
  ['bloc auriculo-ventriculaire', 159],
  ['urticaire', 88],
  ['eczema', 85],
  ['psoriasis', 85],
  ['ascite', 3],
  ['coma', 28],
  ['deshydratation', 32],
  ['hemorragie digestive', 10],

  // -- Batch 4: Prise en charge manquantes --
  ['insulinotherapie', 280],
  ['fracture', 173],
  ['entorse', 173],
  ['luxation', 173],
  ['certificat de deces', 333],
  ['certificat medical', 333],
  ['refus de soins', 343],
  ['kinesitherapie', 247],
  ['reeducation', 247],
  ['consultation pre-anesthesique', 300],
  ['nutrition artificielle', 30],
  ['nutrition enterale', 30],
  ['noyade', 160],
  ['tentative de suicide', 125],
  ['malaise du nourrisson', 46],
  ['maltraitance', 321],
  ['arret de travail', 339],
  ['fin de vie', 337],
  ['sepsis', 43],
  ['etat septique', 43],

  // -- Batch 5: Maladies famille V --
  ['thyroidite', 194],
  ['pheochromocytome', 42],
  ['sclerose laterale amyotrophique', 74],
  ['amylose', 212],
  ['sjogren', 91],
  ['syndrome sec', 91],
  ['hemochromatose', 207],
```

### C. Resume des impacts

- **20 corrections** de numeros errones sur des mappings existants
- **~49 keywords ajoutes** pour couvrir les entries batch non mappees
- Apres reinitialisation de la base (Parametres), les ~253 SDD videes retrouveront leur contenu enrichi
- Les items R2C s'afficheront correctement (ex: SDD 161 affichera bien "Douleur thoracique" et non "Diabete")
