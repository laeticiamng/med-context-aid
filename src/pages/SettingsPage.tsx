import { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { db, getSetting, setSetting } from '@/lib/db';
import { rebuildAllIndices } from '@/lib/indexing';
import { THEMES, ThemeName, applyTheme, setupAutoThemeListener } from '@/lib/themes';
import { Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BatchEnrichment } from '@/components/ecos/BatchEnrichment';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Palette, Languages, Download, Upload, RotateCcw, Info, Mic, Database, BookOpen, User, LogOut, RefreshCw, CheckCircle, AlertCircle, ExternalLink, Bug, Glasses, Wifi, Eye,
} from 'lucide-react';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useEvenG2 } from '@/hooks/use-even-g2';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { G2ConnectionMode } from '@/lib/even-g2-bridge';
import { getErrorBuffer } from '@/lib/error-reporting';
import { useAuth } from '@/hooks/use-auth';
import { useIsAdmin } from '@/hooks/use-admin';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';

const THEME_PREVIEW_COLORS: Record<ThemeName, { bg: string; fg: string; card: string; border: string; primary: string; primaryFg: string; muted: string }> = {
  medical: { bg: '#f7f9fc', fg: '#1a2d4a', card: '#ffffff', border: '#dce4ed', primary: '#2a6fc7', primaryFg: '#ffffff', muted: '#7b8ca3' },
  auto: { bg: '#f5f5f5', fg: '#1a1a2e', card: '#ffffff', border: '#e2e8f0', primary: '#4a90d9', primaryFg: '#ffffff', muted: '#94a3b8' },
  standard: { bg: '#ffffff', fg: '#0a1628', card: '#ffffff', border: '#e2e8f0', primary: '#1a1a2e', primaryFg: '#f0f4f8', muted: '#94a3b8' },
  dark: { bg: '#191b1f', fg: '#dfe3ea', card: '#21242a', border: '#2d3039', primary: '#5b8dd9', primaryFg: '#191b1f', muted: '#6b7280' },
  glasses: { bg: '#0a0a0a', fg: '#00ff41', card: '#121212', border: '#1a3a1a', primary: '#00ff41', primaryFg: '#0a0a0a', muted: '#888888' },
  clinique: { bg: '#1c2a42', fg: '#f0f4f8', card: '#243352', border: '#2e3f5c', primary: '#f0f4f8', primaryFg: '#1c2a42', muted: '#7a8baa' },
};

export default function SettingsPage() {
  const { user, signOut, syncStatus, syncProgress, lastSyncedAt, triggerSync } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<ThemeName>('medical');
  const [lang, setLang] = useState('fr-FR');
  const [resetOpen, setResetOpen] = useState(false);
  const [ficheCount, setFicheCount] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [retentionAlertsEnabled, setRetentionAlertsEnabled] = useState(true);
  const [retentionData, setRetentionData] = useState<{ avgRetention: number; threshold: number; timestamp: number } | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // G2 settings
  const g2 = useEvenG2({ autoSendOnMatch: false, antiFlickerMs: 3000 });
  const [g2Mode, setG2Mode] = useState<G2ConnectionMode>('web-bluetooth');
  const [g2HudMode, setG2HudMode] = useState<'full' | 'urgent'>('full');
  const [g2Specialty, setG2Specialty] = useState('');
  const [g2HudLang, setG2HudLang] = useState<'fr' | 'en' | 'de'>('fr');

  useEffect(() => {
    getSetting('theme').then(t => { if (t) setTheme(t as ThemeName); });
    getSetting('lang').then(l => { if (l) setLang(l); });
    getSetting('retention_alerts_disabled').then(v => { if (v === 'true') setRetentionAlertsEnabled(false); });
    getSetting('debug_mode').then(v => { if (v === 'true') setDebugMode(true); });
    getSetting('g2_connection_mode').then(v => { if (v) setG2Mode(v as G2ConnectionMode); });
    getSetting('g2_hud_mode').then(v => { if (v === 'urgent') setG2HudMode('urgent'); });
    getSetting('g2_specialty').then(v => { if (v) setG2Specialty(v); });
    getSetting('g2_hud_lang').then(v => { if (v) setG2HudLang(v as 'fr' | 'en' | 'de'); });
    db.fiches.count().then(setFicheCount);
    db.sessions.count().then(setSessionCount);
    // Load retention data from localStorage
    try {
      const raw = localStorage.getItem('admin_retention_alert');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.timestamp < 86_400_000) {
          setRetentionData(parsed);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const changeTheme = async (t: ThemeName) => {
    setTheme(t);
    applyTheme(t);
    setupAutoThemeListener(t);
    await setSetting('theme', t);
  };

  // Listen for system theme changes in auto mode
  useEffect(() => {
    setupAutoThemeListener(theme);
    return () => setupAutoThemeListener('standard'); // cleanup
  }, [theme]);

  const changeLang = async (l: string) => {
    setLang(l);
    await setSetting('lang', l);
  };

  // Export everything
  const exportAll = async () => {
    const data = {
      version: 2,
      exportedAt: new Date().toISOString(),
      fiches: await db.fiches.toArray(),
      sessions: await db.sessions.toArray(),
      settings: await db.settings.toArray(),
      fichesSDD: await db.fichesSDD.toArray(),
      trainingSessions: await db.trainingSessions.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medcontext-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Backup exporté');
  };

  // Import everything
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data.version || !data.fiches) throw new Error('Format invalide');

      // Import fiches
      if (Array.isArray(data.fiches)) {
        const now = new Date();
        for (const f of data.fiches) {
          if (!f.titre || !f.contenu) continue;
          await db.fiches.add({
            titre: f.titre,
            categorie: f.categorie || 'Importé',
            tags: f.tags || [],
            contenu: f.contenu,
            resumeRapide: f.resumeRapide,
            priorite: f.priorite || 3,
            hits: f.hits || 0,
            createdAt: f.createdAt ? new Date(f.createdAt) : now,
            updatedAt: now,
          });
        }
      }

      // Import sessions
      if (Array.isArray(data.sessions)) {
        for (const s of data.sessions) {
          await db.sessions.add({
            startedAt: new Date(s.startedAt),
            endedAt: s.endedAt ? new Date(s.endedAt) : undefined,
            transcription: s.transcription || '',
            fichesDisplayed: s.fichesDisplayed || [],
            duration: s.duration,
          });
        }
      }

      // Import fichesSDD (user customizations like notes, favori, statut)
      if (Array.isArray(data.fichesSDD)) {
        for (const sdd of data.fichesSDD) {
          if (!sdd.numero || !sdd.titre) continue;
          const existing = await db.fichesSDD.where('numero').equals(sdd.numero).first();
          if (existing?.id) {
            // Merge user data onto existing SDD
            await db.fichesSDD.update(existing.id, {
              notesPersonnelles: sdd.notesPersonnelles || existing.notesPersonnelles,
              favori: sdd.favori ?? existing.favori,
              statutRevision: sdd.statutRevision || existing.statutRevision,
              datesDernieresRevisions: sdd.datesDernieresRevisions || existing.datesDernieresRevisions,
            });
          }
        }
      }

      // Import trainingSessions
      if (Array.isArray(data.trainingSessions)) {
        for (const ts of data.trainingSessions) {
          await db.trainingSessions.add(ts);
        }
      }

      // Rebuild indices
      await rebuildAllIndices();

      // Refresh counts
      setFicheCount(await db.fiches.count());
      setSessionCount(await db.sessions.count());

      toast.success('Données importées avec succès');
    } catch (err) {
      toast.error('Erreur d\'import : format invalide');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  // Reset
  const handleReset = async () => {
    await db.fiches.clear();
    await db.invertedIndex.clear();
    await db.sessions.clear();
    await db.settings.clear();
    await db.fichesSDD.clear();
    await db.trainingSessions.clear();
    setFicheCount(0);
    setSessionCount(0);
    setResetOpen(false);
    applyTheme('glasses');
    setTheme('glasses');
    toast.success('Application réinitialisée');
    // Re-show disclaimer on next reload
    window.location.reload();
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Helmet><title>Paramètres — MedContext</title><meta name="robots" content="noindex" /></Helmet>
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 py-3">
        <h1 className="text-lg font-bold">Paramètres</h1>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Account */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="h-4 w-4" /> Compte
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm">
                <span className="text-muted-foreground">Connecté en tant que</span>
                <p className="font-medium truncate">{user?.email}</p>
              </div>
              <Button variant="outline" className="w-full gap-2" onClick={signOut}>
                <LogOut className="h-4 w-4" /> Se déconnecter
              </Button>
            </CardContent>
          </Card>

          {/* Sync */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <RefreshCw className="h-4 w-4" /> Synchronisation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                {syncStatus === 'syncing' && (
                  <><RefreshCw className="h-4 w-4 animate-spin text-primary" /><span>Synchronisation en cours…</span></>
                )}
                {syncStatus === 'success' && (
                  <><CheckCircle className="h-4 w-4 text-primary" /><span>Données synchronisées</span></>
                )}
                {syncStatus === 'error' && (
                  <><AlertCircle className="h-4 w-4 text-destructive" /><span>Erreur de synchronisation</span></>
                )}
                {syncStatus === 'idle' && (
                  <span className="text-muted-foreground">Synchronisation automatique à la connexion</span>
                )}
              </div>
              {syncStatus === 'syncing' && syncProgress && (
                <div className="space-y-1.5">
                  <Progress value={(syncProgress.step / syncProgress.totalSteps) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {syncProgress.label} ({syncProgress.step}/{syncProgress.totalSteps})
                  </p>
                </div>
              )}
              {lastSyncedAt && (
                <p className="text-xs text-muted-foreground">
                  Dernière sync : {lastSyncedAt.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })} à {lastSyncedAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              )}
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={triggerSync}
                disabled={syncStatus === 'syncing'}
              >
                <RefreshCw className={`h-4 w-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                Synchroniser maintenant
              </Button>
              <p className="text-xs text-muted-foreground">
                Fiches, sessions d'écoute, progression SDD et entraînements ECOS sont synchronisés avec le cloud.
              </p>
            </CardContent>
          </Card>

          {/* Theme */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Palette className="h-4 w-4" /> Thème visuel
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {THEMES.map(t => {
                const colors = THEME_PREVIEW_COLORS[t.id];
                return (
                  <button
                    key={t.id}
                    className={`relative flex-shrink-0 w-[4.25rem] rounded-lg border-2 overflow-hidden transition-all ${
                      theme === t.id ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-muted-foreground/40'
                    }`}
                    onClick={() => changeTheme(t.id)}
                  >
                    {/* Mini preview */}
                    <div
                      className="p-1.5 space-y-1"
                      style={{ backgroundColor: colors.bg }}
                    >
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                        <div className="h-1 rounded-full flex-1" style={{ backgroundColor: colors.fg, opacity: 0.6 }} />
                      </div>
                      <div
                        className="rounded p-1 space-y-0.5"
                        style={{ backgroundColor: colors.card, border: `1px solid ${colors.border}` }}
                      >
                        <div className="h-1 w-3/4 rounded-full" style={{ backgroundColor: colors.fg, opacity: 0.4 }} />
                        <div className="h-0.5 w-1/2 rounded-full" style={{ backgroundColor: colors.muted }} />
                      </div>
                      <div
                        className="h-3 rounded flex items-center justify-center"
                        style={{ backgroundColor: colors.primary }}
                      >
                        <div className="h-0.5 w-4 rounded-full" style={{ backgroundColor: colors.primaryFg }} />
                      </div>
                    </div>
                    {/* Label */}
                    <div className={`text-[10px] leading-tight font-medium py-1 text-center truncate px-0.5 ${
                      theme === t.id ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                      {t.id === 'auto' ? '🖥 Auto' : t.label}
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Language */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Languages className="h-4 w-4" /> Langue de reconnaissance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                value={lang}
                onChange={e => changeLang(e.target.value)}
              >
                <option value="fr-FR">Français</option>
                <option value="en-US">English</option>
              </select>
            </CardContent>
          </Card>

          {/* EVEN G2 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Glasses className="h-4 w-4" /> EVEN G2
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Connection status */}
              <div className="flex items-center gap-2 text-sm">
                <div className={`h-2.5 w-2.5 rounded-full ${g2.isConnected ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                <span>{g2.isConnected ? 'Connecté' : 'Déconnecté'}</span>
                {g2.connectionStatus === 'reconnecting' && (
                  <span className="text-xs text-orange-500">(reconnexion…)</span>
                )}
              </div>

              {/* Connection mode */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Mode de connexion</Label>
                <RadioGroup
                  value={g2Mode}
                  onValueChange={async (v) => {
                    const mode = v as G2ConnectionMode;
                    setG2Mode(mode);
                    await setSetting('g2_connection_mode', mode);
                  }}
                  className="space-y-1"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="web-bluetooth" id="g2-bt" />
                    <Label htmlFor="g2-bt" className="text-sm cursor-pointer">Direct (Bluetooth) — mobile</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="relay" id="g2-relay" />
                    <Label htmlFor="g2-relay" className="text-sm cursor-pointer flex items-center gap-1">
                      <Wifi className="h-3 w-3" /> Relais téléphone — desktop
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* HUD mode */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Affichage HUD</Label>
                <div className="flex gap-2">
                  <Button
                    variant={g2HudMode === 'full' ? 'default' : 'outline'}
                    size="sm"
                    onClick={async () => { setG2HudMode('full'); g2.setHudMode('full'); await setSetting('g2_hud_mode', 'full'); }}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" /> Complet
                  </Button>
                  <Button
                    variant={g2HudMode === 'urgent' ? 'default' : 'outline'}
                    size="sm"
                    onClick={async () => { setG2HudMode('urgent'); g2.setHudMode('urgent'); await setSetting('g2_hud_mode', 'urgent'); }}
                  >
                    <AlertCircle className="h-3.5 w-3.5 mr-1" /> Urgence
                  </Button>
                </div>
              </div>

              {/* Specialty */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Spécialité préférée</Label>
                <Select
                  value={g2Specialty}
                  onValueChange={async (v) => { setG2Specialty(v); await setSetting('g2_specialty', v); }}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue placeholder="Généraliste" />
                  </SelectTrigger>
                  <SelectContent>
                    {['Généraliste', 'Angiologie', 'Cardiologie', 'Dermatologie', 'Endocrinologie',
                      'Gastro-entérologie', 'Gériatrie', 'Gynécologie', 'Hématologie', 'Infectiologie',
                      'Médecine interne', 'Néphrologie', 'Neurologie', 'Oncologie', 'Ophtalmologie',
                      'ORL', 'Orthopédie', 'Pédiatrie', 'Pneumologie', 'Psychiatrie',
                      'Rhumatologie', 'Urologie', 'Urgences'].map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* HUD language */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Langue du HUD</Label>
                <Select
                  value={g2HudLang}
                  onValueChange={async (v) => { setG2HudLang(v as 'fr' | 'en' | 'de'); await setSetting('g2_hud_lang', v); }}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="de">Deutsch</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    g2.sendTestScreen();
                    toast.success('Écran de test envoyé');
                  }}
                  disabled={!g2.isConnected}
                >
                  Tester l'affichage
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    g2.disconnect();
                    toast.info('G2 déconnecté');
                  }}
                  disabled={!g2.isConnected}
                >
                  Déconnecter
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Database info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="h-4 w-4" /> Base de données
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fiches médicales</span>
                <span className="font-medium">{ficheCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sessions d'écoute</span>
                <span className="font-medium">{sessionCount}</span>
              </div>
            </CardContent>
          </Card>

          {/* Notifications — admin only */}
          {isAdmin && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" /> Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Label htmlFor="retention-alerts" className="text-sm cursor-pointer">
                    Alertes de rétention faible
                  </Label>
                  <Switch
                    id="retention-alerts"
                    checked={retentionAlertsEnabled}
                    onCheckedChange={async (checked) => {
                      setRetentionAlertsEnabled(checked);
                      await setSetting('retention_alerts_disabled', checked ? 'false' : 'true');
                      toast.success(checked ? 'Alertes activées' : 'Alertes désactivées');
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Affiche une notification lorsque le taux de rétention moyen est faible.
                </p>

                {retentionData ? (
                  <div className="mt-3 p-3 rounded-md border border-border bg-muted/30 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Rétention moyenne</span>
                      <span className={`font-semibold ${retentionData.avgRetention < retentionData.threshold ? 'text-destructive' : 'text-primary'}`}>
                        {retentionData.avgRetention}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Seuil d'alerte</span>
                      <span className="font-medium">{retentionData.threshold}%</span>
                    </div>
                    <Progress
                      value={Math.min(retentionData.avgRetention, 100)}
                      className={`h-2 ${retentionData.avgRetention < retentionData.threshold ? '[&>div]:bg-destructive' : ''}`}
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Mis à jour le {new Date(retentionData.timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} à {new Date(retentionData.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full gap-2 mt-2"
                      onClick={() => navigate('/admin')}
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Voir le dashboard admin
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground mt-3 italic">
                    Aucune donnée de rétention disponible. Visitez le dashboard admin pour générer les statistiques.
                  </p>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full gap-2 mt-3 text-muted-foreground"
                  onClick={() => navigate('/admin')}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Dashboard admin
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Batch AI Enrichment - admin only */}
          {isAdmin && <BatchEnrichment />}

          {/* Debug mode - admin only */}
          {isAdmin && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Bug className="h-4 w-4" /> Mode debug
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="debug-mode" className="text-sm cursor-pointer">
                    Afficher le journal d'erreurs
                  </Label>
                  <Switch
                    id="debug-mode"
                    checked={debugMode}
                    onCheckedChange={async (checked) => {
                      setDebugMode(checked);
                      await setSetting('debug_mode', checked ? 'true' : 'false');
                    }}
                  />
                </div>
                {debugMode && (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {getErrorBuffer().length} erreur(s) enregistrée(s) en mémoire
                    </p>
                    {getErrorBuffer().length > 0 && (
                      <div className="max-h-48 overflow-y-auto rounded-md border border-border bg-muted/30 p-2 space-y-1.5">
                        {[...getErrorBuffer()].reverse().map((err, i) => (
                          <div key={i} className="text-xs border-b border-border/50 pb-1.5 last:border-0">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-mono font-bold ${
                                err.severity === 'fatal' || err.severity === 'error' ? 'text-destructive' :
                                err.severity === 'warning' ? 'text-yellow-500' : 'text-muted-foreground'
                              }`}>
                                [{err.severity.toUpperCase()}]
                              </span>
                              <span className="text-muted-foreground">
                                {new Date(err.timestamp).toLocaleTimeString('fr-FR')}
                              </span>
                            </div>
                            <p className="mt-0.5 break-all">{err.message}</p>
                            {err.url && <p className="text-muted-foreground">{err.url}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Export/Import */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Download className="h-4 w-4" /> Sauvegarde
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full gap-2" onClick={exportAll}>
                <Download className="h-4 w-4" /> Exporter tout (JSON)
              </Button>
              <Button variant="outline" className="w-full gap-2" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> Importer un backup
              </Button>
              <input ref={fileRef} type="file" className="hidden" accept=".json" onChange={handleImport} />
            </CardContent>
          </Card>

          {/* Reset */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                <RotateCcw className="h-4 w-4" /> Réinitialiser
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" className="w-full" onClick={() => setResetOpen(true)}>
                Tout effacer et réinitialiser
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Supprime toutes les données locales (fiches, sessions, paramètres). Vos données synchronisées dans le cloud ne seront pas affectées.
              </p>
            </CardContent>
          </Card>

          {/* Revoir le tutoriel */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> Tutoriel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={async () => {
                  await setSetting('onboarding_completed', 'false');
                  toast.success('Le tutoriel s\'affichera sur la page d\'écoute');
                }}
              >
                <BookOpen className="h-4 w-4" /> Revoir le tutoriel
              </Button>
            </CardContent>
          </Card>

          {/* About */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4" /> À propos
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-1">
              <p><strong className="text-foreground">MedContext</strong> v1.0</p>
              <p>Assistant médical contextuel et plateforme d'entraînement ECOS.</p>
              <p className="text-xs mt-2">
                Outil d'aide-mémoire — ne remplace pas le jugement clinique.
              </p>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>

      {/* Reset confirmation */}
      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Réinitialiser l'application ?</AlertDialogTitle>
            <AlertDialogDescription>
              Toutes vos fiches, sessions d'écoute et paramètres seront supprimés définitivement. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Tout supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
