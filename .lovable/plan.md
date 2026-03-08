

# Audit complet pre-production -- MedContext

## Synthese executive

L'application est globalement bien structuree. L'audit identifie **14 findings** classes par severite. Les corrections P0 sont indispensables avant mise en production.

---

## SECURITE (7 findings)

### P0-SEC-1 : `enrich-sdd` sans authentification
La Edge Function `enrich-sdd` n'a **aucune verification d'authentification** (pas de check `Authorization` header) et `verify_jwt = false` dans config.toml. N'importe qui peut appeler cette fonction et consommer des credits IA.

**Action** : Ajouter une verification auth (comme dans `score-communication`) + passer `verify_jwt = true` ou garder false mais verifier le token manuellement.

### P0-SEC-2 : `generate-og-image` sans authentification
Meme probleme : pas de verification auth, consomme des credits IA Lovable. Accessible publiquement.

**Action** : Ajouter un check auth + role admin, ou supprimer si l'image OG est deja generee.

### P0-SEC-3 : `get-public-stats` utilise `SERVICE_ROLE_KEY` sans restriction
Cette fonction publique (`verify_jwt = false`) bypasse toutes les RLS avec le service role key. Bien que les queries soient en lecture seule avec `count`, c'est un risque si le code evolue.

**Action** : Limiter les queries, ajouter un cache, ou verifier que seuls des counts sont retournes.

### P1-SEC-4 : ResetPasswordPage valide min 6 caracteres au lieu de 8
`ResetPasswordPage.tsx` ligne 34 : `password.length < 6` alors que la politique front est min 8 + majuscule/minuscule/chiffre dans `AuthPage.tsx`. Incoherence.

**Action** : Appliquer `validatePassword()` identique a `AuthPage` dans `ResetPasswordPage`.

### P1-SEC-5 : CORS `Access-Control-Allow-Origin: *` sur toutes les Edge Functions
Toutes les fonctions utilisent `"*"` comme origin. En production, restreindre au domaine de l'app.

**Action** : Remplacer par `https://med-context-ear.lovable.app` (et le domaine custom si applicable).

### P1-SEC-6 : Rate limiting uniquement cote client (localStorage)
`checkClientRateLimit` dans `rate-limit.ts` est trivial a contourner (supprimer localStorage). Aucun rate limiting server-side sur les Edge Functions sensibles (`enrich-sdd`, `score-communication`).

**Action** : Ajouter un rate limit basique server-side (par user_id, en memoire ou via table).

### P2-SEC-7 : `admin_retention_alert` dans localStorage
`AdminPage.tsx` stocke des donnees de retention dans localStorage. Pas un risque de securite direct mais les donnees admin ne devraient pas etre accessibles cote client a tout utilisateur.

**Action** : Faible priorite, considerer un nettoyage.

---

## FIABILITE / BUGS (3 findings)

### P1-BUG-1 : Sitemap pointe vers un mauvais domaine
`vite.config.ts` ligne 15 : `const BASE = 'https://medcontext.lovable.app'` au lieu de `'https://med-context-ear.lovable.app'`.

**Action** : Corriger le BASE URL du sitemap.

### P1-BUG-2 : `score-communication` verify_jwt = false mais verifie manuellement
C'est correct fonctionnellement mais la double couche (config false + check manuel) peut preter a confusion. Pas un bug, mais a documenter.

### P2-BUG-3 : `useCountdown` eslint-disable pour exhaustive-deps
Le `calc` dans `useCountdown` est recree a chaque render mais n'est pas dans les deps du `useEffect`. Fonctionne mais anti-pattern.

---

## PERFORMANCE (2 findings)

### P1-PERF-1 : `syncAll` telecharge TOUTES les lignes sans pagination
`sync.ts` fait `supabase.from('...').select('*').eq('user_id', userId)` sans limit. Si un utilisateur a > 1000 fiches, les resultats seront tronques silencieusement (limite Supabase par defaut).

**Action** : Ajouter `.limit(10000)` ou paginer.

### P2-PERF-2 : LandingPage ~557 lignes, composant monolithique
Performance de premier chargement impactee. Les sections pourraient etre lazy-loaded.

---

## SEO / PRODUCTION (2 findings)

### P1-SEO-1 : `canonical` URL incoherente
`index.html` utilise `https://med-context-ear.lovable.app/` comme canonical mais le sitemap utilise `https://medcontext.lovable.app`. Incoherence domaine.

### P2-SEO-2 : Pas de `robots.txt` dynamique
`public/robots.txt` existe mais n'a pas ete verifie pour inclure le sitemap URL correct.

---

## PLAN D'ACTION RECOMMANDE

| # | Finding | Priorite | Effort |
|---|---------|----------|--------|
| 1 | Ajouter auth a `enrich-sdd` | P0 | 15 min |
| 2 | Securiser ou supprimer `generate-og-image` | P0 | 10 min |
| 3 | Corriger validation mdp dans `ResetPasswordPage` | P1 | 5 min |
| 4 | Corriger BASE URL du sitemap | P1 | 2 min |
| 5 | Restreindre CORS aux domaines de prod | P1 | 10 min |
| 6 | Ajouter rate limiting server-side | P1 | 30 min |
| 7 | Gerer la limite 1000 rows dans sync | P1 | 20 min |
| 8 | Nettoyage localStorage admin | P2 | 5 min |

### Ce qui est deja bien fait
- RBAC via `user_roles` + `has_role()` security definer : correct
- RLS sur toutes les tables : bien configure
- Admin page protegee par `ProtectedRoute` + `useIsAdmin` : double verif
- `get-analytics` verifie auth + role admin server-side : correct
- `score-communication` verifie auth server-side : correct
- Validation payloads server-side (champs inconnus rejetes) : correct
- Politique mdp front (AuthPage) : correcte
- Client-side rate limiting : present (complement, pas remplacement)
- PWA manifest, SEO structured data, meta tags : complets
- Error boundaries implicites via try/catch partout

