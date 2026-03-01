
# Audit complet de beta testeur -- MedContext v1.0

## Resume executif

MedContext est une application medicale PWA bien construite avec 6 pages principales, une base locale IndexedDB (Dexie), et des fonctionnalites cloud (edge functions). L'audit couvre UX, bugs, performance, accessibilite et securite.

---

## 1. BUGS ET PROBLEMES FONCTIONNELS

### 1.1 Bug critique -- FicheForm utilise `useState` comme effet
**Fichier:** `src/components/FicheForm.tsx`, ligne 34  
```typescript
useState(() => { // <-- BUG: devrait etre useEffect
  setTitre(fiche?.titre ?? '');
  ...
});
```
`useState` avec une fonction callback sert a initialiser le state, pas a reagir aux changements de props. Quand on passe d'une edition a une autre fiche, les champs ne se mettent pas a jour. **Impact:** Edition de fiche corrompue si on enchaine les edits sans fermer le dialogue.

### 1.2 Bug -- Bouton "Tout effacer" dans Historique utilise un hack fragile
**Fichier:** `src/pages/HistoryPage.tsx`, ligne 72  
```typescript
onClick={() => setDeleteTarget({ id: -1 } as any)}
```
Le sentinel `id: -1` est type-unsafe et pourrait casser si la logique de suppression change. Mieux vaut un state separe `deleteAllOpen`.

### 1.3 Bug potentiel -- Disclaimer bloque le tutoriel
L'ordre d'affichage `DisclaimerModal` + `OnboardingTutorial` peut causer un empilement de modales. Le disclaimer est rendu dans `App.tsx` (global), le tutoriel dans `ListenPage`. Si les deux conditions sont vraies, l'utilisateur voit deux modales superposees.

### 1.4 Bug -- Export backup incomplet
**Fichier:** `src/pages/SettingsPage.tsx`, ligne 46-52  
L'export JSON n'inclut pas `fichesSDD` ni `trainingSessions`. Un utilisateur qui exporte puis reimporte perd toutes ses progressions ECOS, favoris, notes personnelles et statuts de revision.

### 1.5 Bug -- Gestion de categories dans FicheForm
Quand `categorie === '__new__'` et que l'utilisateur ne tape rien dans `newCat`, la fiche est enregistree avec la categorie `"__new__"` au lieu d'afficher une erreur.

---

## 2. PROBLEMES UX

### 2.1 Pas de feedback quand la reconnaissance vocale n'est pas supportee
Sur Firefox/Safari, `isSupported` est false mais la page ne l'indique clairement que par un petit bouton "Mode manuel". Un bandeau informatif serait plus clair.

### 2.2 Recherche globale -- navigation sans contexte
Quand on clique sur un resultat SDD dans la recherche globale, on navigue vers `/ecos?sdd=NUM` mais le deep link ne selectionne pas toujours correctement la SDD (dependance au timing du seed). De plus, cliquer sur un resultat "fiche" navigue vers `/fiches` sans ouvrir la fiche.

### 2.3 Pas de confirmation sur "Revoir le tutoriel"
Le bouton dans Parametres met juste un toast. L'utilisateur doit manuellement naviguer vers la page d'ecoute. Un redirect automatique ou un lien dans le toast serait mieux.

### 2.4 Teleprompter -- scroll vocal peu precis
La synchronisation vocale cherche le dernier mot dans le contenu et fait un jump abrupt au lieu d'un scroll smooth. L'experience est saccadee.

### 2.5 Pas de "pull to refresh" ni de bouton actualiser
L'application etant une PWA, si les donnees sont corrompues ou si le service worker cache une vieille version, l'utilisateur n'a aucun moyen evident de forcer un rechargement.

---

## 3. PERFORMANCE

### 3.1 Chargement de tout l'index inverse en memoire
**Fichier:** `src/pages/ListenPage.tsx`, ligne 56  
```typescript
db.invertedIndex.toArray().then(entries => {
  setMedWords(new Set(entries.map(e => e.word)));
});
```
Avec 356 SDD indexees, l'index inverse peut contenir des dizaines de milliers d'entrees. `toArray()` les charge toutes en memoire. Mieux vaut un `db.invertedIndex.orderBy('word').uniqueKeys()`.

### 3.2 GlobalSearch charge toutes les fiches, SDD et sessions a chaque ouverture
**Fichier:** `src/components/GlobalSearch.tsx`, lignes 40-42  
Trois `useLiveQuery` chargent l'integralite des tables a chaque rendu. Pour la recherche, une approche `where().filter()` serait plus efficace.

### 3.3 Seed initial lent (356 SDD + index rebuild)
Le seed prend plusieurs secondes. Le delai minimum de 500ms est bien implemente mais le batch indexing (50 a la fois) pourrait etre plus agressif (100+).

---

## 4. ACCESSIBILITE (a11y)

### 4.1 Contrastes insuffisants en theme Glasses
Le theme vert-sur-noir (`theme-glasses`) utilise `--muted-foreground: 0 0% 53%` (gris moyen sur fond noir a 4%). Le ratio de contraste est environ 7:1, acceptable, mais les textes `text-muted-foreground` a 53% de luminosite sur fond 7% sont limites en petite taille.

### 4.2 Pas de labels ARIA sur les boutons de filtre famille
**Fichier:** `src/pages/EcosPage.tsx`, ligne 191-204  
Les boutons de filtre famille n'ont pas d'`aria-label`, rendant la navigation au lecteur d'ecran difficile.

### 4.3 Tutoriel non accessible au clavier
Les dots de progression du tutoriel sont des `<button>` mais sans `aria-label`. Le focus trapping n'est pas implemente (on peut Tab en dehors du modal).

### 4.4 Timer ECOS non accessible
Le timer en station utilise `aria-live="polite"` ce qui est bien, mais l'alerte sonore (beep) n'a pas d'alternative visuelle forte (juste un changement de couleur).

---

## 5. SECURITE

### 5.1 RLS trop permissive
Les tables `communication_scores` et `ecos_rules` ont des politiques RLS `true` pour toutes les operations. N'importe quel utilisateur anonyme peut lire/ecrire/supprimer les scores de tous les utilisateurs. **Risque:** Donnees partagees entre tous les utilisateurs sans isolation.

### 5.2 Pas d'authentification
L'application n'a aucun systeme d'auth. Les donnees cloud (communication_scores) sont globalement accessibles. Si l'app est publiee, n'importe qui peut injecter des scores.

### 5.3 Edge functions sans validation d'entree
Les edge functions `enrich-sdd` et `score-communication` ne valident pas les inputs cote serveur (taille du body, format des champs). Un appel malveillant pourrait envoyer des payloads enormes.

---

## 6. COHERENCE ET QUALITE DE CODE

### 6.1 Fonction `extractNumericPrefix` dupliquee
Presente dans `FichesPage.tsx`, `TeleprompterPage.tsx`, et `GlobalSearch.tsx`. Devrait etre dans `utils.ts`.

### 6.2 Version Dexie 5 sans changement de schema
`db.ts` declare `version(5)` avec le meme schema que `version(4)`. Cela n'a aucun effet et alourdit la comprehension.

### 6.3 Import inutilise
`src/components/ecos/SddDetailView.tsx` importe `Eye` de lucide-react mais ne l'utilise pas.

### 6.4 Manifest PWA minimal
`public/manifest.json` n'a probablement pas d'icones en taille suffisante ni de `start_url` correctement configure pour un usage mobile hors-ligne.

---

## 7. PLAN DE CORRECTIONS PRIORITAIRES

| Priorite | Correction | Impact |
|----------|-----------|--------|
| P0 | Corriger `useState` -> `useEffect` dans FicheForm | Bug edition |
| P0 | Securiser RLS (ajouter auth ou restreindre) | Securite donnees |
| P1 | Inclure fichesSDD dans l'export/import backup | Perte de donnees |
| P1 | Empecher categorie `__new__` sans saisie | UX cassee |
| P1 | Deduplication `extractNumericPrefix` | Maintenabilite |
| P2 | Optimiser chargement index inverse | Performance |
| P2 | Ajouter aria-labels aux filtres ECOS | Accessibilite |
| P2 | Gerer empilement disclaimer/tutoriel | UX |
| P3 | Ameliorer scroll vocal teleprompter | UX |
| P3 | Supprimer version(5) inutile dans db.ts | Code quality |

---

## 8. POINTS POSITIFS

- Architecture bien structuree (separation pages/composants/lib)
- IndexedDB avec Dexie bien utilise pour le offline-first
- Systeme de matching TF-IDF avec stemming francais
- Themes visuels originaux et coherents
- Systeme d'entrainement ECOS complet (devant la porte, station, correction, circuit)
- Scoring communication par IA avec historique
- Repetition espacee SM-2 implementee
- Virtualisation des listes (react-window) pour les 356 SDD
- Audit automatique de la base SDD au demarrage
