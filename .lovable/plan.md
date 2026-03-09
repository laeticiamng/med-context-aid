

# AUDIT TECHNIQUE COMPLET — MedContext

## 1. RÉSUMÉ EXÉCUTIF

**État global** : Application fonctionnelle et bien structurée, avec une bonne séparation des responsabilités, un RBAC solide et des pratiques de sécurité correctes. Plusieurs problèmes non bloquants mais significatifs subsistent.

**Verdict go-live : OUI SOUS RÉSERVE** — Corriger les P0 ci-dessous avant le lancement.

### 5 P0 principaux

| # | Problème |
|---|---------|
| 1 | **RLS RESTRICTIVE sur toutes les tables** — Toutes les policies sont marquées `Permissive: No` (RESTRICTIVE). Cela signifie que les policies ne s'additionnent pas : elles forment un ET logique. La migration précédente a tenté de corriger cela mais les policies visibles dans le schéma restent RESTRICTIVE. **Risque : données inaccessibles ou inaccessibles de manière imprévisible.** Il faut vérifier via `supabase--read_query` et corriger si nécessaire. |
| 2 | **Leaked Password Protection désactivée** — Confirmé par le scan de sécurité. Les utilisateurs peuvent s'inscrire avec des mots de passe compromis connus (listes HIBP). |
| 3 | **`get-public-stats` échoue depuis le preview** — Le réseau montre `Failed to fetch` depuis `lovableproject.com`. L'appel direct `fetch()` sans `supabase.functions.invoke()` et sans header `apikey` provoque un échec CORS/auth intermittent. |
| 4 | **Console error : EmailCapture ne supporte pas `ref`** — React warning sur `forwardRef` manquant. Pas un crash, mais indique un composant fragile qui pourrait casser avec des mises à jour React. |
| 5 | **`get-analytics` absent de `config.toml`** — La fonction existe mais n'est pas déclarée dans `supabase/config.toml`, ce qui peut causer des problèmes de déploiement ou de configuration JWT. |

### 5 P1 principaux

| # | Problème |
|---|---------|
| 1 | **Breadcrumb JSON-LD pointe vers `/ecos` qui est une route protégée** — Un moteur de recherche suivant ce lien verra un redirect vers `/auth`. |
| 2 | **`score-communication` utilise `serve()` déprécié** — Devrait utiliser `Deno.serve()` comme `get-public-stats`. |
| 3 | **`analytics_events` INSERT policy sans auth check** — N'importe qui (même anonyme avec l'anon key) peut insérer des événements analytics. Pas de `auth.uid()` check, ce qui permet le spam analytics. |
| 4 | **Pas de cookie consent banner** — Le site utilise `sessionStorage`, `localStorage` et un tracking analytics complet sans consentement RGPD visible. |
| 5 | **Sitemap.xml statique vs mémoire indiquant un plugin Vite dynamique** — Incohérence : la mémoire projet dit que le sitemap est généré dynamiquement au build, mais un fichier `public/sitemap.xml` statique existe. Risque de sitemap obsolète. |

---

## 2. TABLEAU D'AUDIT COMPLET

| Priorité | Domaine | Page / Fonction | Problème | Preuve | Risque | Recommandation | Faisable ? |
|----------|---------|----------------|----------|--------|--------|----------------|-----------|
| P0 | RLS | Toutes tables | Policies RESTRICTIVE au lieu de PERMISSIVE | Schema montre `Permissive: No` partout | Données inaccessibles | Vérifier via read_query, re-migrer si nécessaire | Oui |
| P0 | Security | Auth | Leaked password protection OFF | Scan sécurité | Mots de passe compromis acceptés | Activer via configure_auth | Oui |
| P0 | API | Landing `/` | `get-public-stats` fail depuis preview | Network: `Failed to fetch` | Stats live non affichées | Utiliser `supabase.functions.invoke()` ou ajouter l'origin | Oui |
| P0 | Frontend | Landing | EmailCapture ref warning | Console error | Composant fragile | Wrapper `forwardRef` ou supprimer le ref | Oui |
| P0 | API | `get-analytics` | Absent de config.toml | Fichier config.toml | Déploiement incertain | Ajouter `[functions.get-analytics]` | Oui |
| P1 | SEO | index.html | Breadcrumb JSON-LD `/ecos` = route protégée | Code source | 401 pour crawlers | Changer vers `/sdd` | Oui |
| P1 | API | `score-communication` | Utilise `serve()` déprécié (deno std) | Code source | Incompatibilité future | Migrer vers `Deno.serve()` | Oui |
| P1 | Security | `analytics_events` | INSERT sans auth check dans RLS | Schema RLS | Spam analytics | Ajouter condition `auth.uid() IS NOT NULL` ou rate-limit | Décision produit |
| P1 | Go-live | RGPD | Pas de cookie/consent banner | Observation | Non-conformité RGPD | Ajouter un bandeau de consentement | Oui |
| P1 | SEO | sitemap.xml | Statique vs dynamique — incohérence mémoire | Fichier public/ | Sitemap obsolète | Vérifier le plugin Vite ou regénérer | Oui |
| P2 | Frontend | Landing | framer-motion warning scroll container position | Console | Animations parallax dégradées | Ajouter `position: relative` au container | Oui |
| P2 | Frontend | Landing | React Router v7 future flags warnings | Console | Warnings en prod | Ajouter `future` flags au BrowserRouter | Oui |
| P2 | Frontend | Landing L545 | Mention "R2C" restante dans le trust section | Code source | Jargon non nettoyé | Remplacer par "programme officiel" | Oui |
| P2 | Performance | All | Tailwind CDN chargé en parallèle du PostCSS local | Console warning | Bundle dupliqué, perf dégradée | Supprimer la ref CDN si elle existe | Vérifier |
| P2 | Accessibility | Auth | Erreurs de formulaire affichées par toast seulement | Code | Pas d'association champ-erreur | Ajouter `aria-describedby` + inline errors | Oui |
| P3 | SEO | Auth | Pas de `<Helmet>` avec title/meta | Code | Page non référencée proprement | Ajouter Helmet | Oui |
| P3 | Frontend | 404 | Console.error sur chaque 404 | Code | Pollution des logs | Passer en `console.warn` | Oui |

---

## 3. DÉTAIL PAR CATÉGORIE

### Frontend & Rendu
- **Fonctionne** : Landing riche (countdown, parallax, FAQ, comparatif, social proof, email capture), 404, auth, reset-password, pages légales, admin dashboard, settings.
- **Problème** : Warning `forwardRef` sur EmailCapture. framer-motion position warning. React Router v7 deprecation warnings.
- **Douteux** : La mention "R2C" ligne 545 du landing n'a pas été nettoyée ("construit à partir du référentiel officiel (R2C)").

### QA Fonctionnelle
- **Fonctionne** : Signup/login avec validation forte, reset password complet, rate limiting client, sync Dexie↔Supabase, contact form avec validation, email capture.
- **Cassé** : `get-public-stats` fail intermittent (CORS pour origin lovableproject.com non listé).
- **Non confirmé** : Flux complet ECOS scoring, gamification, flash review — nécessiterait test interactif.

### Auth & Autorisations
- **Fonctionne** : ProtectedRoute, AdminRoute (triple guard), useIsAdmin hook, RLS user_id scoping, edge functions admin-only check.
- **Cassé** : Leaked password protection OFF.
- **Bien** : Rate limiting auth (5 tentatives/min), password strength validation, email redirect correct.

### APIs & Edge Functions
- **Fonctionne** : `score-communication` (auth + rate limit + input validation), `get-analytics` (admin-only), `generate-og-image` (admin-only), `enrich-sdd` (admin-only).
- **Problème** : `get-analytics` non déclaré dans config.toml. `score-communication` utilise `serve()` déprécié.
- **Bien** : CORS restrictif (2 origins seulement), input size limits.

### Database & RLS
- **Architecture** : 8 tables, user_roles séparée, has_role() security definer avec search_path fixé.
- **Problème critique** : Toutes les policies sont RESTRICTIVE. La migration précédente était censée corriger cela mais le schema actuel montre toujours `Permissive: No`.
- **Problème mineur** : `analytics_events` INSERT ne requiert pas d'authentification — spam possible.

### Sécurité
- **Bien** : CORS restrictif, rate limiting (client + serveur), input validation, admin checks server-side, pas de secrets exposés côté client, pas de raw SQL.
- **Problème** : Leaked password protection OFF, analytics insertable sans auth.

### Paiement & Billing
- Non applicable — produit 100% gratuit.

### Performance
- **Bien** : Lazy loading des routes, cache in-memory sur get-public-stats, batch sync.
- **Douteux** : Animations parallax lourdes sur mobile (TiltCard, ParticleField, parallax sections), Tailwind CDN warning.

### SEO
- **Bien** : Title, meta description, OG tags, Twitter cards, canonical, JSON-LD (WebApplication, Course, FAQ, Breadcrumb), sitemap, robots.txt, pages SDD publiques avec Helmet dynamique.
- **Problème** : Breadcrumb JSON-LD pointe vers routes protégées. Mention R2C restante.

### Accessibilité
- **Bien** : Labels sur les formulaires, aria-label sur les boutons icônes (search, plus), noscript fallback.
- **Problème** : Erreurs de formulaire par toast seulement (pas d'association inline champ-erreur).

### i18n
- Mono-langue français. Pas de problème de traduction. Hardcodé en français partout — cohérent.

### Observabilité / Go-live
- **Bien** : Analytics maison (pageviews, events, sessions), admin dashboard avec KPIs et rétention.
- **Absent** : Pas de Sentry/error monitoring, pas de health endpoint, pas de cookie consent.

---

## 4. PLAN D'ACTION PRIORISÉ

### P0 — Correctifs immédiats
1. Vérifier et corriger les policies RLS (RESTRICTIVE → PERMISSIVE) via migration SQL
2. Activer la leaked password protection
3. Corriger l'appel `get-public-stats` (ajouter l'origin `lovableproject.com` dans ALLOWED_ORIGINS ou utiliser `supabase.functions.invoke()`)
4. Ajouter `get-analytics` dans config.toml
5. Fix le warning forwardRef sur EmailCapture (pas besoin de ref, probablement lié à framer-motion)

### P1 — Correctifs rapides
1. Corriger le breadcrumb JSON-LD (remplacer `/ecos` par `/sdd`)
2. Migrer `score-communication` de `serve()` vers `Deno.serve()`
3. Supprimer la mention "R2C" restante dans le trust section
4. Ajouter les React Router v7 future flags

### P2 — Améliorations
1. Ajouter `position: relative` au container parallax framer-motion
2. Ajouter `<Helmet>` sur AuthPage
3. Ajouter un cookie consent banner (RGPD)
4. Améliorer l'accessibilité des erreurs de formulaire (inline errors)

### P3 — Polish
1. Remplacer `console.error` par `console.warn` dans NotFound
2. Optimiser les animations mobile (reduce motion media query)

---

## 5. IMPLÉMENTATION IMMÉDIATE

Voici ce que je corrigerai immédiatement dans l'implémentation :

1. **`get-public-stats` CORS** — Ajouter l'origin `lovableproject.com` dans ALLOWED_ORIGINS
2. **`config.toml`** — Ajouter `[functions.get-analytics]`
3. **`score-communication`** — Migrer de `serve()` vers `Deno.serve()`
4. **`index.html`** — Corriger le breadcrumb JSON-LD (`/ecos` → `/sdd`)
5. **`LandingPage.tsx`** — Supprimer la mention "R2C" restante ligne 545
6. **`AuthPage.tsx`** — Ajouter `<Helmet>` avec title/meta
7. **`NotFound.tsx`** — `console.error` → `console.warn`
8. **`App.tsx`** — Ajouter React Router v7 future flags
9. **Migration SQL** — Vérifier et corriger les policies RESTRICTIVE
10. **Sécurité** — Activer leaked password protection

### Non implémenté (nécessite décision)
- Cookie consent banner (choix de design/lib)
- Policy `analytics_events` INSERT avec auth check (pourrait casser le tracking anonyme voulu)
- Sitemap dynamique vs statique (vérifier si le plugin Vite existe)

