import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ConfidentialitePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Politique de confidentialité — MedContext</title>
        <meta name="description" content="Politique de confidentialité et protection des données de MedContext. RGPD et droits des utilisateurs." />
      </Helmet>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 py-3">
        <div className="mx-auto max-w-3xl flex items-center gap-3">
          <Link to="/"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
          <h1 className="text-lg font-bold">Politique de confidentialité</h1>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 prose prose-sm dark:prose-invert">
        <p className="text-muted-foreground">Dernière mise à jour : 6 mars 2026</p>

        <h2>1. Données collectées</h2>
        <h3>Données de compte</h3>
        <p>Lors de l'inscription : adresse email et mot de passe (hashé, jamais stocké en clair).</p>

        <h3>Données d'utilisation</h3>
        <p>
          MedContext collecte anonymement des événements d'analytics (pages vues, clics CTA)
          sans cookies tiers ni outil de tracking externe. Un identifiant de session aléatoire
          (non lié à votre compte) est généré pour mesurer la fréquentation.
        </p>

        <h3>Données médicales d'entraînement</h3>
        <p>
          Les transcriptions d'entraînement ECOS et les scores de communication sont associés
          à votre compte et ne sont accessibles qu'à vous. Elles ne sont jamais partagées avec des tiers.
        </p>

        <h3>Emails de rappel</h3>
        <p>
          Si vous renseignez votre email sur la landing page, il est utilisé uniquement pour
          envoyer un rappel avant les ECOS. Aucun email marketing ne sera envoyé.
        </p>

        <h2>2. Finalités du traitement</h2>
        <ul>
          <li>Permettre l'authentification et la synchronisation de votre progression</li>
          <li>Mesurer la fréquentation du site de manière anonyme</li>
          <li>Envoyer des rappels de révision si vous en avez fait la demande</li>
        </ul>

        <h2>3. Base légale</h2>
        <p>
          Le traitement est fondé sur votre consentement (inscription, email de rappel)
          et sur l'intérêt légitime de l'éditeur (analytics anonymes).
        </p>

        <h2>4. Hébergement et sécurité</h2>
        <p>
          Les données sont stockées sur des serveurs européens (AWS eu-central-1) via Supabase.
          Les communications sont chiffrées en transit (HTTPS/TLS). Les mots de passe sont hashés
          avec bcrypt. L'accès aux données est protégé par des politiques de sécurité au niveau
          de la base de données (Row Level Security).
        </p>

        <h2>5. Durée de conservation</h2>
        <p>
          Vos données sont conservées tant que votre compte est actif. Vous pouvez supprimer
          l'ensemble de vos données locales depuis les Paramètres, ou demander la suppression
          de votre compte par email.
        </p>

        <h2>6. Vos droits (RGPD)</h2>
        <p>Conformément au RGPD, vous disposez des droits suivants :</p>
        <ul>
          <li><strong>Accès</strong> : consulter vos données depuis l'application</li>
          <li><strong>Rectification</strong> : modifier vos fiches et notes</li>
          <li><strong>Suppression</strong> : effacer vos données depuis les Paramètres</li>
          <li><strong>Portabilité</strong> : exporter vos données en JSON</li>
          <li><strong>Opposition</strong> : désactiver les notifications et alertes</li>
        </ul>
        <p>
          Pour exercer vos droits, contactez-nous à{' '}
          <a href="mailto:contact@emotionscare.com">contact@emotionscare.com</a>.
        </p>

        <h2>7. Cookies</h2>
        <p>
          MedContext n'utilise aucun cookie tiers ni outil de tracking externe.
          Un stockage local (localStorage) est utilisé pour vos préférences (thème, langue)
          et la persistance de session.
        </p>
      </main>
      <footer className="border-t border-border py-6 px-6 text-center text-xs text-muted-foreground space-y-2">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/" className="hover:text-foreground transition-colors">Accueil</Link>
          <Link to="/mentions-legales" className="hover:text-foreground transition-colors">Mentions légales</Link>
          <Link to="/cgu" className="hover:text-foreground transition-colors">CGU</Link>
          <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
        </div>
      </footer>
    </div>
  );
}
