

# AUDIT BÊTA-TESTEUR NON TECHNIQUE — MedContext

---

## 1. RÉSUMÉ EXÉCUTIF

**Ce que comprend un novice en arrivant :** C'est un outil gratuit pour des étudiants en médecine qui préparent les "ECOS" (un examen). Le site est bien présenté, le hero est clair, la promesse "gratuit" est immédiatement visible.

**Ce qu'il ne comprend PAS :**
- Le mot "ECOS" n'est jamais expliqué avant d'être utilisé massivement. Un étudiant D1-D2 ou un curieux ne sait pas ce que c'est.
- "Situations de départ" = jargon opaque pour un primo-visiteur.
- La navigation interne (barre du bas) utilise des labels cryptiques : "Dictée", "Entraînement", "ECOS" — sans contexte.
- Après inscription, l'onboarding tutoriel parle immédiatement de "dictée intelligente", "mode manuel", "épingler une fiche" — trop technique, trop vite.

### 5 plus gros freins
1. **Jargon non expliqué** — "ECOS", "SDD", "Situations de départ", "stations" sont utilisés comme si tout le monde savait.
2. **Aucune preuve sociale visible** — La section "communauté" ne s'affiche que si `liveStats` retourne des données. Si 0 utilisateurs, rien ne s'affiche. Pas de témoignages.
3. **Navigation interne confuse** — 6 onglets en bas dont "Dictée" (= écoute micro) et "Entraînement" (= téléprompter) ne sont pas intuitifs.
4. **Le CTA "Refuser tout" pour les cookies est ambigu** — Le bouton dit "Refuser tout" mais le label technique est `essential`. Un novice peut penser qu'il refuse le site.
5. **Pages internes sans explication** — La page "Dictée" (ListenPage) s'ouvre sur un écran technique avec sliders, seuil de confiance, taille de buffer — un novice est perdu.

### 5 priorités absolues
1. Ajouter une phrase d'accroche qui explique "ECOS" en une ligne sur le hero.
2. Renommer les onglets de navigation pour qu'un novice comprenne instantanément.
3. Simplifier le libellé du cookie consent ("Essentiels uniquement" au lieu de "Refuser tout").
4. Ajouter un sous-titre ou tooltip d'explication sur chaque page interne.
5. Ajouter au moins un élément de preuve sociale statique (même sans stats dynamiques).

---

## 2. TABLEAU D'AUDIT COMPLET

| Priorité | Page / Zone | Problème observé | Ressenti novice | Impact | Recommandation | Faisable ? |
|----------|-------------|-----------------|-----------------|--------|---------------|------------|
| P0 | Landing / Hero | "ECOS" jamais défini | "C'est quoi ECOS ?" | Confusion immédiate | Ajouter "(Examens Cliniques Objectifs Structurés)" après la première mention | Oui |
| P0 | Bottom tabs | "Dictée" = incompréhensible, "Entraînement" = vague | "Qu'est-ce que Dictée fait ?" | Abandon navigation | Renommer : "Écoute" → "Micro", "Entraînement" → "Réviser", ou ajouter descriptions | Oui |
| P0 | Cookie consent | "Refuser tout" semble hostile | "Est-ce que je refuse le site ?" | Peur, fermeture | Changer en "Essentiels uniquement" | Oui |
| P1 | Landing | Preuve sociale absente si stats = 0 | "Personne n'utilise ça ?" | Confiance brisée | Ajouter un fallback texte statique | Oui |
| P1 | Landing / comparatif | "Prép. ECOS" — c'est quoi ? | Concurrents non identifiables | Comparatif inutile | Ajouter des noms/liens ou supprimer | Oui |
| P1 | ListenPage | Sliders techniques visibles (seuil, buffer, anti-flicker) | "C'est un logiciel d'ingénieur" | Fuite | Cacher les réglages avancés par défaut, ne montrer que le bouton micro | Non (décision produit) |
| P1 | Console | Warning `forwardRef` sur `ParallaxSection` et `CookieConsent` | Invisible mais dégradation | Instabilité | Fix forwardRef sur les 2 composants | Oui |
| P2 | Landing / FAQ | 10 FAQ = trop long, scroll fatigant | "Encore du texte…" | Drop-off | Réduire à 5-6 FAQ les plus utiles | Oui |
| P2 | Auth page | "Créez votre compte" sans bénéfice rappelé | "Pourquoi je m'inscris ?" | Hésitation | Ajouter 2-3 bullet points de bénéfices sous le titre | Oui |
| P2 | Footer | "EMOTIONSCARE SASU — SIREN" en footer mais jamais mentionné qui c'est | "C'est qui ?" | Confiance faible | Ajouter "Édité par EMOTIONSCARE" ou une phrase "à propos" | Oui |
| P2 | 404 page | Bien faite, rien à signaler | OK | — | — | — |
| P2 | Contact page | Bien faite, claire, formulaire fonctionnel | OK | — | — | — |
| P3 | Landing | Email capture "Recevoir un rappel" — rappel de quoi ? | Confusion légère | Engagement faible | Préciser "Rappel 1 semaine avant les ECOS 2026" directement dans le bouton | Oui |
| P3 | Bottom tabs | Le bouton "Recherche" central est un cercle bleu mais pas labellisé clairement | "C'est quoi le rond bleu ?" | Confusion mineure | OK mais pourrait avoir un label plus visible | Non prioritaire |
| P3 | Landing | "Conçu par des étudiants en médecine, pour des étudiants en médecine" suivi de "open-source" | "Open-source c'est quoi ?" | Confusion mineure pour non-tech | Remplacer par "Projet indépendant et gratuit" | Oui |

---

## 3. AMÉLIORATIONS PRIORITAIRES À IMPLÉMENTER

### Textes à réécrire
1. **Hero subtitle** : Ajouter "(Examens Cliniques Objectifs Structurés)" après première mention ECOS
2. **Cookie consent** : "Refuser tout" → "Essentiels uniquement"
3. **Trust section** : "open-source" → "indépendant et gratuit"
4. **Email capture button** : "Recevoir un rappel" → "Rappel avant les ECOS"

### Composants à corriger
1. **ParallaxSection** : ajouter `forwardRef` (warning console)
2. **CookieConsent** : toujours un warning forwardRef à corriger

### Logique à améliorer
1. **Social proof fallback** : afficher un texte statique si `liveStats` est null ou vide

### FAQ à réduire
Garder les 6 FAQ les plus pertinentes, retirer les 4 redondantes.

---

## 4. PLAN D'IMPLÉMENTATION

### Fichiers à modifier :

**`src/pages/LandingPage.tsx`** :
- Hero : ajouter "(Examens Cliniques Objectifs Structurés)" après "ECOS" dans la première mention
- Social proof : ajouter un fallback statique quand `liveStats` est null/vide
- Trust section : remplacer "open-source" par "indépendant et gratuit"
- Réduire les FAQ de 10 à 6
- Email capture bouton : "Rappel avant les ECOS"
- `ParallaxSection` : wrapper avec `React.forwardRef`

**`src/components/CookieConsent.tsx`** :
- "Refuser tout" → "Essentiels uniquement"

### Fichiers non modifiés (décisions produit requises) :
- Renommer les onglets BottomTabs (impact UX majeur, nécessite validation)
- Simplifier ListenPage (masquer réglages avancés)

