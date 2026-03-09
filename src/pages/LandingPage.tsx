import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Mic, Brain, Trophy, ArrowRight, BookOpen, BarChart3, Check, X, Clock, Mail, Sparkles, Zap, Shield, Gamepad2, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { trackEvent } from '@/hooks/use-analytics';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { OFFICIAL_SDD_LIST } from '@/lib/sdd-official-list';
import { generateSddPath } from './SddPublicPage';
import { checkClientRateLimit } from '@/lib/rate-limit';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { ParticleField } from '@/components/ParticleField';

/* ── ECOS Countdown Banner ── */
const NEXT_ECOS_DATE = new Date('2026-06-16T08:00:00+02:00');
const ECOS_LABEL = 'ECOS 2026';

function useCountdown(target: Date) {
  const calc = () => {
    const diff = Math.max(0, target.getTime() - Date.now());
    return {
      days: Math.floor(diff / 86_400_000),
      hours: Math.floor((diff % 86_400_000) / 3_600_000),
      minutes: Math.floor((diff % 3_600_000) / 60_000),
      seconds: Math.floor((diff % 60_000) / 1_000),
      passed: diff === 0,
    };
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc), 1_000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return t;
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[3rem]">
      <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[10px] uppercase tracking-wider opacity-80 mt-0.5">{label}</span>
    </div>
  );
}

function EcosCountdownBanner() {
  const navigate = useNavigate();
  const t = useCountdown(NEXT_ECOS_DATE);
  if (t.passed) return null;

  return (
    <div className="relative bg-primary text-primary-foreground overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary animate-pulse opacity-30 pointer-events-none" />
      <div className="relative mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Clock className="h-4 w-4 shrink-0" />
          <span>{ECOS_LABEL} dans</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <CountdownUnit value={t.days} label="jours" />
          <span className="text-xl font-bold opacity-50">:</span>
          <CountdownUnit value={t.hours} label="heures" />
          <span className="text-xl font-bold opacity-50">:</span>
          <CountdownUnit value={t.minutes} label="min" />
          <span className="text-xl font-bold opacity-50">:</span>
          <CountdownUnit value={t.seconds} label="sec" />
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => { trackEvent('cta_click_countdown'); navigate('/sdd'); }}
          className="text-xs font-semibold px-4 shrink-0"
        >
          Réviser maintenant
        </Button>
      </div>
    </div>
  );
}


const features = [
  { icon: GraduationCap, title: '356 situations couvertes', description: 'Toutes les situations de départ du programme officiel de médecine, structurées et enrichies.', accent: 'from-blue-500/20 to-indigo-500/20', span: 'sm:col-span-2' },
  { icon: Mic, title: 'Dictée intelligente', description: 'Parlez dans votre micro, MedContext identifie automatiquement les fiches pertinentes en temps réel.', accent: 'from-emerald-500/20 to-teal-500/20', span: '' },
  { icon: Brain, title: 'Scoring IA', description: 'Évaluation automatique de votre communication médecin-patient par intelligence artificielle.', accent: 'from-purple-500/20 to-pink-500/20', span: '' },
  { icon: Gamepad2, title: 'Gamification', description: 'Gagnez des XP, débloquez des badges et maintenez votre streak de révision quotidien.', accent: 'from-rose-500/20 to-red-500/20', span: '' },
  { icon: WifiOff, title: 'Mode hors-ligne', description: 'Application installable sur votre téléphone. Révisez dans le métro, en garde ou sans Wi-Fi.', accent: 'from-cyan-500/20 to-sky-500/20', span: '' },
  { icon: Trophy, title: 'Révisions optimisées', description: 'Un algorithme planifie vos révisions pour que vous reteniez mieux, plus longtemps.', accent: 'from-amber-500/20 to-orange-500/20', span: 'sm:col-span-2' },
];

const stats = [
  { value: '356', label: 'Situations de départ' },
  { value: '11', label: 'Domaines ECOS' },
  { value: '5', label: 'Familles de situations' },
  { value: '100%', label: 'Gratuit' },
];

const competitors = [
  { feature: '356 situations couvertes', medcontext: true, anki: false, ecni: false, prepEcos: false },
  { feature: 'Fiches structurées par situation', medcontext: true, anki: false, ecni: true, prepEcos: false },
  { feature: 'Scoring IA communication', medcontext: true, anki: false, ecni: false, prepEcos: false },
  { feature: 'Révisions planifiées automatiquement', medcontext: true, anki: true, ecni: false, prepEcos: false },
  { feature: 'Entraînement ECOS simulé', medcontext: true, anki: false, ecni: false, prepEcos: true },
  { feature: 'Fonctionne hors-ligne', medcontext: true, anki: true, ecni: false, prepEcos: false },
  { feature: 'Gratuit sans inscription', medcontext: true, anki: true, ecni: false, prepEcos: false },
  { feature: 'Gamification (streaks, badges)', medcontext: true, anki: false, ecni: false, prepEcos: false },
];

// SDD populaires à haute tombabilité
const POPULAR_SDD_NUMEROS = [4, 44, 56, 76, 162, 178, 247, 291];
const popularSdds = POPULAR_SDD_NUMEROS
  .map(n => OFFICIAL_SDD_LIST.find(s => s.numero === n))
  .filter(Boolean) as typeof OFFICIAL_SDD_LIST;

const faqs = [
  { q: "Qu'est-ce qu'une situation de départ ?", a: "Une situation de départ est un motif de consultation, un symptôme ou un résultat d'examen qui sert de point de départ au raisonnement médical. Le programme officiel de médecine en compte 356, classées en 5 grandes familles." },
  { q: "Comment se préparer efficacement aux ECOS ?", a: "La préparation aux ECOS repose sur la maîtrise des 356 situations officielles, l'entraînement à la communication médecin-patient et la connaissance des réflexes cliniques. MedContext propose des fiches structurées, un entraînement avec timer et un scoring par IA." },
  { q: "Quels sont les 11 domaines de compétences ECOS ?", a: "Ils couvrent : l'anamnèse, l'examen clinique, la démarche diagnostique, l'annonce diagnostique, la prescription thérapeutique, l'éducation thérapeutique, l'urgence, la communication interdisciplinaire, la prévention, l'éthique, et le suivi du patient." },
  { q: "Quel est le programme officiel couvert ?", a: "MedContext couvre l'intégralité du programme officiel du 2ᵉ cycle (externat) en médecine en France. Ce programme définit 356 situations que les étudiants doivent maîtriser, organisées en items de connaissance de rangs A et B." },
  { q: "MedContext est-il gratuit ?", a: "Oui, MedContext est entièrement gratuit. Les fiches des 356 situations sont accessibles sans inscription. Un compte gratuit est nécessaire pour les fonctionnalités avancées : entraînement ECOS, scoring IA, révisions planifiées et synchronisation. L'application fonctionne aussi hors-ligne." },
  { q: "Comment fonctionne le scoring IA ?", a: "Vous dictez votre réponse à une station ECOS simulée. L'intelligence artificielle analyse la clarté, l'empathie et la structure de votre communication, puis vous donne un score détaillé avec des suggestions d'amélioration." },
  { q: "Puis-je utiliser MedContext sur mobile ?", a: "Absolument. MedContext est optimisé pour mobile. Vous pouvez l'installer sur votre écran d'accueil comme une application et l'utiliser même sans connexion internet (métro, garde, etc.)." },
  { q: "Les révisions planifiées, c'est quoi ?", a: "C'est un algorithme scientifique qui planifie automatiquement vos révisions en fonction de votre niveau de maîtrise. Les situations que vous maîtrisez moins bien reviennent plus souvent, pour une mémorisation durable." },
  { q: "Quelles sont les 5 familles de situations ?", a: "Les 356 situations sont classées en 5 familles : symptômes et signes cliniques, données paracliniques, prise en charge aiguë et chronique, prévention et dépistage, et situations diverses (urgence, éthique, annonce…)." },
  { q: "Comment fonctionne la gamification ?", a: "MedContext attribue des points d'expérience et des badges à chaque révision, station ECOS terminée ou série de jours consécutifs. Un classement et des défis hebdomadaires stimulent la régularité et la progression." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' as const } }),
};

const blurReveal = {
  hidden: { opacity: 0, y: 30, filter: 'blur(12px)', scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1, y: 0, filter: 'blur(0px)', scale: 1,
    transition: { delay: 0.15 + i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

const CellIcon = ({ value }: { value: boolean }) =>
  value ? <Check className="h-5 w-5 text-primary mx-auto" /> : <X className="h-5 w-5 text-muted-foreground/40 mx-auto" />;

const EmailCapture = React.forwardRef<HTMLDivElement>(function EmailCapture(_props, _ref) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Adresse email invalide');
      return;
    }
    if (!checkClientRateLimit('email_lead', 3, 300_000)) {
      toast.error('Trop de tentatives. Réessayez dans quelques minutes.');
      return;
    }
    setLoading(true);
    try {
      await supabase.from('email_leads').insert({ email: trimmed, source: 'landing_cta' });
      trackEvent('email_lead_captured');
      setDone(true);
      toast.success('Inscription réussie !');
    } catch {
      toast.error('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <p className="text-sm text-primary font-medium mt-4 flex items-center gap-2 justify-center">
        <Check className="h-4 w-4" /> Vous recevrez un rappel avant les ECOS.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
      <div className="relative flex-1">
        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="email"
          placeholder="votre@email.fr"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="pl-10"
          disabled={loading}
        />
      </div>
      <Button type="submit" disabled={loading} size="default" className="shrink-0">
        {loading ? '…' : 'Rappel avant les ECOS'}
      </Button>
    </form>
  );
});

function TiltCard({ children, i, span, accent }: { children: React.ReactNode; i: number; span: string; accent: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });
  const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);
  const glareOpacity = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });

  const handleMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
    glareOpacity.set(0.18);
  }, [x, y, glareOpacity]);

  const handleLeave = useCallback(() => { x.set(0); y.set(0); glareOpacity.set(0); }, [x, y, glareOpacity]);

  return (
    <motion.div
      ref={cardRef}
      custom={i}
      variants={blurReveal}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-6 hover:glow-border transition-all duration-300 will-change-[transform,opacity,filter] ${span}`}
    >
      {/* Glare overlay */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-2xl z-10"
        style={{
          opacity: glareOpacity,
          background: useTransform(
            [glareX, glareY] as any,
            ([gx, gy]: number[]) =>
              `radial-gradient(circle at ${gx}% ${gy}%, hsl(var(--primary) / 0.35), transparent 60%)`
          ),
        }}
      />
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      {children}
    </motion.div>
  );
}

const ParallaxSection = React.forwardRef<HTMLElement, { children: React.ReactNode; className?: string; offset?: number }>(
  function ParallaxSection({ children, className, offset = 40 }, _ref) {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
    return (
      <section ref={ref} className={className}>
        <motion.div style={{ y }}>{children}</motion.div>
      </section>
    );
  }
);

export default function LandingPage() {
  const navigate = useNavigate();
  const [liveStats, setLiveStats] = useState<{ users: number; stations: number; trainings: number } | null>(null);

  // Hero parallax hooks (must be at top level)
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroImgY = useTransform(heroProgress, [0, 1], [0, -80]);
  const heroTextY = useTransform(heroProgress, [0, 1], [0, -40]);
  const heroOpacity = useTransform(heroProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    supabase.functions.invoke('get-public-stats', { method: 'GET' })
      .then(({ data }) => { if (data) setLiveStats(data); })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <EcosCountdownBanner />

      {/* Hero — parallax */}
      <header ref={heroRef} className="hero-mesh relative flex flex-col items-center justify-center px-6 pt-24 pb-20 text-center overflow-hidden">
        <ParticleField />
        <motion.div className="relative z-10" style={{ y: heroTextY, opacity: heroOpacity }}>
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full glass-card px-4 py-1.5 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Préparation ECOS 2026 — 100% gratuit
            </span>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
            <motion.img src="/icon-512.png" alt="MedContext — Préparation ECOS" className="mx-auto h-20 w-20 rounded-2xl mb-6 shadow-lg animate-float" style={{ y: heroImgY }} />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Med<span className="gradient-text">Context</span>
            </h1>
            <p className="mt-3 text-lg sm:text-xl font-medium text-muted-foreground">
              Préparez vos ECOS <span className="hidden sm:inline">(Examens Cliniques Objectifs Structurés)</span> efficacement, gratuitement
            </p>
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }} className="max-w-2xl mx-auto mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Révisez les <strong className="text-foreground">356 situations de départ</strong> du programme officiel.
            Entraînez-vous à la communication médecin-patient avec un{' '}
            <strong className="text-foreground">scoring par IA</strong>. Mémorisez durablement grâce aux{' '}
            <strong className="text-foreground">révisions planifiées</strong>.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }} className="mt-10 flex flex-col gap-3 sm:flex-row justify-center">
            <Button
              size="lg"
              onClick={() => { trackEvent('cta_click_hero'); navigate('/auth?mode=signup'); }}
              className="gap-2 text-base px-8 shadow-lg glow-border"
            >
              Commencer gratuitement <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => { trackEvent('cta_click_hero_sdd'); navigate('/sdd'); }} className="gap-2 text-base px-8 glass-card">
              <BookOpen className="h-4 w-4" /> Voir les 356 situations
            </Button>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.3 }} className="mt-4 text-sm text-muted-foreground">
            Déjà inscrit ?{' '}
            <button onClick={() => navigate('/auth')} className="text-primary hover:underline font-medium">Se connecter</button>
          </motion.p>
        </motion.div>
      </header>

      {/* Stats — animated counters */}
      <section className="border-y border-border bg-muted/30 py-12">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-8 px-6 sm:grid-cols-4">
          {stats.map((s, i) => (
            <AnimatedCounter key={s.label} value={s.value} label={s.label} index={i} />
          ))}
        </div>
      </section>

      {/* Features — glassmorphism cards */}
      <ParallaxSection className="py-20 px-6" offset={30}>
        <div className="mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full glass-card px-3 py-1 text-xs font-semibold text-primary mb-4">
              <Zap className="h-3.5 w-3.5" /> Fonctionnalités
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Tout ce qu'il faut pour{' '}
              <span className="gradient-text">réussir les ECOS</span>
            </h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="grid gap-4 sm:grid-cols-4"
          >
            {features.map((f, i) => (
              <TiltCard key={f.title} i={i} span={f.span} accent={f.accent}>
                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors mb-4">
                    <f.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </div>
              </TiltCard>
            ))}
          </motion.div>
        </div>
      </ParallaxSection>

      {/* How it works */}
      <section className="hero-mesh border-t border-border py-20 px-6">
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-12">
            <span className="inline-flex items-center gap-1.5 rounded-full glass-card px-3 py-1 text-xs font-semibold text-primary mb-4">
              <Shield className="h-3.5 w-3.5" /> Méthode
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Comment ça <span className="gradient-text">marche ?</span>
            </h2>
          </motion.div>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { icon: BookOpen, step: '1', title: 'Explorez', desc: 'Parcourez les 356 situations classées par famille et spécialité.' },
              { icon: Mic, step: '2', title: 'Entraînez-vous', desc: 'Simulez des stations ECOS avec timer et correction détaillée par IA.' },
              { icon: BarChart3, step: '3', title: 'Progressez', desc: 'Vos révisions sont planifiées automatiquement pour une mémorisation durable.' },
            ].map((s, i) => (
              <motion.div key={s.step} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="flex flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-xl mb-4 shadow-lg glow-border">
                  {s.step}
                </div>
                <h3 className="font-bold text-lg">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SDD populaires — Maillage interne */}
      <ParallaxSection className="py-20 px-6" offset={25}>
        <div className="mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
              Situations les plus <span className="gradient-text">tombables</span> aux ECOS
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Commencez par réviser ces situations de départ fréquemment retrouvées aux examens.
            </p>
          </motion.div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {popularSdds.map((s, i) => (
              <motion.div key={s.numero} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Link
                  to={generateSddPath(s.numero, s.titre)}
                  onClick={() => trackEvent('cta_click_popular_sdd', `/sdd/${s.numero}`)}
                  className="group block rounded-2xl border border-border bg-card p-5 hover:glow-border hover:border-primary/30 transition-all duration-300"
                >
                  <span className="text-xs font-mono gradient-text font-bold">N°{s.numero}</span>
                  <p className="font-semibold text-sm mt-1.5 group-hover:text-primary transition-colors">{s.titre}</p>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/sdd" onClick={() => trackEvent('cta_click_sdd_hub')} className="text-sm text-primary font-semibold hover:underline inline-flex items-center gap-1">
              Voir les 356 situations <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </ParallaxSection>

      {/* Comparatif concurrents */}
      <section className="border-t border-border bg-muted/20 py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
              Pourquoi choisir <span className="gradient-text">MedContext</span> ?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comparatif avec les alternatives populaires pour la préparation aux ECOS.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }} className="overflow-x-auto rounded-2xl border border-border glass-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left p-4 font-semibold text-muted-foreground">Fonctionnalité</th>
                  <th className="p-4 font-bold text-primary text-center min-w-[100px]">MedContext</th>
                  <th className="p-4 font-semibold text-muted-foreground text-center min-w-[80px]">Anki</th>
                  <th className="p-4 font-semibold text-muted-foreground text-center min-w-[80px]">ECNi / Sides</th>
                  <th className="p-4 font-semibold text-muted-foreground text-center min-w-[80px]">Prép. ECOS</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((row, i) => (
                  <tr key={row.feature} className={`border-b border-border last:border-0 ${i % 2 === 0 ? 'bg-card/50' : 'bg-muted/10'}`}>
                    <td className="p-4 font-medium">{row.feature}</td>
                    <td className="p-4 bg-primary/5"><CellIcon value={row.medcontext} /></td>
                    <td className="p-4"><CellIcon value={row.anki} /></td>
                    <td className="p-4"><CellIcon value={row.ecni} /></td>
                    <td className="p-4"><CellIcon value={row.prepEcos} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* Social proof dynamique */}
      <section className="border-t border-border py-16 px-6">
        <div className="mx-auto max-w-3xl">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-center text-3xl font-extrabold mb-2">
              La communauté <span className="gradient-text">MedContext</span>
            </h2>
            <p className="text-center text-muted-foreground mb-10">Des étudiants en médecine s'entraînent déjà sur la plateforme.</p>
            {liveStats && (liveStats.users > 0 || liveStats.stations > 0 || liveStats.trainings > 0) ? (
              <div className="grid grid-cols-3 gap-6 text-center">
                {liveStats.users > 0 && (
                  <AnimatedCounter value={String(liveStats.users)} label="Étudiants actifs" index={0} />
                )}
                {liveStats.stations > 0 && (
                  <AnimatedCounter value={String(liveStats.stations)} label="Stations ECOS évaluées" index={1} />
                )}
                {liveStats.trainings > 0 && (
                  <AnimatedCounter value={String(liveStats.trainings)} label="Sessions d'entraînement" index={2} />
                )}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-6 text-center">
                <AnimatedCounter value="356" label="Situations couvertes" index={0} />
                <AnimatedCounter value="11" label="Domaines de compétences" index={1} />
                <AnimatedCounter value="100%" label="Gratuit" index={2} />
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <ParallaxSection className="border-t border-border bg-muted/20 py-20 px-6" offset={20}>
        <div className="mx-auto max-w-3xl">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">Questions fréquentes</h2>
            <p className="text-muted-foreground">Tout ce que vous devez savoir sur MedContext et la préparation aux ECOS.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
            <Accordion type="multiple" className="space-y-3">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="rounded-2xl border border-border bg-card px-5 data-[state=open]:glow-border transition-all duration-300">
                  <AccordionTrigger className="text-left font-semibold py-4 hover:no-underline">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </ParallaxSection>

      {/* CTA bottom + Email capture */}
      <section className="hero-mesh relative py-20 px-6 text-center">
        <div className="relative z-10">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
              Prêt à <span className="gradient-text">commencer</span> ?
            </h2>
            <p className="text-muted-foreground mb-8 text-lg">Créez un compte gratuit pour débloquer toutes les fonctionnalités.</p>
            <Button size="lg" onClick={() => { trackEvent('cta_click_bottom'); navigate('/auth?mode=signup'); }} className="gap-2 text-base px-10 shadow-lg glow-border">
              Créer un compte gratuit <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="mt-10">
              <p className="text-xs text-muted-foreground mb-1">📩 Recevez un email de rappel 1 semaine avant les ECOS 2026</p>
              <EmailCapture />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust / Credibility */}
      <section className="border-t border-border py-10 px-6 text-center">
        <div className="mx-auto max-w-2xl space-y-3">
          <p className="text-sm font-semibold text-foreground">Conçu par des étudiants en médecine, pour des étudiants en médecine.</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            MedContext est un projet indépendant et open-source, construit à partir du programme officiel du 2ᵉ cycle.
            Les contenus sont vérifiés par des internes et enrichis par intelligence artificielle.
            L'application ne remplace pas le jugement clinique.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img src="/icon-192.png" alt="MedContext" className="h-6 w-6 rounded-md" />
              <span className="text-sm font-semibold">MedContext</span>
            </div>
            <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground">
              <Link to="/sdd" className="hover:text-foreground transition-colors">Toutes les situations</Link>
              <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
              <Link to="/mentions-legales" className="hover:text-foreground transition-colors">Mentions légales</Link>
              <Link to="/cgu" className="hover:text-foreground transition-colors">CGU</Link>
              <Link to="/confidentialite" className="hover:text-foreground transition-colors">Confidentialité</Link>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-4">© {new Date().getFullYear()} EMOTIONSCARE SASU — SIREN 944 505 445 — Amiens, France</p>
        </div>
      </footer>
    </div>
  );
}
