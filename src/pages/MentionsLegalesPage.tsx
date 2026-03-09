import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Mentions légales — MedContext</title>
        <meta name="description" content="Mentions légales de MedContext, outil de préparation aux ECOS pour étudiants en médecine." />
      </Helmet>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 py-3">
        <div className="mx-auto max-w-3xl flex items-center gap-3">
          <Link to="/"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
          <h1 className="text-lg font-bold">Mentions légales</h1>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 prose prose-sm dark:prose-invert">
        <h2>Éditeur du site</h2>
        <p>
          <strong>EMOTIONSCARE SASU</strong><br />
          SIREN : 944 505 445<br />
          Siège social : 80000 Amiens, France<br />
          Email : <a href="mailto:contact@emotionscare.com">contact@emotionscare.com</a><br />
          Directrice de la publication : Laeticia Motongane
        </p>

        <h2>Hébergement</h2>
        <p>
          Le site est hébergé par Lovable (Lovable Technologies GmbH).<br />
          Les données sont stockées sur des serveurs européens via Supabase (infrastructure AWS eu-central-1).
        </p>

        <h2>Propriété intellectuelle</h2>
        <p>
          Le contenu médical structuré (SDD, items de connaissance R2C) est issu du référentiel officiel
          publié par le Ministère de l'Enseignement Supérieur et de la Recherche. MedContext ne revendique
          aucun droit de propriété sur ce contenu académique.
        </p>
        <p>
          Le code source, le design et les fonctionnalités propres à la plateforme MedContext
          sont la propriété de l'éditeur.
        </p>

        <h2>Avertissement médical</h2>
        <p>
          MedContext est un outil d'aide-mémoire et d'entraînement destiné aux étudiants en médecine.
          Il ne constitue en aucun cas un dispositif médical, un outil de diagnostic ou un substitut
          au jugement clinique. Les informations affichées n'ont pas été validées par un comité
          scientifique et doivent être recoupées avec les référentiels officiels.
        </p>
      </main>
      <footer className="border-t border-border py-6 px-6 text-center text-xs text-muted-foreground space-y-2">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/" className="hover:text-foreground transition-colors">Accueil</Link>
          <Link to="/cgu" className="hover:text-foreground transition-colors">CGU</Link>
          <Link to="/confidentialite" className="hover:text-foreground transition-colors">Confidentialité</Link>
          <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
        </div>
      </footer>
    </div>
  );
}
