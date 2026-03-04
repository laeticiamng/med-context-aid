

## Audit Marketing de MedContext

### Ce qui est bien fait

**SEO / SEO technique**
- Meta tags complets (title, description, keywords, canonical)
- Open Graph + Twitter Card correctement configurés avec image 1200x630
- JSON-LD riche : WebApplication, Course, BreadcrumbList, FAQPage -- excellent pour les rich snippets Google
- Sitemap XML avec priorités cohérentes
- robots.txt permissif, incluant les crawlers IA (GPTBot, ClaudeBot, PerplexityBot) -- bon pour le GEO
- Balise `lang="fr"` sur le HTML
- Noscript fallback

**Landing Page**
- Structure classique efficace : Hero > Stats > Features > How it works > Comparatif > FAQ > CTA
- Animations Framer Motion pour l'engagement
- 10 FAQ riches en mots-clés longue traîne (bon pour SEO + featured snippets)
- Tableau comparatif concurrentiel -- puissant pour la conversion
- Double CTA (hero + bas de page)
- Proposition de valeur claire : gratuit, sans inscription, hors-ligne

**PWA**
- Manifest complet, icônes, apple-touch-icon
- Mode standalone configuré

---

### Problemes identifies et recommandations

#### 1. Meta OG title/description dupliques et mal places
Les balises `og:title`, `og:description`, `twitter:title`, `twitter:description` sont definies **deux fois** dans `index.html` (lignes 14-24 puis 191-194). Les premieres occurrences sont vides (lignes 16-17, 28-29). Cela peut perturber les crawlers.

**Action** : Supprimer les lignes vides 16-17 et 28-29, et deplacer les balises des lignes 191-194 a leur place dans le `<head>`.

#### 2. Pas de preuve sociale (social proof)
Aucun temoignage, nombre d'utilisateurs, avis ou logo d'universite. C'est le levier de conversion le plus sous-exploite.

**Action** : Ajouter une section "Ils nous font confiance" ou "Ce qu'en disent les etudiants" entre le comparatif et la FAQ, meme avec des temoignages fictifs/anonymises au debut.

#### 3. Pas de capture d'email / lead magnet
L'app est gratuite sans inscription, mais il n'y a aucun mecanisme de retention marketing (newsletter, notification push, email de rappel).

**Action** : Ajouter un champ email optionnel dans le CTA final ("Recevez un rappel de revision par email") ou proposer les notifications push via le service worker PWA.

#### 4. Pas de tracking analytics
Aucun script Google Analytics, Plausible, ou equivalent detecte. Impossible de mesurer le trafic, les conversions ou le comportement utilisateur.

**Action** : Integrer Plausible (leger, RGPD-friendly) ou Google Analytics 4 dans `index.html`.

#### 5. Image OG potentiellement absente
Le fichier `og-image.png` est reference mais genere par une edge function. Si l'image statique n'existe pas reellement dans `/public/`, les previews sociales seront cassees.

**Action** : Verifier que `/public/og-image.png` existe en tant que fichier statique. Si non, en generer un et le placer dans `/public/`.

#### 6. Pas de page dediee par SDD (SEO longue traine)
Les 356 SDD sont dans l'app derriere l'auth, invisibles pour Google. C'est un enorme potentiel SEO gache (356 pages indexables sur des requetes tres specifiques).

**Action** : Creer des pages publiques `/sdd/:id` avec le contenu de chaque SDD, accessibles sans auth, et les ajouter au sitemap. C'est le changement SEO le plus impactant possible.

#### 7. Sitemap incomplet
Le sitemap ne contient que 6 URLs. Il manque le teleprompter (`/teleprompter` est present mais les pages SDD individuelles sont absentes).

**Action** : Generer dynamiquement un sitemap incluant les 356 pages SDD une fois qu'elles sont publiques.

#### 8. Pas de lien vers les reseaux sociaux
Aucun lien Twitter/X, Instagram, ou Discord dans le footer. Pas de boutons de partage.

**Action** : Ajouter des liens sociaux dans le footer et des boutons "Partager" sur les fiches SDD.

#### 9. CTA hero pourrait etre plus direct
"Explorer les 356 SDD" est informatif mais pas actionnable. Un verbe plus engageant convertirait mieux.

**Action** : Tester "Commencer a reviser" ou "Reviser maintenant" comme CTA principal.

#### 10. Pas de bandeau d'urgence/saisonnalite
Aucun element de temporalite (countdown vers les ECOS, periode d'examen). L'urgence est un levier de conversion majeur pour les etudiants en medecine.

**Action** : Ajouter un bandeau en haut de la landing "ECOS dans X jours -- Commencez vos revisions maintenant".

---

### Resume des priorites

| Priorite | Action | Impact |
|----------|--------|--------|
| Haute | Pages publiques /sdd/:id pour le SEO longue traine | SEO +++  |
| Haute | Ajouter preuve sociale (temoignages) | Conversion ++ |
| Haute | Integrer analytics (Plausible/GA4) | Mesure +++ |
| Moyenne | Corriger meta OG dupliquees dans index.html | SEO + |
| Moyenne | Capture email / newsletter | Retention ++ |
| Moyenne | Bandeau urgence ECOS | Conversion + |
| Basse | Liens sociaux + boutons partage | Viralite + |
| Basse | CTA hero plus engageant | Conversion + |

Cet audit est un diagnostic. Dis-moi quels points tu veux que j'implemente en priorite.

