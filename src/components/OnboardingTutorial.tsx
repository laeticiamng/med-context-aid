import { useState, useEffect } from 'react';
import { getSetting, setSetting } from '@/lib/db';
import { db } from '@/lib/db';
import { buildSeedFiches } from '@/lib/seed-data';
import { Button } from '@/components/ui/button';
import { Mic, FileText, GraduationCap, Search, Keyboard, Pin, X, ChevronRight, ChevronLeft, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const ONBOARDING_KEY = 'onboarding_completed';

interface Step {
  icon: React.ReactNode;
  title: string;
  description: string;
  hint?: string;
}

const steps: Step[] = [
  {
    icon: <ShieldCheck className="h-8 w-8" />,
    title: 'Bienvenue sur MedContext',
    description: 'MedContext est un outil d\'aide-mémoire et d\'entraînement pour professionnels de santé. Il ne remplace en aucun cas le jugement clinique. Les informations affichées sont issues de fiches créées par l\'utilisateur et n\'ont pas été validées par l\'application.',
    hint: '⚕️ En continuant, vous acceptez ces conditions',
  },
  {
    icon: <Mic className="h-8 w-8" />,
    title: 'Dictée intelligente',
    description: 'Appuyez sur le bouton microphone pour démarrer l\'écoute. MedContext transcrit la parole en temps réel et détecte automatiquement le sujet médical abordé.',
    hint: '🎤 Le bouton microphone au centre, en bas de l’écran',
  },
  {
    icon: <Search className="h-8 w-8" />,
    title: 'Détection automatique',
    description: 'Pendant l\'écoute, l\'application analyse les mots-clés médicaux et affiche la fiche correspondante. La barre de confiance indique la pertinence du match.',
    hint: '🎯 Plus la confiance est élevée, plus le match est précis',
  },
  {
    icon: <Keyboard className="h-8 w-8" />,
    title: 'Mode manuel',
    description: 'Pas de micro ? Passez en mode manuel pour taper vos mots-clés directement. Idéal pour une recherche rapide.',
    hint: '⌨️ Bouton "Manuel" en bas de l\'écran',
  },
  {
    icon: <Pin className="h-8 w-8" />,
    title: 'Épingler une fiche',
    description: 'Quand une fiche est affichée, épinglez-la pour empêcher le changement automatique pendant l\'écoute. Utile pour garder une fiche sous les yeux.',
    hint: '📌 Icône en haut à droite du sujet détecté',
  },
  {
    icon: <GraduationCap className="h-8 w-8" />,
    title: 'Base ECOS & Entraînement',
    description: 'Accédez aux 356 Situations de Départ (SDD) du référentiel R2C. Révisez avec la répétition espacée et entraînez-vous aux stations ECOS.',
    hint: '🎓 Onglet ECOS dans la barre de navigation en bas',
  },
  {
    icon: <FileText className="h-8 w-8" />,
    title: 'Vos fiches personnelles',
    description: 'Créez, importez et organisez vos propres fiches médicales. Elles sont indexées automatiquement pour la recherche vocale et manuelle.',
    hint: '📝 Accessible via le bouton "Plus" dans la barre en bas',
  },
];

const contentVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
};

export function OnboardingTutorial() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    getSetting(ONBOARDING_KEY).then(val => {
      if (val !== 'true') setShow(true);
    });
  }, []);

  const complete = async () => {
    await setSetting(ONBOARDING_KEY, 'true');
    // Also mark disclaimer as accepted (merged into onboarding)
    await setSetting('disclaimerAccepted', 'true');
    // Seed demo fiches if DB is empty
    const count = await db.fiches.count();
    if (count === 0) {
      const fiches = buildSeedFiches();
      await db.fiches.bulkAdd(fiches);
    }
    setShow(false);
  };

  const goTo = (i: number) => {
    setDirection(i > step ? 1 : -1);
    setStep(i);
  };

  const next = () => {
    if (step < steps.length - 1) goTo(step + 1);
    else complete();
  };

  const prev = () => {
    if (step > 0) goTo(step - 1);
  };

  if (!show) return null;

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const isFirst = step === 0;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 40, scale: 0.95, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 40, scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-md mx-4 mb-20 sm:mb-0 rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
          >
            {/* Close — hidden on first step (disclaimer must be acknowledged) */}
            <div className="flex justify-end p-3 pb-0">
              {!isFirst && (
                <button
                  type="button"
                  onClick={complete}
                  aria-label="Fermer le tutoriel"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Animated content */}
            <div className="px-6 pb-2 text-center overflow-hidden min-h-[200px] flex flex-col items-center justify-center">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={contentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', damping: 30, stiffness: 300, duration: 0.3 }}
                  className="w-full"
                >
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, type: 'spring', damping: 20 }}
                    className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4"
                  >
                    {current.icon}
                  </motion.div>
                  <h2 className="text-lg font-bold mb-2">{current.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{current.description}</p>
                  {current.hint && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-xs text-primary/80 mt-2 font-medium"
                    >
                      {current.hint}
                    </motion.p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress dots */}
            <div className="flex justify-center gap-1.5 py-3" role="tablist" aria-label="Étapes du tutoriel">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  aria-label={`Étape ${i + 1} sur ${steps.length}`}
                  aria-selected={i === step}
                  role="tab"
                  className="relative h-2 rounded-full bg-muted-foreground/20"
                  style={{ width: i === step ? 24 : 8, transition: 'width 0.3s' }}
                >
                  {i === step && (
                    <motion.span
                      layoutId="onboarding-dot"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between px-6 pb-6">
              <Button variant="ghost" size="sm" onClick={prev} disabled={isFirst} className="gap-1">
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </Button>
              {!isFirst && (
                <Button variant="ghost" size="sm" onClick={complete} className="text-muted-foreground">
                  Passer
                </Button>
              )}
              <Button size="sm" onClick={next} className="gap-1">
                {isFirst ? 'J\'accepte et je continue' : isLast ? 'Commencer' : 'Suivant'}
                {!isLast && !isFirst && <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
