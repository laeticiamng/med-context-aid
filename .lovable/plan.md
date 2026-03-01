
# Corrections SEO rapides

## 1. Sitemap -- ajouter `lastmod` a chaque URL
Fichier : `public/sitemap.xml`
- Ajouter `<lastmod>2026-03-01</lastmod>` a chaque `<url>`.

## 2. Meta tags -- ajouter `og:image:alt`
Fichier : `index.html`
- Ajouter `<meta property="og:image:alt" content="MedContext — Plateforme de preparation aux ECOS et revision des 356 SDD R2C" />` apres la ligne `og:image:height`.
- Ajouter `<meta name="twitter:image:alt" .../>` apres la ligne `twitter:image`.

## 3. JSON-LD -- ajouter BreadcrumbList
Fichier : `index.html`
- Ajouter un objet `BreadcrumbList` dans le `@graph` avec 4 items : Accueil, ECOS, Ecoute, Fiches.

## 4. JSON-LD -- enrichir FAQPage a 10 questions
Fichier : `index.html`
- Ajouter 6 nouvelles questions au `mainEntity` de `FAQPage` pour atteindre 10 (les 4 existantes + 6 nouvelles sur : gratuite, scoring IA, mobile/PWA, repetition espacee, les 5 familles SDD, gamification).

## 5. FAQ visible -- ajouter 2 questions dans la landing page
Fichier : `src/pages/LandingPage.tsx`
- Ajouter 2 nouvelles entrees au tableau `faqs` (les 5 familles SDD, gamification) pour passer de 8 a 10, en coherence avec le JSON-LD.

## 6. Fallback noscript
Fichier : `index.html`
- Ajouter `<noscript>` dans le `<body>` avec un message en francais expliquant que JavaScript est requis.

---

### Detail technique

**Fichiers modifies** : `index.html`, `public/sitemap.xml`, `src/pages/LandingPage.tsx`

**Nouvelles FAQ (JSON-LD + landing)** :
1. "MedContext est-il gratuit ?" (deja en landing, a ajouter au JSON-LD)
2. "Comment fonctionne le scoring IA ?" (deja en landing, a ajouter au JSON-LD)
3. "Puis-je utiliser MedContext sur mobile ?" (deja en landing, a ajouter au JSON-LD)
4. "La repetition espacee, c'est quoi ?" (deja en landing, a ajouter au JSON-LD)
5. "Quelles sont les 5 familles de SDD ?" (nouvelle -- a ajouter partout)
6. "Comment fonctionne la gamification ?" (nouvelle -- a ajouter partout)

**BreadcrumbList** : Accueil > ECOS (356 SDD) > Ecoute > Fiches
