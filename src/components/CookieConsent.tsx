import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CONSENT_KEY = 'cookie_consent';

type ConsentValue = 'all' | 'essential' | null;

export function getAnalyticsConsent(): boolean {
  return localStorage.getItem(CONSENT_KEY) === 'all';
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = (value: ConsentValue) => {
    if (value) {
      localStorage.setItem(CONSENT_KEY, value);
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-[100] p-4 sm:p-6"
        >
          <div className="mx-auto max-w-lg rounded-xl border border-border bg-card shadow-lg p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <Shield className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm text-card-foreground">Gestion des cookies</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Nous utilisons des cookies essentiels au fonctionnement du site. Des cookies analytiques peuvent être activés avec votre consentement pour nous aider à améliorer nos services.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button size="sm" className="flex-1" onClick={() => accept('all')}>
                Tout accepter
              </Button>
              <Button size="sm" variant="outline" className="flex-1" onClick={() => accept('essential')}>
                Refuser tout
              </Button>
            </div>

            <div className="flex items-center justify-center gap-3 text-[11px] text-muted-foreground">
              <Link to="/confidentialite" className="hover:text-foreground transition-colors underline-offset-2 hover:underline">
                Politique de confidentialité
              </Link>
              <span>·</span>
              <Link to="/cgu" className="hover:text-foreground transition-colors underline-offset-2 hover:underline">
                CGU
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
