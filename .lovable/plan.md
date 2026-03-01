

# Audit complet SDD par SDD : erreurs critiques detectees

## Problemes identifies

### 1. Contenu deplace entre SDD (CRITIQUE)

Les fichiers de seed data (`ecos-seed-data.ts`, `ecos-seed-data-extra.ts`, `sdd-batch-1.ts` a `sdd-batch-5.ts`, `sdd-stubs-enriched.ts`) contiennent du **contenu ecrit pour le mauvais numero de SDD**. Le systeme d'audit (`sdd-audit.ts`) corrige uniquement le **titre** et la **famille** selon la liste officielle, mais le contenu (tags, resume, reflexes ECOS, presentations typiques, pieges, phrases cles, etc.) reste celui d'un autre sujet.

Exemples de discordances confirmees :

| Fichier | Numero | Titre dans le fichier | Titre officiel correct |
|---|---|---|---|
| `ecos-seed-data.ts` | 17 | Douleur thoracique | **Amaigrissement** |
| `ecos-seed-data.ts` | 21 | Dyspnee | **Asthenie** |
| `ecos-seed-data.ts` | 35 | Cephalee | **Douleur chronique** |
| `ecos-seed-data.ts` | 62 | Troubles de la marche | **Troubles de deglutition** |
| `ecos-seed-data.ts` | 190 | Anomalie de la glycemie | **Hemocultures positives** |
| `ecos-seed-data.ts` | 259 | Prise en charge plaie | **Evaluation douleur aigue** |
| `ecos-seed-data.ts` | 306 | Depistage cancers | **Depistage osteoporose** |
| `ecos-seed-data.ts` | 339 | Refus de soins | **Prescrire un arret de travail** |
| `ecos-seed-data-extra.ts` | 1 | Douleur thoracique | **Constipation** |
| `ecos-seed-data-extra.ts` | 2 | Oedemes MI | **Diarrhee** |
| `sdd-batch-2.ts` | 91 | AVC | **Anomalies des muqueuses** |
| `sdd-batch-3.ts` | 179 | Anomalie glycemie | **Reaction inflammatoire sur biopsie** |
| `sdd-batch-4.ts` | 239 | Regime dietetique | **Explication pre-operatoire et consentement** |
| `sdd-batch-5.ts` | 304 | Vaccination | **Depistage diabete gestationnel** |

Cela signifie qu'un etudiant consultant la SDD 1 "Constipation" voit en realite le contenu sur la douleur thoracique. **C'est dangereux pour la preparation aux examens.**

### 2. Items de connaissance R2C quasi-vides

Le fichier `r2c-items-connaissance.ts` ne couvre que **~20 items R2C sur 367**. La plupart des SDDs n'ont donc aucun item de connaissance affiche.

### 3. Competences generiques assignees generiquement

Le mapping `getCompetencesForSdd()` attribue les competences de maniere algorithmique (ex: "Clinicien" pour tous, "Communicateur" si domaine annonce). Ce n'est pas un mapping SDD par SDD base sur le referentiel officiel.

## Plan de correction

### Etape 1 : Regenerer les 8 fichiers de seed data avec les bons numeros (PRIORITAIRE)

Recrire completement les fichiers de contenu en s'assurant que chaque `numero` correspond au bon titre officiel de `sdd-official-list.ts`. Cela concerne :

- `src/lib/ecos-seed-data.ts` (~10 SDDs detaillees)
- `src/lib/ecos-seed-data-extra.ts` (~20 SDDs)
- `src/lib/sdd-batch-1.ts` (Famille I, SDDs 1-90)
- `src/lib/sdd-batch-2.ts` (Famille I, SDDs 91-177)
- `src/lib/sdd-batch-3.ts` (Famille II, SDDs 178-237)
- `src/lib/sdd-batch-4.ts` (Famille III, SDDs 238-301)
- `src/lib/sdd-batch-5.ts` (Familles IV-V, SDDs 302-356)
- `src/lib/sdd-stubs-enriched.ts` (~18 SDDs)

Chaque fiche doit avoir :
- Le `numero` correspondant au bon titre dans `OFFICIAL_SDD_LIST`
- Du contenu (tags, resume, reflexes, presentations typiques, etc.) **coherent avec ce titre**
- La bonne `famille` et `familleLabel`

### Etape 2 : Enrichir le referentiel R2C items de connaissance

Etendre `src/lib/r2c-items-connaissance.ts` pour couvrir les items R2C les plus courants (au minimum les 50 items les plus "tombables" aux ECOS).

### Etape 3 : Ajouter une verification au seed

Ajouter dans `use-sdd-seed.ts` une validation qui verifie que le contenu (au minimum le `resumeRapide`) est coherent avec le titre officiel avant insertion. Si une discordance est detectee, la fiche est marquee `stub` et son contenu est vide plutot que faux.

### Etape 4 : Reinitialiser la base de donnees

Apres correction, l'utilisateur devra reinitialiser la base dans les Parametres pour que le nouveau seed correct soit applique.

## Sequencage

1. Corriger `ecos-seed-data.ts` et `ecos-seed-data-extra.ts` (les plus utilises, ~30 SDDs)
2. Corriger les 5 batch files (SDDs 1-356)
3. Corriger `sdd-stubs-enriched.ts`
4. Etendre `r2c-items-connaissance.ts`
5. Ajouter la validation de coherence au seed
6. Tester la reinitialisation

## Impact

- **~356 fichiers de donnees** a verifier et corriger
- Les fichiers de seed sont volumineux (500-900 lignes chacun) ; chaque SDD doit etre verifie individuellement
- Apres correction, les utilisateurs devront reinitialiser leur base locale

