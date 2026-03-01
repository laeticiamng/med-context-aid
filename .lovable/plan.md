
# Correction complete du MANUAL_TITLE_MAP

## Probleme
Le `MANUAL_TITLE_MAP` dans `sdd-audit.ts` contient deux types d'erreurs :
1. **~20 mappings avec des numeros SDD incorrects** (Familles I-III) -- les numeros pointent vers le mauvais SDD officiel
2. **~40 keywords manquants** -- des entries batch dont le titre n'est couvert par aucun keyword, causant leur vidage par l'audit de coherence

Ces erreurs provoquent le vidage de ~253 fiches SDD et l'affichage d'items R2C incorrects.

## Changements prevus

### Fichier unique : `src/lib/sdd-audit.ts`

#### A. Corriger ~20 mappings existants avec les bons numeros officiels

| Keyword actuel | Numero actuel (faux) | Numero correct | SDD officiel |
|---|---|---|---|
| `claudication` | 20 | 69 | Claudication intermittente d'un membre |
| `douleur de l'epaule` | 69 | 71 | Douleur d'un membre |
| `douleur du genou` | 70 | 67 | Douleurs articulaires |
| `deformation du pied` | 75 | 70 | Deformation articulaire |
| `deformation du rachis` | 76 | 65 | Deformation rachidienne |
| `chute` | 66 | 27 | Chute de la personne agee |
| `trouble de l'ongle` | 82 | 81 | Anomalies des ongles |
| `fistule` | 90 | 5 | Douleur anale |
| `lesion peri-anale` | 90 | 5 | Douleur anale |
| `amenorrhee` | 40 | 94 | Troubles du cycle menstruel |
| `infertilite` | 39 | 33 | Difficulte a procreer |
| `douleur pendant les rapports` | 56 | 99 | Douleur pelvienne |
| `grossesse normale` | 23 | 268 | Consultation de suivi grossesse |
| `accouchement` | 30 | 98 | Contraction uterine femme enceinte |
| `suites de couches` | 33 | 137 | Troubles psychiatriques post-partum |
| `douleur post-operatoire` | 260 | 34 | Douleur aigue post-operatoire |
| `intoxication aigue` | 49 | 340 | Prise de toxique |

#### B. Ajouter ~40 keywords manquants

**Batch 2 (Maladies) :**

| Keyword | SDD | Titre officiel |
|---|---|---|
| `troubles mictionnels` | 23 | Anomalie de la miction |
| `hypoglycemie` | 209 | Hypoglycemie |
| `acidocetose` | 208 | Hyperglycemie |
| `decompenstation diabetique` | 208 | Hyperglycemie |
| `hypercalcemie` | 200 | Dyscalcemie |
| `hyponatremie` | 202 | Dysnatremie |
| `hyperkalemie` | 201 | Dyskaliemie |
| `polyglobulie` | 214 | Anomalie indices erythrocytaires |
| `coagulopathie` | 213 | Allongement TCA |
| `hemophilie` | 213 | Allongement TCA |
| `troubles du rythme` | 166 | Tachycardie |
| `bloc auriculo-ventriculaire` | 159 | Bradycardie |
| `urticaire` | 88 | Prurit |
| `eczema` | 85 | Erytheme |
| `psoriasis` | 85 | Erytheme |

**Batch 4 (Prise en charge) :**

| Keyword | SDD | Titre officiel |
|---|---|---|
| `insulinotherapie` | 280 | Prescription insulinotherapie DT1 |
| `fracture` | 173 | Traumatisme des membres |
| `entorse` | 173 | Traumatisme des membres |
| `luxation` | 173 | Traumatisme des membres |
| `certificat de deces` | 333 | Demande certificat medical initial |
| `certificat medical` | 333 | Demande certificat medical initial |
| `refus de soins` | 343 | Refus de traitement |
| `kinesitherapie` | 247 | Prescription reeducation |
| `reeducation` | 247 | Prescription reeducation |
| `consultation pre-anesthesique` | 300 | Consultation pre-anesthesique |
| `nutrition artificielle` | 30 | Denutrition / malnutrition |
| `nutrition enterale` | 30 | Denutrition / malnutrition |
| `noyade` | 160 | Detresse respiratoire aigue |
| `tentative de suicide` | 125 | Idees/conduites suicidaires |
| `malaise du nourrisson` | 46 | Hypotonie/malaise nourrisson |
| `maltraitance` | 321 | Suspicion maltraitance |
| `arret de travail` | 339 | Prescrire arret de travail |
| `fin de vie` | 337 | Patient en situation palliative |
| `sepsis` | 43 | Decouverte hypotension arterielle |
| `etat septique` | 43 | Decouverte hypotension arterielle |
| `hemorragie digestive` | 10 | Melena / rectorragie |

**Batch 5 (Maladies dans Famille V) :**

| Keyword | SDD | Titre officiel |
|---|---|---|
| `thyroidite` | 194 | Analyse bilan thyroidien |
| `pheochromocytome` | 42 | Hypertension arterielle |
| `sclerose laterale amyotrophique` | 74 | Faiblesse musculaire |
| `amylose` | 212 | Proteinurie |
| `sjogren` | 91 | Anomalies des muqueuses |
| `syndrome sec` | 91 | Anomalies des muqueuses |
| `hemochromatose` | 207 | Ferritine baisse/augmentation |

## Impact attendu

- Les ~253 SDD videes retrouveront leur contenu enrichi apres reinitialisation
- Les items R2C s'afficheront correctement (ex: SDD 161 n'affichera plus "Diabete")
- Chaque fiche batch sera associee au bon numero officiel

## Prerequis utilisateur

Apres la mise a jour, il faudra reinitialiser la base via Parametres pour declencher un re-seed propre.
