
# Correction SDD — Suivi d'avancement

## ✅ Terminé

### 1. Correction ecos-seed-data.ts (10 SDDs détaillées)
Numeros corrigés : 17→161, 21→162, 35→118, 62→27, 190→208, 259→170, 306→303, 339→343. Scénarios mis à jour.

### 2. Correction ecos-seed-data-extra.ts (~30 SDDs)
Tous les numeros corrigés pour correspondre au contenu réel.

### 3. Validation de cohérence contenu/titre ajoutée
- `isContentCoherent()` dans sdd-audit.ts vérifie que le contenu correspond au titre officiel via stemming
- Les SDDs incohérentes sont automatiquement vidées (stub) au lieu d'afficher du contenu faux

### 4. sdd-stubs-enriched.ts vérifié
Pas de corrections nécessaires.

### 5. Remapping automatique des batch files (sdd-batch-1 à sdd-batch-5)
- **Table de mapping manuel** : ~200 entrées mapant les titres de maladies vers les bons numéros SDD symptômes
- **Matching par stemming** en fallback avec seuil abaissé à 30%
- **Fonction `remapBatchEntries()`** appliquée automatiquement au seeding
- Résultat attendu : réduction drastique des 253 SDDs vidées

### 6. Enrichissement r2c-items-connaissance.ts
Couverture étendue à 60 items R2C (vs ~20 initialement), couvrant les items les plus tombables aux ECOS.

## 🔲 À faire (prochaines itérations)

### Vérification post-réinitialisation
Réinitialiser la base dans Paramètres et vérifier le nombre de SDDs vidées restantes. Affiner le mapping manuel si nécessaire.

### Enrichir la couverture itemsR2C dans les SDDs
Beaucoup de SDDs n'ont pas le champ `itemsR2C` renseigné, ce qui empêche l'affichage des items de connaissance.
