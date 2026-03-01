
# Correction SDD — Suivi d'avancement

## ✅ Terminé

### 1. Correction ecos-seed-data.ts (10 SDDs détaillées)
Numeros corrigés : 17→161, 21→162, 35→118, 62→27, 190→208, 259→170, 306→303, 339→343. Scénarios mis à jour.

### 2. Correction ecos-seed-data-extra.ts (~30 SDDs)
Tous les numeros corrigés pour correspondre au contenu réel. Mapping complet :
1→161, 2→54, 15→138, 28→71, 52→119, 74→16, 89→121, 102→36, 115→97, 125→165, 141→45, 178→217, 185→206, 196→201, 200→194, 203→195, 208→199, 215→200, 224→185, 231→233, 238→42, 245→324, 265→38, 270→272, 279→255, 285→248, 291→281, 298→297, 302→313, 312→314, 318→322, 322→317, 335→346, 352→337.

### 3. Validation de cohérence contenu/titre ajoutée
- `isContentCoherent()` dans sdd-audit.ts vérifie que le contenu (tags, résumé, titre original) correspond au titre officiel via stemming
- Les SDDs incohérentes sont automatiquement vidées (stub) au lieu d'afficher du contenu faux
- Le rapport d'audit affiche le nombre de SDDs vidées pour incohérence

### 4. sdd-stubs-enriched.ts vérifié
Ce fichier a un bon numbering (4, 17, etc. avec contenu correct). Pas de corrections nécessaires.

## 🔲 À faire (prochaines itérations)

### Corriger sdd-batch-1.ts à sdd-batch-5.ts
Les 5 fichiers batch ont un système de numérotation systématiquement décalé par rapport à la liste officielle. Le contenu est bon mais attribué aux mauvais numéros. La validation de cohérence ajoutée les convertit automatiquement en stubs en attendant la correction manuelle.

**Approche recommandée** : Pour chaque batch, mapper le contenu existant vers le bon numéro officiel (comme fait pour les 2 fichiers principaux).

### Enrichir r2c-items-connaissance.ts
Étendre la couverture des items R2C (actuellement ~20/367).

## Impact de la correction actuelle

- **~40 SDDs** (les plus détaillées) ont maintenant le bon numéro
- **~250 SDDs** des batch files seront automatiquement vidées par la validation de cohérence (mieux : stub vide que contenu faux)
- Les utilisateurs doivent réinitialiser la base dans Paramètres pour appliquer les corrections
