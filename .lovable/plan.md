

# Generer une image OG 1200x630 via Lovable AI

## Objectif
Creer une image OG professionnelle au ratio 1200x630 pour le partage social (Twitter, LinkedIn, Facebook) en utilisant le modele de generation d'images Gemini.

## Approche

### Etape 1 -- Creer une edge function de generation
Creer `supabase/functions/generate-og-image/index.ts` qui appelle l'API Lovable AI avec le modele `google/gemini-3-pro-image-preview` pour generer une banniere horizontale 1200x630.

Prompt de generation :
- Banniere horizontale sombre (fond gradient bleu marine vers violet)
- Logo "MedContext" en texte blanc moderne
- Stethoscope stylise cyan/turquoise
- Texte secondaire "Preparation ECOS -- 356 SDD R2C"
- Style flat, professionnel, medical

La fonction retourne l'image en base64.

### Etape 2 -- Page admin temporaire pour declencher la generation
Creer un composant temporaire `src/components/GenerateOgImage.tsx` accessible depuis la page Settings. Ce composant :
1. Appelle la edge function
2. Affiche un apercu de l'image generee
3. Fournit un lien de telechargement pour sauvegarder le PNG

### Etape 3 -- Mettre a jour le fichier statique
Une fois l'image generee et validee, la telecharger et la remplacer dans `public/og-image.png`.

## Detail technique

### Fichiers crees
- `supabase/functions/generate-og-image/index.ts` -- edge function de generation via Gemini image
- `src/components/GenerateOgImage.tsx` -- UI temporaire pour declencher et previsualiser

### Fichiers modifies
- `supabase/config.toml` -- ajout de la config pour la nouvelle function (verify_jwt = false)
- `src/pages/SettingsPage.tsx` -- ajout du bouton de generation (temporaire)

### Processus
1. Deployer la edge function
2. Appuyer sur le bouton dans Settings pour generer l'image
3. Previsualiser et telecharger le PNG
4. Remplacer `public/og-image.png` avec le fichier telecharge
5. Supprimer la edge function et le composant temporaire apres usage
