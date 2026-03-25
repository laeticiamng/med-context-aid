/**
 * Setup wizard for the phone relay connection.
 * Shown when a desktop user tries to connect G2 glasses.
 */

import { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Wifi, Cloud, Smartphone, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import type { G2ConnectionMode, RelayOptions } from '@/lib/even-g2-bridge';

interface EvenG2RelaySetupProps {
  open: boolean;
  onModeSelected: (mode: G2ConnectionMode, relayOptions?: RelayOptions) => void;
  onCancel: () => void;
}

type Strategy = 'websocket' | 'supabase-realtime' | 'phone-only';
type TestState = 'idle' | 'testing' | 'success' | 'error';

export function EvenG2RelaySetup({ open, onModeSelected, onCancel }: EvenG2RelaySetupProps) {
  const [strategy, setStrategy] = useState<Strategy>('phone-only');
  const [phoneIp, setPhoneIp] = useState('');
  const [phonePort, setPhonePort] = useState('8765');
  const [pairingCode, setPairingCode] = useState('');
  const [testState, setTestState] = useState<TestState>('idle');
  const [latency, setLatency] = useState<number | null>(null);

  const handleTestConnection = async () => {
    setTestState('testing');
    setLatency(null);

    try {
      if (strategy === 'websocket') {
        const start = Date.now();
        const ws = new WebSocket(`ws://${phoneIp}:${phonePort}`);
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => { ws.close(); reject(new Error('timeout')); }, 5000);
          ws.onopen = () => {
            clearTimeout(timeout);
            setLatency(Date.now() - start);
            ws.close();
            resolve();
          };
          ws.onerror = () => { clearTimeout(timeout); reject(new Error('connection failed')); };
        });
        setTestState('success');
      } else if (strategy === 'supabase-realtime') {
        // For Supabase, we just verify the channel can be joined
        const { supabase } = await import('@/integrations/supabase/client');
        const channel = supabase.channel(`g2-relay-test-${pairingCode}`);
        const start = Date.now();
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => { supabase.removeChannel(channel); reject(new Error('timeout')); }, 10000);
          channel.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              clearTimeout(timeout);
              setLatency(Date.now() - start);
              supabase.removeChannel(channel);
              resolve();
            } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              clearTimeout(timeout);
              supabase.removeChannel(channel);
              reject(new Error(status));
            }
          });
        });
        setTestState('success');
      }
    } catch {
      setTestState('error');
    }
  };

  const handleConfirm = () => {
    const relayOptions: RelayOptions = { strategy };

    if (strategy === 'websocket') {
      relayOptions.phoneIp = phoneIp;
      relayOptions.phonePort = parseInt(phonePort, 10) || 8765;
    } else if (strategy === 'supabase-realtime') {
      relayOptions.supabaseChannel = `g2-relay-${pairingCode}`;
    }

    onModeSelected('relay', relayOptions);
  };

  const canConfirm =
    strategy === 'phone-only' ||
    (strategy === 'websocket' && phoneIp.trim().length > 0) ||
    (strategy === 'supabase-realtime' && pairingCode.trim().length >= 4);

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onCancel(); }}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configuration du relais G2</DialogTitle>
          <DialogDescription>
            Choisissez comment connecter MedContext aux lunettes via votre téléphone.
          </DialogDescription>
        </DialogHeader>

        <RadioGroup value={strategy} onValueChange={(v) => { setStrategy(v as Strategy); setTestState('idle'); }}>
          <div className="space-y-3">
            {/* Phone-only */}
            <Label
              htmlFor="phone-only"
              className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent/50 transition-colors"
            >
              <RadioGroupItem value="phone-only" id="phone-only" className="mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  <span className="font-medium text-sm">MedContext sur téléphone</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Le plus simple. Ouvrez MedContext sur votre téléphone — il se connecte
                  directement aux lunettes. L'ordinateur sert de tableau de bord.
                </p>
              </div>
            </Label>

            {/* WebSocket LAN */}
            <Label
              htmlFor="websocket"
              className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent/50 transition-colors"
            >
              <RadioGroupItem value="websocket" id="websocket" className="mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Wifi className="h-4 w-4" />
                  <span className="font-medium text-sm">Relais réseau local</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Faible latence. Le téléphone sert de pont BLE sur le même réseau Wi-Fi.
                </p>
              </div>
            </Label>

            {/* Supabase Realtime */}
            <Label
              htmlFor="supabase-realtime"
              className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent/50 transition-colors"
            >
              <RadioGroupItem value="supabase-realtime" id="supabase-realtime" className="mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Cloud className="h-4 w-4" />
                  <span className="font-medium text-sm">Relais cloud</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Fonctionne partout (Wi-Fi différent, 4G). Latence plus élevée (~200-500ms).
                </p>
              </div>
            </Label>
          </div>
        </RadioGroup>

        {/* Strategy-specific options */}
        {strategy === 'websocket' && (
          <div className="space-y-3 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="phoneIp" className="text-sm">Adresse IP du téléphone</Label>
              <Input
                id="phoneIp"
                placeholder="192.168.1.42"
                value={phoneIp}
                onChange={(e) => setPhoneIp(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phonePort" className="text-sm">Port (par défaut 8765)</Label>
              <Input
                id="phonePort"
                placeholder="8765"
                value={phonePort}
                onChange={(e) => setPhonePort(e.target.value)}
              />
            </div>
          </div>
        )}

        {strategy === 'supabase-realtime' && (
          <div className="space-y-3 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="pairingCode" className="text-sm">Code de jumelage</Label>
              <Input
                id="pairingCode"
                placeholder="ex: 482913"
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value)}
                maxLength={10}
              />
              <p className="text-xs text-muted-foreground">
                Entrez le même code sur les deux appareils pour les jumeler.
              </p>
            </div>
          </div>
        )}

        {/* Test connection */}
        {strategy !== 'phone-only' && canConfirm && (
          <div className="mt-2">
            <Button variant="outline" size="sm" onClick={handleTestConnection} disabled={testState === 'testing'}>
              {testState === 'testing' && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {testState === 'success' && <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />}
              {testState === 'error' && <XCircle className="h-4 w-4 mr-2 text-red-500" />}
              Tester la connexion
            </Button>
            {testState === 'success' && latency !== null && (
              <p className="text-xs text-green-600 mt-1">Connecté — latence : {latency}ms</p>
            )}
            {testState === 'error' && (
              <p className="text-xs text-red-500 mt-1">Connexion échouée. Vérifiez les paramètres.</p>
            )}
          </div>
        )}

        {strategy === 'phone-only' && (
          <Alert className="mt-2">
            <AlertDescription className="text-sm">
              Ouvrez <strong>MedContext</strong> dans Chrome sur votre téléphone.
              C'est une PWA, elle fonctionne comme une app native.
              Votre téléphone se connectera directement aux lunettes en Bluetooth.
            </AlertDescription>
          </Alert>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <Button variant="ghost" onClick={onCancel}>Annuler</Button>
          <Button onClick={handleConfirm} disabled={!canConfirm} className="flex-1">
            {strategy === 'phone-only' ? 'Compris' : 'Connecter'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
