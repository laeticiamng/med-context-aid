
# Audit Beta Testeur Complet -- MedContext

## Vue d'ensemble de l'application

MedContext est une application mobile-first (PWA) pour etudiants en medecine, articulee autour de 6 pages principales : Ecoute (reconnaissance vocale + matching contextuel), Fiches (CRUD fiches medicales), Teleprompteur (lecture de fiches/SDD), ECOS (base de 356 SDD + entrainement + dashboard), Historique (sessions d'ecoute), Parametres. Une recherche globale est disponible via le bouton flottant de la barre de navigation.

---

## 1. BUGS ET PROBLEMES FONCTIONNELS IDENTIFIES

### 1.1 Page Historique non accessible depuis la navigation
La page `/historique` existe dans le routeur mais **n'apparait pas dans la barre de navigation** (`BottomTabs`). Les 5 onglets sont : Ecoute, Fiches, Teleprompteur, ECOS, Parametres. L'historique est inaccessible sauf par URL directe.

**Correction** : Remplacer l'onglet Parametres par Historique dans la barre, ou ajouter un 6e onglet, ou rendre Historique accessible depuis la page Ecoute.

### 1.2 SDD stubs trop nombreuses (~160/356)
Apres le fix du remapping strict, environ 160 SDD sont des fiches minimales (stub) sans contenu reel. Le dashboard "Qualite des sources" montre ce desequilibre. Un beta testeur verrait beaucoup de fiches vides.

**Correction** : Enrichir en batch via l'edge function `enrich-sdd` ou ameliorer les mappings manuels dans `MANUAL_TITLE_MAP`.

### 1.3 Disclaimer bloquant sans possibilite de fermer
Le `DisclaimerModal` empeche la fermeture (`onOpenChange={() => {}}` + `onPointerDownOutside` bloque). C'est voulu, mais un beta testeur pourrait trouver ca rigide. Pas de bug, mais UX a noter.

### 1.4 Pas de gestion d'erreur sur l'enrichissement IA
Si l'edge function `enrich-sdd` echoue (quota, timeout), le message d'erreur est generique. Pas de retry automatique.

### 1.5 Export PDF potentiellement lent
`printSddSheet(fichesSDD)` avec 356 SDD d'un coup pourrait etre tres lent ou crasher le navigateur.

---

## 2. PROBLEMES UX / MOBILE

### 2.1 Barre de navigation a 5 onglets + bouton flottant
Sur petit ecran, 5 onglets + un bouton flottant Search au milieu cree un chevauchement potentiel. Le bouton Search se superpose au 3e onglet (Teleprompteur).

### 2.2 Loading state trop rapide pour etre vu
Comme constate precedemment, le loading skeleton des SDD est quasi invisible car le seed est trop rapide. Un delai minimum de 300-500ms ameliorerait la perception.

### 2.3 Pas de feedback visuel sur le reset de base
Apres "Tout supprimer" dans les parametres, l'app fait un `window.location.reload()`. Le rechargement est brutal sans transition.

### 2.4 Mode d'entrainement ECOS sans scenarios
Si les SDD n'ont pas de `scenariosExemples`, l'entrainement affiche "Aucun scenario disponible". C'est le cas pour les stubs.

### 2.5 Pas d'onboarding / tutoriel
Un nouveau beta testeur arrive sur la page d'ecoute sans comprendre ce que fait l'app. Aucun guide.

---

## 3. PROBLEMES DE PERFORMANCE

### 3.1 Requetes Dexie non optimisees
`useLiveQuery(() => db.fichesSDD.orderBy('numero').toArray())` est appele dans EcosPage ET TeleprompterPage ET GlobalSearch simultanement. Chaque instance charge les 356 SDD en memoire.

### 3.2 Index de recherche reconstruit a chaque seed
`rebuildIndexForSDD` est appele pour chaque SDD individuellement en boucle (`for (const sdd of all) await rebuildIndexForSDD(sdd)`), soit 356 operations sequentielles.

### 3.3 Pas de virtualisation des listes
Les listes de 356 SDD sont rendues d'un coup dans le DOM sans virtualisation (react-window ou similaire).

---

## 4. SECURITE ET DONNEES

### 4.1 RLS trop permissives
Les tables `communication_scores` et `ecos_rules` ont des politiques `true` pour ALL. Tout utilisateur anonyme peut lire/ecrire/supprimer toutes les donnees. Pas d'authentification implementee.

### 4.2 Pas d'authentification
Aucun systeme de login. Toutes les donnees sont locales (IndexedDB) ou accessibles publiquement (Supabase sans auth).

### 4.3 Donnees sensibles en local uniquement
Les fiches, sessions et notes sont stockees uniquement dans IndexedDB. Pas de sync cloud. Un clear du navigateur = perte totale.

---

## 5. PLAN DE CORRECTIONS PRIORITAIRES

### Phase 1 -- Bugs critiques (priorite haute)
1. **Rendre la page Historique accessible** : Ajouter un lien vers `/historique` dans la navigation ou la page d'ecoute
2. **Corriger le chevauchement du bouton Search** dans la nav bottom sur petits ecrans

### Phase 2 -- UX et robustesse
3. **Ajouter un delai minimum au loading state** (300ms) pour que le spinner soit toujours visible
4. **Ameliorer le message d'erreur de l'enrichissement IA** avec un bouton retry
5. **Ajouter un compteur de SDD enrichies vs stubs** visible dans le dashboard pour que le testeur comprenne l'etat de la base

### Phase 3 -- Performance
6. **Batching du rebuild d'index** : grouper les operations `rebuildIndexForSDD` au lieu de les faire une par une
7. **Virtualiser la liste SDD** avec un composant de scroll virtuel

### Phase 4 -- Securite
8. **Restreindre les politiques RLS** sur `communication_scores` et `ecos_rules`
9. **Implementer l'authentification** si les donnees doivent etre partagees entre appareils

---

## 6. DETAILS TECHNIQUES DES CORRECTIONS PHASE 1-2

### Correction 1 : Navigation Historique
Fichier : `src/components/BottomTabs.tsx`
- Option A : Remplacer l'onglet "Parametres" par "Historique" et deplacer Parametres dans un menu accessible depuis le header
- Option B : Ajouter l'historique comme sous-section de la page Ecoute

### Correction 2 : Delai minimum loading
Fichier : `src/hooks/use-sdd-seed.ts`
- Ajouter un `Promise.all([seedPromise, new Promise(r => setTimeout(r, 400))])` pour garantir un affichage minimum du skeleton

### Correction 3 : Retry enrichissement
Fichier : `src/components/ecos/SddDetailView.tsx`
- Wraper l'appel `enrichWithAI` avec un compteur de retry (max 2) et un message contextuel

### Correction 4 : Batching index
Fichier : `src/hooks/use-sdd-seed.ts`
- Remplacer la boucle `for...of` par un traitement par lots de 50 avec `Promise.all`
