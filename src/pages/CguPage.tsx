import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CguPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Conditions Générales d'Utilisation — MedContext</title>
        <meta name="description" content="CGU de MedContext. Conditions d'utilisation de la plateforme de préparation aux ECOS." />
      </Helmet>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 py-3">
        <div className="mx-auto max-w-3xl flex items-center gap-3">
          <Link to="/"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
          <h1 className="text-lg font-bold">Conditions Générales d'Utilisation</h1>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 prose prose-sm dark:prose-invert">
        <p className="text-muted-foreground">Dernière mise à jour : 6 mars 2026</p>

        <h2>1. Objet</h2>
        <p>
          Les présentes CGU régissent l'utilisation de la plateforme MedContext, accessible à l'adresse
          med-context-ear.lovable.app. En utilisant le service, vous acceptez ces conditions.
        </p>

        <h2>2. Description du service</h2>
        <p>
          MedContext est un outil gratuit d'aide à la révision pour les étudiants en médecine,
          proposant des fiches structurées par SDD, un entraînement ECOS avec scoring IA,
          et un système de répétition espacée.
        </p>

        <h2>3. Inscription</h2>
        <p>
          Certaines fonctionnalités nécessitent la création d'un compte (email + mot de passe).
          Vous êtes responsable de la confidentialité de vos identifiants. Les pages publiques
          (landing, index SDD, fiches SDD) sont accessibles sans inscription.
        </p>

        <h2>4. Contenu utilisateur</h2>
        <p>
          Les fiches personnelles, notes et transcriptions que vous créez vous appartiennent.
          MedContext ne revendique aucun droit sur votre contenu. Vous pouvez exporter et supprimer
          vos données à tout moment depuis les Paramètres.
        </p>

        <h2>5. Limitation de responsabilité</h2>
        <p>
          MedContext est fourni « en l'état ». L'éditeur ne garantit pas l'exactitude du contenu
          médical et décline toute responsabilité en cas d'erreur. L'outil ne remplace pas le
          jugement clinique ni les référentiels officiels.
        </p>

        <h2>6. Disponibilité</h2>
        <p>
          Le service peut être interrompu pour maintenance ou mise à jour sans préavis.
          L'application fonctionne partiellement hors-ligne grâce à la technologie PWA.
        </p>

        <h2>7. Modification des CGU</h2>
        <p>
          L'éditeur se réserve le droit de modifier ces CGU. Les utilisateurs seront informés
          de toute modification substantielle.
        </p>

        <h2>8. Éditeur</h2>
        <p>
          MedContext est édité par EMOTIONSCARE SASU — SIREN 944 505 445 — 80000 Amiens, France.<br />
          Contact : <a href="mailto:contact@emotionscare.com">contact@emotionscare.com</a>
        </p>

        <h2>9. Droit applicable</h2>
        <p>
          Les présentes CGU sont soumises au droit français. Tout litige sera porté devant
          les tribunaux compétents du ressort du siège social de l'éditeur.
        </p>
      </main>
      <footer className="border-t border-border py-6 px-6 text-center text-xs text-muted-foreground space-y-2">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/" className="hover:text-foreground transition-colors">Accueil</Link>
          <Link to="/mentions-legales" className="hover:text-foreground transition-colors">Mentions légales</Link>
          <Link to="/confidentialite" className="hover:text-foreground transition-colors">Confidentialité</Link>
          <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
        </div>
      </footer>
    </div>
  );
}
