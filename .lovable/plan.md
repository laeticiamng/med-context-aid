

# AUDIT TECHNIQUE — MedContext (Itération 2)

## RÉSUMÉ EXÉCUTIF

**Verdict : OUI SOUS RÉSERVE** — La plupart des P0 du premier audit ont été corrigés. Il reste 2 P0 et quelques P1.

### P0 restants

| # | Problème |
|---|---------|
| 1 | **JSON-LD corrompu dans `index.html`** — Ligne 61 contient du texte dupliqué/tronqué : `"url": "https://president-cockpit-hq.lovable.app/RE SASU", "url": "https://president-cockpit-hq.lovable.app/"`. Ligne 66 aussi : `EMOTIONSCARE SASU", "url": "https://president-cockpit-hq.lovable.app/ "provider":`. Le JSON est invalide. Google ne pourra pas parser les structured data. |
| 2 | **CookieConsent forwardRef warning** — Console montre 3 erreurs React : `Function components cannot be given refs` sur CookieConsent + AnimatePresence. Le composant est rendu directement dans AppShell et framer-motion tente de passer un ref. |

### P1 restants

| # | Problème |
|---|---------|
| 1 | **Analytics trackEvent ignore le consentement cookies** — `trackEvent()` dans `use-analytics.ts` insère toujours dans `analytics_events` sans vérifier `getAnalyticsConsent()`. Le bandeau cookies est cosmétique. |
| 2 | **`analytics_events` INSERT sans auth check** — La RLS policy `Permissive validated inserts` est RESTRICTIVE et ne vérifie pas `auth.uid()`. N'importe qui avec l'anon key peut spammer. |
| 3 | **Leaked Password Protection** — Toujours non activée (nécessite action manuelle). |

---

## PLAN D'IMPLÉMENTATION

### 1. Fix JSON-LD corrompu dans `index.html` (P0)
Réécrire proprement les lignes 61 et 66 du JSON-LD :
- Ligne 61 : `"creator": { "@type": "Organization", "name": "EMOTIONSCARE SASU", "url": "https://president-cockpit-hq.lovable.app/" }`
- Ligne 66 : Corriger le Course provider pour séparer correctement les objets JSON

### 2. Fix CookieConsent forwardRef (P0)
Le composant `CookieConsent` reçoit un ref depuis le rendu dans AppShell. La solution est de ne PAS le rendre conditionnellement via un pattern qui passe des refs, ou d'envelopper le composant avec `React.forwardRef`. Puisque le composant gère sa propre visibilité interne via `AnimatePresence`, le problème vient de `motion.div` et `AnimatePresence` dans la version actuelle de framer-motion (v12). La solution : retourner `null` quand non visible au lieu d'utiliser `AnimatePresence`, ou conditionner le rendu dans le parent.

### 3. Conditionner analytics au consentement (P1)
Dans `src/hooks/use-analytics.ts`, importer `getAnalyticsConsent` et ne pas insérer si le consentement n'est pas donné :
```ts
import { getAnalyticsConsent } from '@/components/CookieConsent';
export async function trackEvent(...) {
  if (!getAnalyticsConsent()) return;
  // ...existing code
}
```

### 4. Rappel actions manuelles
- Activer leaked password protection via les paramètres d'authentification
- `analytics_events` INSERT policy : décision produit (tracker anonyme vs auth-only)

