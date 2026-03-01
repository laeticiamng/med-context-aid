import { useState, useEffect } from 'react';
import { getSetting, setSetting } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Mic, FileText, GraduationCap, Search, Keyboard, Pin, Settings, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const ONBOARDING_KEY = 'onboarding_completed';

interface Step {
  icon: React.ReactNode;
  title: string;
  description: string;
  hint?: string;
}

const steps: Step[] = [
  {
    icon: <Mic className="h-8 w-8" />,
    title: 'Écoute contextuelle',
    description: 'Appuyez sur le bouton microphone pour démarrer l\'écoute. MedContext transcrit la parole en temps réel et détecte automatiquement le sujet médical abordé.',
    hint: '🎤 Le bouton vert en bas à droite',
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
    hint: '🎓 Onglet ECOS dans la barre de navigation',
  },
  {
    icon: <FileText className="h-8 w-8" />,
    title: 'Vos fiches personnelles',
    description: 'Créez, importez et organisez vos propres fiches médicales. Elles sont indexées automatiquement pour la recherche vocale et manuelle.',
    hint: '📝 Onglet Fiches dans la barre de navigation',
  },
];

export function OnboardingTutorial() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    getSetting(ONBOARDING_KEY).then(val => {
      if (val !== 'true') setShow(true);
    });
  }, []);

  const complete = async () => {
    setExiting(true);
    await setSetting(ONBOARDING_KEY, 'true');
    setTimeout(() => setShow(false), 300);
  };

  const next = () => {
    if (step < steps.length - 1) setStep(s => s + 1);
    else complete();
  };

  const prev = () => {
    if (step > 0) setStep(s => s - 1);
  };

  if (!show) return null;

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className={cn(
      "fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300",
      exiting ? "opacity-0" : "opacity-100"
    )}>
      <div className={cn(
        "w-full max-w-md mx-4 mb-20 sm:mb-0 rounded-2xl bg-card border border-border shadow-2xl overflow-hidden transition-transform duration-300",
        exiting ? "translate-y-8 scale-95" : "translate-y-0 scale-100"
      )}>
        {/* Close */}
        <div className="flex justify-end p-3 pb-0">
          <button onClick={complete} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-2 text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
            {current.icon}
          </div>
          <h2 className="text-lg font-bold mb-2">{current.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{current.description}</p>
          {current.hint && (
            <p className="text-xs text-primary/80 mt-2 font-medium">{current.hint}</p>
          )}
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 py-3">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === step ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30"
              )}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between px-6 pb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={prev}
            disabled={step === 0}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Précédent
          </Button>

          <Button variant="ghost" size="sm" onClick={complete} className="text-muted-foreground">
            Passer
          </Button>

          <Button size="sm" onClick={next} className="gap-1">
            {isLast ? 'Commencer' : 'Suivant'}
            {!isLast && <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
