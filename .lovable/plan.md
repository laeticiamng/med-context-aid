

## Renommer l'onglet Téléprompteur

L'onglet "Téléprompt." reste long et peu lisible sur mobile. La solution la plus propre : remplacer le label par **"Prompteur"** (8 caractères vs 10), plus court et immédiatement compréhensible.

### Changement

**`src/components/BottomTabs.tsx`** — Modifier le label du tab `/teleprompter` de `'Téléprompt.'` à `'Prompteur'`.

Un seul mot modifié, aucun impact sur le reste de la navigation.

