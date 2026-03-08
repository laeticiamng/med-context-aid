import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { OFFICIAL_SDD_LIST } from '@/lib/sdd-official-list';
import { FAMILLES_SDD } from '@/lib/ecos-types';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Search, GraduationCap, ArrowUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateSddPath } from './SddPublicPage';
import { trackEvent } from '@/hooks/use-analytics';

const FAMILLE_LABELS: Record<string, string> = {
  I: 'Symptômes et signes cliniques',
  II: 'Données paracliniques',
  III: 'Prise en charge aiguë et chronique',
  IV: 'Prévention',
  V: 'Situations diverses',
};

export default function SddIndexPage() {
  const [search, setSearch] = useState('');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const grouped = useMemo(() => {
    const q = search.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const filtered = OFFICIAL_SDD_LIST.filter(s =>
      !q || s.titre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) ||
      String(s.numero).includes(q)
    );
    const groups: Record<string, typeof filtered> = {};
    for (const s of filtered) {
      (groups[s.famille] ??= []).push(s);
    }
    return groups;
  }, [search]);

  const total = Object.values(grouped).reduce((a, b) => a + b.length, 0);

  return (
    <>
      <Helmet>
        <title>356 Situations de Départ — Référentiel médecine | MedContext</title>
        <meta name="description" content="Liste complète des 356 situations de départ du programme officiel de médecine pour la préparation aux ECOS. Classées par famille avec fiches détaillées." />
        <link rel="canonical" href="https://med-context-ear.lovable.app/sdd" />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="mx-auto max-w-5xl flex items-center justify-between px-4 py-3">
            <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" /> MedContext
            </Link>
            <Button size="sm" variant="outline" className="text-xs gap-1.5" asChild>
              <Link to="/auth?mode=signup">
                <GraduationCap className="h-3.5 w-3.5" /> S'inscrire gratuitement
              </Link>
            </Button>
          </div>
        </nav>

        <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              Les <span className="text-primary">356</span> Situations de Départ
            </h1>
            <p className="text-muted-foreground mb-6">
              Programme officiel complet — Cliquez sur une situation pour accéder à sa fiche détaillée.
            </p>
          </motion.div>

          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher une SDD par nom ou numéro…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10"
            />
            {search && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {total} résultat{total !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="space-y-10">
            {(['I', 'II', 'III', 'IV', 'V'] as const).map(famille => {
              const sdds = grouped[famille];
              if (!sdds?.length) return null;
              const info = FAMILLES_SDD.find(f => f.id === famille);
              return (
                <section key={famille}>
                  <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: info?.color }} />
                    Famille {famille} — {FAMILLE_LABELS[famille]}
                    <Badge variant="secondary" className="text-xs ml-auto">{sdds.length}</Badge>
                  </h2>
                  <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                    {sdds.map(s => (
                      <Link
                        key={s.numero}
                        to={generateSddPath(s.numero, s.titre)}
                        onClick={() => trackEvent('sdd_hub_click', `/sdd/${s.numero}`)}
                        className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-accent/50 transition-colors"
                      >
                        <span className="font-mono text-xs text-primary font-bold w-8 shrink-0">{s.numero}</span>
                        <span className="truncate">{s.titre}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {showTop && (
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="fixed bottom-6 right-6 z-50 h-10 w-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors"
              aria-label="Retour en haut"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          )}
        </div>

        <footer className="border-t border-border py-6 px-6 text-center text-xs text-muted-foreground space-y-2">
          <p>⚕️ MedContext est un outil d'aide à la révision. Il ne remplace pas le jugement clinique.</p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/" className="hover:text-foreground transition-colors">Accueil</Link>
            <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            <Link to="/mentions-legales" className="hover:text-foreground transition-colors">Mentions légales</Link>
            <Link to="/cgu" className="hover:text-foreground transition-colors">CGU</Link>
            <Link to="/confidentialite" className="hover:text-foreground transition-colors">Confidentialité</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
