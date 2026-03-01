

# Authentification email (inscription / connexion)

## Objectif
Ajouter un systeme d'authentification par email (inscription + connexion + deconnexion) sans table de profil supplementaire. L'utilisateur pourra se connecter pour une future synchronisation de ses donnees.

## Architecture

### 1. Page d'authentification (`src/pages/AuthPage.tsx`)
- Formulaire unique avec deux modes : **Inscription** et **Connexion**
- Champs : email + mot de passe
- Lien "Mot de passe oublie" declenchant `resetPasswordForEmail`
- Toggle entre les deux modes
- Style coherent avec le theme existant (cards, boutons)

### 2. Page de reinitialisation de mot de passe (`src/pages/ResetPasswordPage.tsx`)
- Accessible via `/reset-password`
- Detecte le token `type=recovery` dans le hash URL
- Formulaire pour saisir le nouveau mot de passe
- Appelle `supabase.auth.updateUser({ password })`

### 3. Hook d'authentification (`src/hooks/use-auth.ts`)
- Context React fournissant `user`, `session`, `loading`, `signOut`
- Ecoute `onAuthStateChange` pour maintenir l'etat de session
- Wrap de l'app entiere via un `AuthProvider`

### 4. Integration dans l'application
- **App.tsx** : wrapper `AuthProvider` autour de l'app
- **Routes** : ajouter `/auth` et `/reset-password`
- **Pages protegees** : les pages applicatives (`/ecoute`, `/fiches`, etc.) redirigent vers `/auth` si non connecte
- **SettingsPage** : ajouter une carte "Compte" affichant l'email et un bouton de deconnexion
- **BottomTabs** : inchange (visible uniquement quand connecte)

### 5. Routing
- `/auth` -- page publique (inscription/connexion)
- `/reset-password` -- page publique (reinitialisation)
- `/` -- landing page publique
- Toutes les autres routes -- protegees (redirect vers `/auth`)

## Detail technique

### Fichiers crees
- `src/pages/AuthPage.tsx` -- formulaire inscription/connexion
- `src/pages/ResetPasswordPage.tsx` -- formulaire nouveau mot de passe
- `src/hooks/use-auth.ts` -- contexte et hook d'authentification

### Fichiers modifies
- `src/App.tsx` -- ajout AuthProvider, routes `/auth` et `/reset-password`, protection des routes
- `src/pages/SettingsPage.tsx` -- ajout carte "Compte" avec email + deconnexion

### Points cles
- Pas de table profil (utilisation de `auth.users` uniquement)
- Confirmation email activee par defaut (pas d'auto-confirm)
- Redirect URL pour le reset : `window.location.origin + '/reset-password'`
- `onAuthStateChange` configure AVANT `getSession()` pour eviter les race conditions
