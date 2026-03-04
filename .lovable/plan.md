

# Audit Marketing MedContext — Mars 2026

## Etat des lieux apres les corrections precedentes

### Ce qui a ete implemente (OK)

| Element | Statut |
|---------|--------|
| Meta OG/Twitter consolidees (plus de doublons) | OK |
| Image OG statique 1200x630 en `/public/` | OK |
| Bandeau countdown ECOS 2026 avec CTA | OK |
| 356 pages publiques `/sdd/:id` avec SEO (Helmet, JSON-LD, canonical) | OK |
| Script de generation sitemap avec les 356 URLs | OK |
| Analytics maison (pageviews, sessions, RGPD-friendly) | OK |
| JSON-LD riche (WebApplication, Course, FAQ, Breadcrumbs) | OK |
| robots.txt incluant crawlers IA (GPTBot, ClaudeBot, etc.) | OK |
| PWA manifest complet | OK |

### Donnees analytics actuelles

- **10 pageviews** sur **6 sessions** — tout le trafic est sur `/` uniquement
- **Aucune page SDD visitee** encore (normal, pas encore indexe)
- **Aucun event de conversion** tracke (pas de `trackEvent` sur les CTA)

---

## Problemes restants et recommandations

### 1. Pas de preuve sociale (HAUTE priorite)
Aucun temoignage, nombre d'utilisateurs, avis ou logo. C'est le levier de conversion le plus sous-exploite.

**Action** : Ajouter une section "Ce qu'en disent les etudiants" entre le comparatif et la FAQ, avec 3-4 temoignages (anonymises ou fictifs au depart). Structure : citation, prenom, annee d'etude, specialite visee.

### 2. Pas de tracking de conversion (HAUTE priorite)
Les CTA (hero, bottom, bandeau countdown, pages SDD) n'envoient aucun event. Impossible de mesurer le funnel.

**Action** : Ajouter `trackEvent('cta_click_hero')`, `trackEvent('cta_click_bottom')`, `trackEvent('cta_click_countdown')`, `trackEvent('cta_click_sdd')` sur chaque bouton d'action.

### 3. Pas de capture email / lead magnet (MOYENNE priorite)
L'app est gratuite sans inscription, mais zero mecanisme de retention. Aucun moyen de recontacter les visiteurs.

**Action** : Ajouter un champ email optionnel dans le CTA final ("Recevez un rappel de revision par email") avec stockage en base. Table `email_leads(email, source, created_at)`.

### 4. Pas de liens sociaux ni boutons de partage (BASSE priorite)
Le footer ne contient aucun lien vers des reseaux sociaux. Les pages SDD n'ont pas de bouton "Partager".

**Action** : Ajouter liens Twitter/Discord dans le footer + bouton "Partager cette fiche" (Web Share API) sur les pages SDD.

### 5. Sitemap statique dans `/public/` non mis a jour (MOYENNE priorite)
Le fichier `public/sitemap.xml` contient toujours les 6 URLs statiques d'origine. Le script de generation existe dans `scripts/generate-sitemap.ts` mais le plugin Vite n'ecrase pas le fichier statique existant — il faut verifier que le build produit le bon sitemap.

**Action** : Supprimer `public/sitemap.xml` pour que le plugin Vite genere le sitemap complet au build (356 SDD + pages statiques).

### 6. CTA hero pas assez engageant (BASSE priorite)
"Explorer les 356 SDD" est informatif mais pas actionnable. Le CTA bottom "Commencer maintenant" est meilleur.

**Action** : Remplacer par "Commencer a reviser" ou "Reviser maintenant" sur le hero.

### 7. Maillage interne faible (MOYENNE priorite)
La landing page ne renvoie vers aucune des 356 pages SDD publiques. Google ne pourra les decouvrir que via le sitemap. Un maillage interne depuis la landing accelererait l'indexation.

**Action** : Ajouter une section "SDD populaires" sur la landing page avec 6-8 liens vers les SDD a haute tombabilite. Ajouter aussi des liens entre SDD connexes sur les pages publiques.

### 8. Pas de page `/sdd` (index) listant toutes les SDD (MOYENNE priorite)
Il n'existe pas de page intermediaire `/sdd` qui liste les 356 SDD. C'est une page hub SEO importante.

**Action** : Creer une page publique `/sdd` qui liste les 356 SDD par famille, avec liens vers chaque fiche. Ajouter au sitemap.

---

## Resume des priorites

| Priorite | Action | Impact attendu |
|----------|--------|----------------|
| **Haute** | Ajouter preuve sociale (temoignages) sur la landing | Conversion ++ |
| **Haute** | Tracker les conversions sur tous les CTA | Mesure +++ |
| **Moyenne** | Supprimer `public/sitemap.xml` statique | SEO + |
| **Moyenne** | Creer page hub `/sdd` listant les 356 fiches | SEO ++ |
| **Moyenne** | Maillage interne landing → SDD populaires | SEO ++ |
| **Moyenne** | Capture email / newsletter | Retention ++ |
| **Basse** | CTA hero plus engageant | Conversion + |
| **Basse** | Liens sociaux + boutons partage | Viralite + |

Dis-moi quels points tu veux que j'implemente.

