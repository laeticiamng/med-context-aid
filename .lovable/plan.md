
# STATUS : Phase 1 ✅ + Phase 2 ✅ (partiel) + Phase 3 ✅ (accessibilité)

# Audit Beta Testeur Complet -- MedContext v1.0

## Resume General

MedContext est une application mobile-first d'aide a la revision medicale pour les ECOS (Examens Cliniques Objectifs Structures), construite avec React + Dexie (IndexedDB) + Supabase. L'application comporte 6 onglets : Ecoute, Fiches, Teleprompteur, ECOS, Historique, Parametres.

---

## 1. BUGS CRITIQUES

### 1.1 Incoherence grille communication : 5 niveaux au lieu de 3

**Gravite : HAUTE**

Le commentaire dans `CritereGrille` (ecos-types.ts:126) indique correctement 3 niveaux (insuffisant / satisfaisant / remarquable), mais le code dans `EcosTraining.tsx` utilise toujours **5 niveaux** :
- Ligne 242-244 : `(currentNiveau + 1) % 5` avec "Insuffisant, Insuffisant+, Satisfaisant, Satisfaisant+, Remarquable"
- Ligne 163-165 : scoring `niveau / 4` (echelle 0-4)
- Labels `getNiveauLabel()` lignes 255-264 retournent 5 labels

**Correction** : Passer a 3 niveaux (0=Insuffisant, 1=Satisfaisant, 2=Remarquable), modulo 3, scoring `niveau / 2`.

### 1.2 MANUAL_TITLE_MAP contient ~30 mappings errones (Familles IV/V)

**Gravite : HAUTE**

Les numeros SDD dans `sdd-audit.ts` pour les entries de prevention et situations diverses ne correspondent pas aux numeros officiels. Exemple : `['vaccination', 304]` mappe vers SDD 304 au lieu du bon numero officiel. Cela provoque :
- ~253 SDD videes (contenu strip car juge "incoherent")
- Items R2C incorrects (ex: SDD 161 Douleur thoracique affiche "Diabete")
- 25 SDD minimales restantes apres le re-seeding

### 1.3 Mutation directe de `sdd.favori` dans SddDetailView

**Gravite : MOYENNE**

Ligne 65 de SddDetailView.tsx : `sdd.favori = !sdd.favori;` mute directement la prop, ce qui est un anti-pattern React. Le composant ne re-render pas correctement apres un clic favori. L'etat n'est mis a jour qu'apres navigation retour.

---

## 2. BUGS FONCTIONNELS

### 2.1 Pas de re-seeding accessible facilement

La page Parametres reinitialise tout (`db.fiches.clear()`, `db.sessions.clear()`, etc.) mais **ne clear pas `fichesSDD`** ni `trainingSessions`. Impossible pour l'utilisateur de declencher un re-seed des SDD sans vider manuellement IndexedDB. Le toast affiche "Reinitialisez la base dans Parametres pour corriger" mais le bouton ne le fait pas.

### 2.2 Notes personnelles SDD non persistees en temps reel

Dans SddDetailView, les notes sont dans un state local mais `saveNotes()` n'est appele que manuellement via un bouton (lignes 75-78). Si l'utilisateur quitte avec le bouton retour sans sauvegarder, les notes sont perdues.

### 2.3 Page Index inutilisee

La route `/` pointe vers `ListenPage`, mais `Index.tsx` existe encore avec un contenu placeholder ("Welcome to Your Blank App"). Ce fichier est dead code.

### 2.4 Historique ECOS non persiste

`EcosTraining` stocke `completedStations` dans un `useState` local. Quand l'utilisateur quitte l'onglet Entrainement, tout l'historique de session est perdu. La table `trainingSessions` dans Dexie n'est jamais utilisee.

### 2.5 Deep link SDD fragile

`EcosPage` ne clear jamais `deepLinkSdd` apres ouverture. Si l'utilisateur ferme la SDD et revient, le deep link ne se re-declenche pas car le useEffect ne rerun pas (dependency array inclut `fichesSDD` qui ne change pas).

---

## 3. PROBLEMES UX/UI

### 3.1 Aucune indication de chargement SDD

Quand `useSddSeed()` est en cours (premier lancement), les listes SDD sont vides pendant plusieurs secondes sans feedback visuel (pas de skeleton, spinner ni message de chargement).

### 3.2 Bouton recherche globale flottant peut masquer du contenu

Le `BottomTabs` a un bouton recherche flottant positionne a `-top-5` qui chevauche potentiellement le contenu au-dessus de la barre.

### 3.3 Pas de scroll-to-top dans le Teleprompteur SDD

Quand on navigue entre SDD dans le teleprompteur, le scroll est reset dans `selectSDD()` mais pas toujours si on vient d'un deep link via `useEffect`.

### 3.4 Aucune accessibilite pour les boutons d'evaluation de la grille

Les criteres d'evaluation dans l'entrainement ECOS sont des `div` avec `onClick` mais sans `role="button"`, `tabIndex`, ni `aria-label`. Inaccessible au clavier.

---

## 4. PROBLEMES DE PERFORMANCE

### 4.1 Re-indexation sequentielle au seeding

Ligne 91 de `use-sdd-seed.ts` : `for (const sdd of all) await rebuildIndexForSDD(sdd)` -- rebuildIndex est appele sequentiellement pour chaque SDD (356 appels). Devrait etre batch ou parallelise.

### 4.2 useLiveQuery sans filtre sur fichesSDD

`EcosPage` et `TeleprompterPage` chargent **toutes les 356 SDD** avec `db.fichesSDD.orderBy('numero').toArray()` a chaque render, meme quand l'utilisateur ne consulte qu'un onglet different.

---

## 5. SECURITE / DONNEES

### 5.1 RLS policies trop permissives

Les tables `communication_scores` et `ecos_rules` ont des policies `RESTRICTIVE` avec `true` pour toutes les commandes. Cela signifie que n'importe quel utilisateur anonyme peut lire, modifier ou supprimer les scores de communication de tous les utilisateurs.

### 5.2 Pas d'authentification

Aucun systeme d'auth n'est implemente. Les donnees Supabase (scores communication) sont accessibles a tous via la cle anon.

---

## 6. PLAN DE CORRECTION PRIORITAIRE

### Phase 1 -- Bugs critiques (impact immediat)

| # | Tache | Fichier(s) |
|---|-------|------------|
| 1 | Passer la grille communication de 5 a 3 niveaux | `EcosTraining.tsx` |
| 2 | Corriger les ~30 mappings errones dans MANUAL_TITLE_MAP | `sdd-audit.ts` |
| 3 | Ajouter les ~40 keywords manquants dans MANUAL_TITLE_MAP | `sdd-audit.ts` |
| 4 | Ajouter le clear de `fichesSDD` dans le reset des Parametres | `SettingsPage.tsx` |

### Phase 2 -- Bugs fonctionnels (experience utilisateur)

| # | Tache | Fichier(s) |
|---|-------|------------|
| 5 | Corriger la mutation directe de `sdd.favori` | `SddDetailView.tsx` |
| 6 | Auto-save des notes SDD au blur/debounce | `SddDetailView.tsx` |
| 7 | Persister les sessions d'entrainement dans Dexie | `EcosTraining.tsx` |
| 8 | Ajouter un loading state pendant le seed SDD | `EcosPage.tsx`, `ListenPage.tsx` |
| 9 | Supprimer `Index.tsx` (dead code) | `Index.tsx` |

### Phase 3 -- Securite et qualite

| # | Tache | Fichier(s) |
|---|-------|------------|
| 10 | Resserrer les RLS policies ou ajouter l'auth | Supabase migrations |
| 11 | Ajouter des attributs d'accessibilite aux boutons de grille | `EcosTraining.tsx` |

---

## Details techniques des corrections Phase 1

### Correction 3 niveaux communication (Tache 1)

```text
EcosTraining.tsx:
- toggleCritere(): (currentNiveau + 1) % 3 au lieu de % 5
- getNiveauLabel(): 0=Insuffisant, 1=Satisfaisant, 2=Remarquable
- computeScore(): niveau / 2 au lieu de niveau / 4
```

### Correction MANUAL_TITLE_MAP (Taches 2-3)

Verifier chaque entree des familles IV et V contre `sdd-official-list.ts` et corriger les numeros. Ajouter les keywords manquants pour les batch entries non couvertes (ascite, coma, diabete type 1, etc.).

### Reset SDD dans Parametres (Tache 4)

```text
SettingsPage.tsx handleReset():
+ await db.fichesSDD.clear();
+ await db.trainingSessions.clear();
```

