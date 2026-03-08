import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { OFFICIAL_SDD_LIST } from '@/lib/sdd-official-list';
import { FAMILLES_SDD, type FicheSDD } from '@/lib/ecos-types';
import { db } from '@/lib/db';
import { useSddSeed } from '@/hooks/use-sdd-seed';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, GraduationCap, BookOpen, AlertTriangle, Stethoscope, ClipboardList, FlaskConical, Brain, Pill, Eye, HeartPulse, Share2, Twitter, Linkedin, Copy, Check } from 'lucide-react';
import { trackEvent } from '@/hooks/use-analytics';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

function ShareButtons({ title, trackLabel }: { title: string; trackLabel: string }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  const text = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    trackEvent('share_copy', trackLabel);
    toast.success('Lien copié !');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <span className="text-xs text-muted-foreground mr-1">Partager :</span>
      {typeof navigator.share === 'function' && (
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { trackEvent('share_native', trackLabel); navigator.share({ title, url }).catch(() => {}); }}>
          <Share2 className="h-4 w-4" />
        </Button>
      )}
      <Button size="icon" variant="ghost" className="h-8 w-8" asChild>
        <a href={`https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('share_twitter', trackLabel)}>
          <Twitter className="h-4 w-4" />
        </a>
      </Button>
      <Button size="icon" variant="ghost" className="h-8 w-8" asChild>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('share_linkedin', trackLabel)}>
          <Linkedin className="h-4 w-4" />
        </a>
      </Button>
      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleCopy}>
        {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  );
}

const FAMILLE_LABELS: Record<string, string> = {
  I: 'Symptômes et signes cliniques',
  II: 'Données paracliniques',
  III: 'Prise en charge aiguë et chronique',
  IV: 'Prévention',
  V: 'Situations diverses',
};

const SECTION_CONFIG = [
  { key: 'definition', label: 'Définition', icon: BookOpen },
  { key: 'etiologiesPrincipales', label: 'Étiologies principales', icon: ClipboardList },
  { key: 'signesGravite', label: 'Signes de gravité', icon: AlertTriangle },
  { key: 'interrogatoireCible', label: 'Interrogatoire ciblé', icon: Stethoscope },
  { key: 'examenCliniqueCible', label: 'Examen clinique ciblé', icon: HeartPulse },
  { key: 'bilanPremiereIntention', label: 'Bilan de 1ère intention', icon: FlaskConical },
  { key: 'strategieDiagnostique', label: 'Stratégie diagnostique', icon: Brain },
  { key: 'principesTraitement', label: 'Principes de traitement', icon: Pill },
  { key: 'surveillance', label: 'Surveillance', icon: Eye },
  { key: 'educationPatient', label: 'Éducation du patient', icon: HeartPulse },
] as const;

function slugify(titre: string): string {
  return titre
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function generateSddPath(numero: number, titre: string): string {
  return `/sdd/${numero}-${slugify(titre)}`;
}

export default function SddPublicPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const sddReady = useSddSeed();
  const [fiche, setFiche] = useState<FicheSDD | null>(null);

  // Extract numero from id (format: "44-hyperthermie-fievre" or just "44")
  const numero = parseInt(id?.split('-')[0] || '0', 10);
  const official = OFFICIAL_SDD_LIST.find(s => s.numero === numero);

  // Load rich data from Dexie when ready
  useEffect(() => {
    if (sddReady && numero > 0) {
      db.fichesSDD.where('numero').equals(numero).first().then(f => {
        if (f) setFiche(f);
      });
    }
  }, [sddReady, numero]);

  if (!official) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6">
        <h1 className="text-2xl font-bold mb-4">SDD introuvable</h1>
        <p className="text-muted-foreground mb-6">La situation de départ n°{id} n'existe pas dans le référentiel R2C.</p>
        <Button onClick={() => navigate('/')}>Retour à l'accueil</Button>
      </div>
    );
  }

  const familleInfo = FAMILLES_SDD.find(f => f.id === official.famille);
  const prevSdd = OFFICIAL_SDD_LIST.find(s => s.numero === numero - 1);
  const nextSdd = OFFICIAL_SDD_LIST.find(s => s.numero === numero + 1);

  const pageTitle = `SDD ${numero} — ${official.titre} | MedContext`;
  const pageDesc = fiche?.resumeRapide
    ? `${fiche.resumeRapide.slice(0, 150)}…`
    : `Fiche de révision ECOS pour la situation de départ n°${numero} : ${official.titre}. Famille ${official.famille} — ${FAMILLE_LABELS[official.famille]}.`;

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`https://med-context-ear.lovable.app/sdd/${numero}-${slugify(official.titre)}`} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://med-context-ear.lovable.app/sdd/${numero}-${slugify(official.titre)}`} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          "name": `SDD ${numero} — ${official.titre}`,
          "description": pageDesc,
          "url": `https://med-context-ear.lovable.app/sdd/${numero}-${slugify(official.titre)}`,
          "isPartOf": { "@type": "WebSite", "name": "MedContext", "url": "https://med-context-ear.lovable.app/" },
          "about": {
            "@type": "MedicalCondition",
            "name": official.titre,
            "code": { "@type": "MedicalCode", "codeValue": `SDD-${numero}`, "codingSystem": "R2C" },
          },
          "audience": { "@type": "MedicalAudience", "audienceType": "Étudiants en médecine" },
          "inLanguage": "fr",
        })}</script>
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        {/* Top bar */}
        <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="mx-auto max-w-4xl flex items-center justify-between px-4 py-3">
            <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" /> MedContext
            </Link>
            <Button size="sm" onClick={() => { trackEvent('cta_click_sdd_header'); navigate('/auth?mode=signup'); }} variant="outline" className="text-xs">
              <GraduationCap className="h-3.5 w-3.5 mr-1.5" /> S'entraîner
            </Button>
          </div>
        </nav>

        <article className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
          {/* Breadcrumb */}
          <nav className="text-xs text-muted-foreground mb-6 flex items-center gap-1 flex-wrap">
            <Link to="/" className="hover:text-foreground">Accueil</Link>
            <span>/</span>
            <Link to="/sdd" className="hover:text-foreground">SDD</Link>
            <span>/</span>
            <span className="text-foreground font-medium">n°{numero}</span>
          </nav>

          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <Badge variant="outline" className="text-xs" style={{ borderColor: familleInfo?.color, color: familleInfo?.color }}>
                Famille {official.famille}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {FAMILLE_LABELS[official.famille]}
              </Badge>
              {fiche?.tombabilite && (
                <Badge variant={fiche.tombabilite === 'haute' ? 'destructive' : 'secondary'} className="text-xs">
                  Tombabilité {fiche.tombabilite}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              <span className="text-primary">SDD {numero}</span> — {official.titre}
            </h1>
            {fiche?.resumeRapide && (
              <p className="text-base text-muted-foreground leading-relaxed mt-3 border-l-4 border-primary/30 pl-4 italic">
                {fiche.resumeRapide}
              </p>
            )}
          </motion.header>

          {/* Content sections */}
          {fiche ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="mt-10 space-y-8"
            >
              {SECTION_CONFIG.map(({ key, label, icon: Icon }) => {
                const content = fiche[key as keyof FicheSDD] as string | undefined;
                if (!content) return null;
                return (
                  <section key={key} className="rounded-xl border border-border bg-card p-5 sm:p-6">
                    <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
                      <Icon className="h-5 w-5 text-primary" />
                      {label}
                    </h2>
                    <div className="prose prose-sm prose-neutral dark:prose-invert max-w-none whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {content}
                    </div>
                  </section>
                );
              })}

              {/* Réflexes ECOS */}
              {fiche.reflexesECOS?.length > 0 && (
                <section className="rounded-xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    Réflexes ECOS
                  </h2>
                  <ul className="space-y-1.5">
                    {fiche.reflexesECOS.map((r, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-0.5">✓</span> {r}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Pièges fréquents */}
              {fiche.piegesFrequents?.length > 0 && (
                <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Pièges fréquents
                  </h2>
                  <ul className="space-y-1.5">
                    {fiche.piegesFrequents.map((p, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-destructive mt-0.5">⚠</span> {p}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Tags / Spécialités */}
              {(fiche.specialites?.length > 0 || fiche.domainesECOS?.length > 0) && (
                <section className="flex flex-wrap gap-2">
                  {fiche.specialites?.map(s => (
                    <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                  ))}
                  {fiche.domainesECOS?.map(d => (
                    <Badge key={d} variant="secondary" className="text-xs">{d}</Badge>
                  ))}
                </section>
              )}
            </motion.div>
          ) : (
            /* Loading state with helpful message */
            <div className="mt-10 space-y-6">
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground animate-pulse">Chargement du contenu détaillé…</p>
              </div>
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-xl border border-border bg-card p-6 animate-pulse">
                  <div className="h-5 w-1/3 bg-muted rounded mb-3" />
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-muted rounded" />
                    <div className="h-3 w-5/6 bg-muted rounded" />
                    <div className="h-3 w-4/6 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Navigation prev/next */}
          <nav className="mt-12 flex items-center justify-between gap-4 border-t border-border pt-6">
            {prevSdd ? (
              <Link
                to={generateSddPath(prevSdd.numero, prevSdd.titre)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">SDD {prevSdd.numero} — {prevSdd.titre}</span>
                <span className="sm:hidden">SDD {prevSdd.numero}</span>
              </Link>
            ) : <div />}
            {nextSdd ? (
              <Link
                to={generateSddPath(nextSdd.numero, nextSdd.titre)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors text-right"
              >
                <span className="hidden sm:inline">SDD {nextSdd.numero} — {nextSdd.titre}</span>
                <span className="sm:hidden">SDD {nextSdd.numero}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : <div />}
          </nav>

          {/* CTA */}
          <div className="mt-12 text-center rounded-xl border border-border bg-card p-8">
            <h2 className="text-xl font-bold mb-2">Envie de vous entraîner sur cette SDD ?</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Passez une station ECOS simulée avec scoring IA, répétition espacée et gamification.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => { trackEvent('cta_click_sdd'); navigate('/auth?mode=signup'); }} className="gap-2">
                <GraduationCap className="h-4 w-4" /> Commencer gratuitement
              </Button>
            </div>
            <ShareButtons title={pageTitle} trackLabel={`/sdd/${numero}`} />
          </div>
        </article>

        {/* Footer */}
        <footer className="border-t border-border py-6 px-6 text-center text-xs text-muted-foreground space-y-2">
          <p>⚕️ MedContext est un outil d'aide à la révision. Il ne remplace pas le jugement clinique.</p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/sdd" className="hover:text-foreground transition-colors">Toutes les SDD</Link>
            <Link to="/" className="hover:text-foreground transition-colors">Accueil</Link>
            <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            <Link to="/mentions-legales" className="hover:text-foreground transition-colors">Mentions légales</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
