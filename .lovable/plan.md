

# Génération d'images OG et icônes PWA

## Objectif
Générer via l'IA (Gemini image) les assets visuels manquants pour le branding MedContext :
1. **Image OG 1200x630** pour le partage social (actuellement carrée 1024x1024)
2. **Icône PWA 512x512** (régénération avec un design pro)
3. **Icône PWA 192x192** (régénération cohérente)

## Approche

### Etape 1 -- Créer une edge function de génération d'images
Créer une edge function `generate-brand-assets` qui appelle l'API Lovable AI (modèle `google/gemini-3-pro-image-preview`) pour générer les 3 images avec des prompts précis :

- **OG Image (1200x630)** : bannière horizontale sombre avec le logo MedContext, un stéthoscope stylisé, le texte "Préparation ECOS -- 356 SDD R2C", fond gradient médical bleu/violet.
- **Icône 512x512** : logo carré, stéthoscope formant un "M", fond sombre, style moderne flat.
- **Icône 192x192** : même design simplifié pour petite taille.

### Etape 2 -- Stocker les images dans le storage
Créer un bucket `brand-assets` (public) et y uploader les images générées.

### Etape 3 -- Alternative plus simple (recommandée)
Plutôt qu'une edge function complexe, générer les images directement côté client dans une page admin temporaire, puis les sauvegarder en fichiers statiques dans `public/`.

**Approche retenue** : Générer les 3 images via l'edge function, les décoder du base64, et les écrire directement dans `public/` comme fichiers statiques.

### Etape 4 -- Mettre à jour les meta tags
- `index.html` : changer `og:image:width` de 1024 à 1200 et `og:image:height` de 1024 à 630.

## Détail technique

### Fichiers créés
- `supabase/functions/generate-brand-assets/index.ts` -- edge function temporaire pour générer les images

### Fichiers modifiés
- `public/og-image.png` -- remplacée par l'image 1200x630
- `public/icon-512.png` -- régénérée
- `public/icon-192.png` -- régénérée
- `index.html` -- mise à jour des dimensions OG (1200x630)

### Processus
1. Créer l'edge function qui génère les 3 images via Gemini image
2. Appeler la fonction pour obtenir les images base64
3. Écrire les fichiers PNG dans `public/`
4. Mettre à jour les meta tags dans `index.html`
5. Supprimer l'edge function (elle n'est plus nécessaire après la génération)
