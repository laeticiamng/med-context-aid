

# Audit Directeur Marketing & Commercial -- MedContext v1.0

## Resume executif

MedContext est une plateforme de preparation aux ECOS couvrant 356 SDD du referentiel R2C. L'application est techniquement solide mais souffre d'un deficit majeur en strategie d'acquisition, de retention et de monetisation. L'audit ci-dessous couvre : positionnement, parcours utilisateur, conversion, retention, SEO/GEO, branding, et monetisation.

---

## 1. POSITIONNEMENT ET PROPOSITION DE VALEUR

### 1.1 Absence de landing page
L'application demarre directement sur la page d'ecoute (ListenPage) apres un disclaimer medical. Il n'y a aucune page d'accueil presentant :
- Ce que fait l'application
- A qui elle s'adresse
- Pourquoi elle est differente des concurrents (Ankimeds, ECN360, Fiches ECNi)
- Des temoignages ou preuves sociales

**Impact :** Un visiteur arrivant via un moteur de recherche ou un lien partage tombe sur un ecran technique avec un bouton microphone, sans comprendre ce qu'il fait la. Taux de rebond eleve garanti.

### 1.2 Proposition de valeur floue
Le disclaimer dit "outil d'aide-memoire pour professionnels de sante", mais le contenu (356 SDD, ECOS, R2C) cible clairement les **etudiants en medecine en externat**. Le messaging est incoherent avec la cible reelle.

### 1.3 Pas de differenciation claire
Les metadonnees SEO mentionnent "scoring IA" et "ecoute contextuelle" mais ces features uniques ne sont jamais mises en avant visuellement dans l'app. Le premier ecran devrait montrer la valeur unique immediatement.

---

## 2. PARCOURS UTILISATEUR (FUNNEL)

### 2.1 Premiere visite : friction maximale

```text
Visiteur --> Disclaimer juridique --> Page d'ecoute (vide) --> ???
```

Le parcours actuel est :
1. Disclaimer medical obligatoire (mur de texte juridique)
2. Chargement des 356 SDD (plusieurs secondes)
3. Page d'ecoute vide avec "Appuyez sur le bouton pour demarrer"
4. Tutoriel onboarding (6 etapes)

**Problemes :**
- Le disclaimer est le premier contact avec l'app. C'est anxiogene et anti-commercial.
- L'utilisateur ne voit aucune valeur avant d'avoir clique 3-4 fois.
- Pas de "moment wow" dans les 30 premieres secondes.

### 2.2 Pas de parcours guide vers la valeur
Apres le tutoriel, l'utilisateur est laisse seul sur une page d'ecoute qui ne fait rien sans microphone. La majorite des etudiants voudront probablement :
1. Explorer les 356 SDD (onglet ECOS)
2. Tester l'entrainement ECOS
3. Voir leur progression

Mais l'app les met sur la page d'ecoute (feature avancee et niche).

### 2.3 Navigation cachee
Le teleprompteur et les parametres sont caches dans un menu "Plus". Ce sont des features secondaires, mais le teleprompteur est une feature de valeur pour l'entrainement qui meriterait plus de visibilite.

---

## 3. ACQUISITION (SEO / GEO / PARTAGE)

### 3.1 SEO technique -- bon travail mais incomplet
**Points positifs :**
- JSON-LD structure avec FAQPage, WebApplication, Course
- robots.txt avec crawlers IA autorises (GPTBot, ClaudeBot, PerplexityBot)
- Metadonnees OG et Twitter Cards

**Manques critiques :**
- Pas de `sitemap.xml` (reference dans robots.txt mais inexistant)
- Application SPA sans pre-rendu : les crawlers ne voient que le HTML initial (un `<div id="root">` vide). Aucune des 356 SDD n'est indexable.
- Pas de pages statiques par SDD (ex: `/sdd/1-douleur-thoracique`) qui pourraient capter du trafic longue traine
- Pas de balise `<link rel="alternate" hreflang>` pour le SEO multilingue
- Pas d'image OG (og:image manquante)

### 3.2 GEO (Generative Engine Optimization) -- bon debut
Le JSON-LD FAQ couvre 4 questions pertinentes. Pour maximiser les citations dans ChatGPT/Perplexity/Gemini :
- Ajouter 10-15 questions FAQ supplementaires couvrant les requetes frequentes
- Creer du contenu textuel statique visible dans le HTML initial
- Ajouter des definitions structurees pour chaque terme medical cle

### 3.3 Pas de mecanisme de partage
- Aucun bouton "Partager cette SDD" ou "Partager mon score"
- Pas de liens profonds partageables (les URLs comme `/ecos?sdd=42` ne sont pas user-friendly)
- Pas d'integration reseaux sociaux
- Pas de systeme de parrainage

### 3.4 Pas de contenu marketing
- Pas de blog / articles
- Pas de page "Fonctionnalites"
- Pas de page "A propos" publique
- Pas de comparatif avec les concurrents

---

## 4. RETENTION ET ENGAGEMENT

### 4.1 Pas de systeme de comptes utilisateurs
Sans authentification, il est impossible de :
- Suivre les metriques d'usage par utilisateur
- Envoyer des rappels de revision (push notifications)
- Synchroniser entre appareils
- Mesurer la retention (Day 1, Day 7, Day 30)
- Construire une communaute

### 4.2 Gamification inexistante
Le systeme de repetition espacee SM-2 est implemente mais pas gamifie :
- Pas de streaks (jours consecutifs de revision)
- Pas de badges / accomplissements
- Pas de classement (meme anonyme)
- Pas de defi quotidien
- Le dashboard montre des chiffres bruts sans motivation

### 4.3 Notifications push absentes
Le manifest PWA est configure mais :
- Pas de service worker enregistre
- Pas de push notifications pour rappeler les revisions dues
- Pas de rappel "X SDD a revoir aujourd'hui"

### 4.4 Pas d'email marketing
Sans comptes, pas de :
- Email de bienvenue
- Newsletter hebdomadaire ("5 SDD de la semaine")
- Rappels de revision
- Annonces de nouvelles fonctionnalites

---

## 5. MONETISATION

### 5.1 Modele economique absent
L'app est 100% gratuite sans aucun modele de monetisation. Options a considerer :

| Modele | Description | Viabilite |
|--------|------------|-----------|
| Freemium | 50 SDD gratuites, 356 en premium | Haute |
| Abonnement | Acces complet 4.99EUR/mois pendant la periode ECOS | Haute |
| One-shot | Acces a vie 29.99EUR | Moyenne |
| Pub | Publicites entre les stations ECOS | Basse (niche) |
| B2B | Licence pour facultes de medecine | Haute mais long cycle |

### 5.2 Pas de paywall ni de gate
Aucune feature n'est restreinte. Il n'y a pas de moyen de capturer la valeur percue par l'utilisateur.

### 5.3 Pas de metriques business
Sans analytics, impossible de mesurer :
- Nombre d'utilisateurs actifs
- Taux de retention
- Features les plus utilisees
- Funnel de conversion

---

## 6. BRANDING ET IDENTITE VISUELLE

### 6.1 Logo et icones
- Pas de logo visible dans l'app (juste un emoji dans le disclaimer)
- Le favicon est un fichier .ico generique
- Le manifest PWA n'a qu'une icone 64x64 (insuffisant pour mobile)
- Pas d'icone 192x192 ni 512x512 pour l'installation PWA

### 6.2 Nom "MedContext"
Le nom est pertinent (contexte medical) mais :
- Pas de tagline visible dans l'app
- Le titre de page est trop long et technique
- Pas de branding consistant entre les pages

### 6.3 Theme par defaut
Le theme "Smart Glasses" (vert-sur-noir) est original mais polarisant. Pour une app educative grand public etudiante :
- Le theme par defaut devrait etre plus accueillant (theme "Clinique" ou "Standard")
- Le vert Matrix peut faire "gadget" plutot que "outil serieux"

---

## 7. PAGE 404
La page 404 est en anglais ("Oops! Page not found") alors que toute l'app est en francais. C'est un detail mais qui casse l'experience de marque.

---

## 8. PLAN D'ACTIONS PRIORITAIRES

| Priorite | Action | Impact business |
|----------|--------|----------------|
| P0 | Creer une landing page avec proposition de valeur claire | Acquisition |
| P0 | Ajouter authentification (comptes utilisateurs) | Retention + monetisation |
| P0 | Generer un sitemap.xml et des meta-pages par SDD | SEO / trafic organique |
| P1 | Ajouter analytics (Plausible/PostHog) | Mesure et decisions |
| P1 | Deplacer le disclaimer apres le premier contact de valeur | Conversion |
| P1 | Changer la page d'accueil par defaut vers ECOS ou un dashboard | Activation |
| P1 | Ajouter gamification (streaks, badges, defi quotidien) | Retention |
| P2 | Implementer les push notifications PWA | Re-engagement |
| P2 | Ajouter un systeme de partage social | Viralite |
| P2 | Creer un modele freemium | Monetisation |
| P2 | Ajouter une image OG et des icones PWA completes | Branding |
| P3 | Creer un blog / contenu SEO | Trafic longue traine |
| P3 | Integrer un systeme de parrainage | Croissance organique |
| P3 | Proposer des licences B2B aux facultes | Revenue |

---

## 9. METRIQUES CLES A SUIVRE (KPIs)

Une fois les comptes utilisateurs en place :

- **Acquisition** : Visiteurs uniques, sources de trafic, taux d'inscription
- **Activation** : % d'utilisateurs completant le tutoriel, % explorant plus de 10 SDD
- **Retention** : DAU/MAU, streak moyen, taux de retour J1/J7/J30
- **Revenue** : ARPU, taux de conversion free-to-paid, MRR
- **Referral** : Coefficient viral, partages par utilisateur

---

## 10. POINTS POSITIFS A CAPITALISER

- **Contenu unique** : 356 SDD structurees = barriere a l'entree pour les concurrents
- **Feature differenciante** : Ecoute contextuelle vocale = aucun concurrent ne fait ca
- **Scoring IA** : Evaluation automatique de la communication = forte valeur percue
- **PWA offline** : Utilisable sans connexion = ideal pour les stages hospitaliers
- **SEO/GEO prepare** : Les bases techniques sont la, il faut les activer

