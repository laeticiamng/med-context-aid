

# Plan : ECOS Excellence -- Les 5 fonctionnalites prioritaires pour 20/20

Ce plan cible les 5 actions a plus fort impact direct sur ta note ECOS, dans l'ordre de priorite que tu as defini.

---

## 1. Repetition espacee intelligente (Spaced Repetition)

**Objectif** : Les SDD mal maitrisees reviennent automatiquement plus souvent en revision flash.

- Ajouter les champs `easeFactor`, `interval`, `nextReviewDate` au type `FicheSDD` et a la DB (version 4 de Dexie)
- Implementer l'algorithme SM-2 (SuperMemo) dans un nouveau fichier `src/lib/spaced-repetition.ts`
- Modifier `EcosFlashReview.tsx` pour ajouter un mode "Repetition espacee" : filtre automatiquement les cartes dont `nextReviewDate <= aujourd'hui`, triees par urgence
- Apres chaque evaluation (maitrisee / en cours / non vue), recalculer `interval` et `nextReviewDate`
- Afficher dans le dashboard le nombre de cartes "a revoir aujourd'hui"

## 2. Tableau de progression par competence officielle (10 domaines ECOS)

**Objectif** : Voir tes forces et faiblesses par domaine d'evaluation officiel.

- Enrichir `EcosDashboard.tsx` avec une section "Progression par domaine"
- Pour chaque domaine ECOS (les 11 definis dans `DOMAINES_ECOS`), calculer :
  - Nombre de SDD concernees (via `domainesECOS` de chaque fiche)
  - Pourcentage maitrisees vs total
  - Score moyen des stations d'entrainement liees
- Afficher sous forme de barres horizontales avec code couleur (rouge/orange/vert)
- Ajouter une section "Top 5 SDD les moins revisees" pour cibler les lacunes

## 3. Mode station 8 minutes realiste avec timer sonore

**Objectif** : Simuler le stress reel de l'examen avec feedback audio.

- Modifier `EcosTraining.tsx` :
  - Ajouter un son d'alerte a 2 minutes restantes (beep simple via `AudioContext` Web API, pas de fichier externe)
  - Ajouter un son de fin de station a 0:00
  - Timer visible en grand format avec changement de couleur progressif (vert > orange > rouge) -- deja partiellement implemente
  - Vibration du telephone a 1 minute restante (via `navigator.vibrate` si disponible)
- Ajouter un toggle "Mode examen realiste" dans le selecteur de mode qui active : son + vibration + interdiction de pause

## 4. Export PDF "Je dis / Je fais / Je conclus"

**Objectif** : Generer une fiche de revision papier optimisee pour l'oralisation.

- Creer `src/lib/pdf-export.ts` utilisant la generation HTML-to-print (via `window.print()` avec CSS `@media print`)
- Pour chaque SDD, generer un format structure :
  - En-tete : numero, titre, famille, tombabilite
  - "JE DIS" : phrases cles + annonce + communication
  - "JE FAIS" : interrogatoire + examen + bilan + gestes
  - "JE CONCLUS" : strategie diagnostique + traitement + surveillance + education
  - Encadre : reflexes ECOS + pieges frequents
- Ajouter un bouton "Exporter PDF" dans `SddDetailView.tsx`
- Ajouter un bouton "Exporter tout le paquet" dans le dashboard pour impression batch

## 5. Badge "Valide College" vs "Enrichi IA" par fiche

**Objectif** : Transparence sur la source du contenu pour renforcer la confiance.

- Ajouter un champ `sourceValidation: 'college' | 'ia_enrichi' | 'stub'` au type `FicheSDD`
- Dans `sdd-audit.ts`, marquer les fiches issues des batches principaux comme `'college'` et les stubs comme `'stub'`
- Afficher un badge visuel dans `SddDetailView.tsx` et dans les cartes de l'explorateur :
  - Vert "Ref. College" pour les fiches validees
  - Jaune "Enrichi IA" pour les contenus generes
  - Gris "Minimal" pour les stubs
- Ajouter un filtre par source dans l'explorateur SDD

---

## Details techniques

### Fichiers crees
- `src/lib/spaced-repetition.ts` -- algorithme SM-2
- `src/lib/pdf-export.ts` -- generation impression

### Fichiers modifies
- `src/lib/ecos-types.ts` -- nouveaux champs (`easeFactor`, `interval`, `nextReviewDate`, `sourceValidation`)
- `src/lib/db.ts` -- migration DB version 4 avec nouveaux index
- `src/lib/sdd-audit.ts` -- attribution du champ `sourceValidation`
- `src/components/ecos/EcosFlashReview.tsx` -- mode repetition espacee
- `src/components/ecos/EcosDashboard.tsx` -- progression par domaine + cartes a revoir aujourd'hui
- `src/components/ecos/EcosTraining.tsx` -- timer sonore + mode examen realiste
- `src/components/ecos/SddDetailView.tsx` -- badge source + bouton export PDF
- `src/pages/EcosPage.tsx` -- seeding avec `sourceValidation`

### Dependances
Aucune nouvelle dependance npm requise. Tout est realise avec les API web natives (AudioContext, navigator.vibrate, window.print, CSS @media print).

