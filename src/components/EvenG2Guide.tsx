/**
 * Interactive step-by-step guide for connecting EVEN G2 glasses to MedContext.
 * Shows on first connection attempt or when troubleshooting.
 */

import { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Glasses, Smartphone, Monitor, Wifi, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface EvenG2GuideProps {
  open: boolean;
  onClose: () => void;
  onSelectMobile: () => void;
  onSelectDesktopRelay: () => void;
  onSelectDesktopDirect: () => void;
}

type Step = 'check-glasses' | 'select-device' | 'mobile-instructions' | 'desktop-instructions';

export function EvenG2Guide({
  open, onClose, onSelectMobile, onSelectDesktopRelay, onSelectDesktopDirect,
}: EvenG2GuideProps) {
  const [step, setStep] = useState<Step>('check-glasses');

  const reset = () => setStep('check-glasses');

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { onClose(); reset(); } }}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Glasses className="h-5 w-5" />
            Connexion EVEN G2
          </DialogTitle>
          <DialogDescription>
            Guide de connexion pas-à-pas
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Check glasses */}
        {step === 'check-glasses' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Vos lunettes EVEN G2 sont-elles allumées ?
            </p>
            <Alert>
              <AlertDescription className="text-sm">
                Double-tappez le TouchBar pour vérifier que l'écran s'allume.
                Si rien ne se passe, chargez vos lunettes puis réessayez.
              </AlertDescription>
            </Alert>
            <div className="flex gap-2">
              <Button onClick={() => setStep('select-device')} className="flex-1">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Oui, elles sont allumées
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Device selection */}
        {step === 'select-device' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Sur quel appareil utilisez-vous MedContext ?
            </p>
            <div className="grid gap-3">
              <Button
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2"
                onClick={() => setStep('mobile-instructions')}
              >
                <Smartphone className="h-6 w-6" />
                <span className="font-medium">Téléphone / Tablette</span>
                <span className="text-xs text-muted-foreground">Connexion directe Bluetooth</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2"
                onClick={() => setStep('desktop-instructions')}
              >
                <Monitor className="h-6 w-6" />
                <span className="font-medium">Ordinateur</span>
                <span className="text-xs text-muted-foreground">Via relais téléphone</span>
              </Button>
            </div>
          </div>
        )}

        {/* Step 3a: Mobile instructions */}
        {step === 'mobile-instructions' && (
          <div className="space-y-4">
            <Alert>
              <AlertDescription className="text-sm">
                <strong>Important :</strong> Assurez-vous que le Bluetooth est activé et que
                les lunettes ne sont <strong>PAS</strong> connectées à l'app Even pendant la connexion.
                Vous devrez peut-être déconnecter les lunettes de l'app Even d'abord.
              </AlertDescription>
            </Alert>

            <ol className="text-sm space-y-2 list-decimal list-inside text-muted-foreground">
              <li>Ouvrez l'app Even → Mes appareils → Déconnecter</li>
              <li>Revenez sur MedContext et appuyez sur « Connecter »</li>
              <li>Sélectionnez « Even G2 » dans le popup Bluetooth</li>
              <li>Répétez pour la 2ème branche si demandé</li>
            </ol>

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('select-device')}>Retour</Button>
              <Button onClick={() => { onSelectMobile(); onClose(); reset(); }} className="flex-1">
                Connecter en Bluetooth
              </Button>
            </div>

            <TroubleshootingSection />
          </div>
        )}

        {/* Step 3b: Desktop instructions */}
        {step === 'desktop-instructions' && (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Les EVEN G2 ne peuvent être connectées qu'à un seul appareil en Bluetooth.
                Si elles sont déjà connectées à votre téléphone, elles sont <strong>invisibles</strong> depuis l'ordinateur.
              </AlertDescription>
            </Alert>

            <p className="text-sm text-muted-foreground font-medium">Deux options :</p>

            <div className="grid gap-3">
              <Button
                variant="outline"
                className="h-auto py-3 flex items-start gap-3 text-left"
                onClick={() => { onSelectDesktopRelay(); onClose(); reset(); }}
              >
                <Wifi className="h-5 w-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm">Utiliser le relais réseau</p>
                  <p className="text-xs text-muted-foreground">
                    Le téléphone reste connecté aux lunettes et sert de pont.
                    Nécessite le même réseau Wi-Fi ou le relais cloud.
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto py-3 flex items-start gap-3 text-left"
                onClick={() => { onSelectDesktopDirect(); onClose(); reset(); }}
              >
                <Glasses className="h-5 w-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm">Connexion directe (déconnecter du téléphone)</p>
                  <p className="text-xs text-muted-foreground">
                    Déconnectez les lunettes de l'app Even, puis connectez-les
                    directement depuis cet ordinateur. Vous perdrez les fonctions Even temporairement.
                  </p>
                </div>
              </Button>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('select-device')}>Retour</Button>
            </div>

            <TroubleshootingSection />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TroubleshootingSection() {
  return (
    <Accordion type="single" collapsible className="mt-2">
      <AccordionItem value="trouble">
        <AccordionTrigger className="text-sm">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Problèmes de connexion ?
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div>
              <p className="font-medium text-foreground">Lunettes non détectées ?</p>
              <ul className="list-disc list-inside space-y-1 mt-1">
                <li>Déconnectez-les de l'app Even d'abord</li>
                <li>Redémarrez les lunettes (5 taps simultanés sur chaque branche)</li>
                <li>Désactivez/réactivez le Bluetooth de votre appareil</li>
                <li>Oubliez « Even G2 » dans vos réglages Bluetooth, puis réessayez</li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-foreground">Connexion réussie mais pas d'affichage ?</p>
              <ul className="list-disc list-inside space-y-1 mt-1">
                <li>Vérifiez que les lunettes ne sont pas en mode silencieux (triple-tap)</li>
                <li>Essayez le bouton « Tester l'affichage » dans les paramètres</li>
              </ul>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
