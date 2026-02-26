

# MedContext — Assistant Médical Contextuel en Temps Réel

## Vue d'ensemble
Application web PWA mobile-first qui écoute les conversations médicales via le microphone, identifie automatiquement le sujet médical, et affiche instantanément la fiche correspondante depuis une base locale. Fonctionne entièrement hors-ligne (sauf la reconnaissance vocale Chrome).

---

## Phase 1 — Fondations & Thème Smart Glasses

- Mise en place du thème "Smart Glasses" (vert #00ff41 sur noir #0a0a0a) + thèmes "Clinique" et "Standard"
- Navigation par barre de tabs en bas : Écoute | Fiches | Téléprompteur | Historique | Paramètres
- Configuration PWA (manifest.json, icône, installabilité)
- Mise en place d'IndexedDB avec Dexie.js pour le stockage local des fiches, historique et paramètres
- Disclaimer au premier lancement

## Phase 2 — Module Fiches Médicales (Base de connaissances)

- Formulaire de création/édition de fiche (titre, catégorie, tags, contenu markdown, résumé rapide, priorité 1-5)
- Import en lot (JSON, .txt, .md)
- Export de la base complète en JSON
- Recherche et filtrage par titre, catégorie, tags
- Suppression avec confirmation
- Statistiques (nombre de fiches, répartition par catégorie, fiches les plus consultées)
- Pré-indexation automatique : index inversé mot → fiches avec poids 3x pour les tags
- **Pré-chargement des 10 fiches médicales de démonstration** (EP, SCA, AVC, Choc Septique, ICA, Hyperkaliémie, ACD, Anaphylaxie, Pneumothorax, État de Mal Épileptique) avec contenu médical détaillé en français

## Phase 3 — Module Écoute Contextuelle (Cœur de l'app)

- Intégration Web Speech API (webkitSpeechRecognition, mode continu, français)
- Interface en 3 zones verticales :
  - **Haut (20%)** : Sujet détecté avec fond coloré par catégorie
  - **Milieu (50%)** : Résumé rapide + contenu complet scrollable de la fiche matchée, indicateur de confiance (%, barre colorée), bouton épingler
  - **Bas (30%)** : Transcription live avec mots-clés médicaux surlignés
- Gros bouton FAB vert START/STOP, bordure pulsante verte quand le micro est actif
- Algorithme de matching TF-IDF léger côté client avec buffer glissant, anti-flickering (3s), seuil de confiance (30%)
- Paramètres réglables : seuil de confiance, fréquence de rafraîchissement, taille du buffer, anti-flickering, langue
- Fallback "mode offline" avec saisie manuelle de mots-clés quand la Speech API n'est pas disponible

## Phase 4 — Module Téléprompteur

- Sélection d'une fiche depuis la base
- Affichage plein écran, fond sombre, texte vert
- 3 modes de défilement : manuel, automatique (vitesse réglable 50-300 mots/min), vocal (synchronisation avec la lecture à voix haute)
- Taille du texte réglable, mode plein écran

## Phase 5 — Historique & Paramètres

- Enregistrement automatique de chaque session d'écoute (horodatage, transcription, fiches affichées avec timestamps, durée)
- Consultation et revue des sessions passées
- Résumé structuré de session (thèmes, fiches, timeline)
- Page Paramètres : sélection micro, langue, thème visuel, export/import global, réinitialisation, à propos

---

## Contraintes techniques respectées
- **100% client-side**, aucun backend, aucune API externe
- **Offline-first** via IndexedDB (Dexie.js)
- **Performance** : matching < 100ms avec Web Workers si nécessaire
- **Batterie** : pas de polling inutile, micro coupé en pause
- **Mobile-first** : texte min 16px, contraste élevé, utilisable à une main

