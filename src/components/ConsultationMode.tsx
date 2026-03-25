/**
 * Consultation Mode — full medical consultation workflow.
 *
 * Combines: continuous speech recognition, contextual matching (enlarged buffer),
 * G2 HUD display, consultation timeline tracking, and post-consultation export.
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Play, Square, Pin, PinOff, AlertTriangle, FileText, Clock, Download,
} from 'lucide-react';
import { matchText, type MatchResult } from '@/lib/matching';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useEvenG2, type HUDMode } from '@/hooks/use-even-g2';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// ─── Types ─────────────────

export interface ConsultationEvent {
  timestamp: Date;
  type: 'fiche-displayed' | 'fiche-pinned' | 'mode-switch' | 'speech-segment';
  data: {
    ficheId?: number;
    ficheTitre?: string;
    speechText?: string;
    mode?: string;
  };
}

export interface ConsultationSession {
  id: string;
  startedAt: Date;
  endedAt?: Date;
  patientContext?: string;
  specialtyMode?: string;
  events: ConsultationEvent[];
}

// ─── Specialty list ─────────────────

const SPECIALTIES = [
  'Généraliste', 'Angiologie', 'Cardiologie', 'Dermatologie', 'Endocrinologie',
  'Gastro-entérologie', 'Gériatrie', 'Gynécologie', 'Hématologie', 'Infectiologie',
  'Médecine interne', 'Néphrologie', 'Neurologie', 'Oncologie', 'Ophtalmologie',
  'ORL', 'Orthopédie', 'Pédiatrie', 'Pneumologie', 'Psychiatrie',
  'Rhumatologie', 'Urologie', 'Urgences',
];

// ─── Component ─────────────────

interface ConsultationModeProps {
  language?: 'fr' | 'en' | 'de';
}

export function ConsultationMode({ language = 'fr' }: ConsultationModeProps) {
  // Session state
  const [session, setSession] = useState<ConsultationSession | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [patientContext, setPatientContext] = useState('');
  const [specialty, setSpecialty] = useState('');

  // Matching
  const [currentMatch, setCurrentMatch] = useState<MatchResult | null>(null);
  const [pinned, setPinned] = useState(false);
  const sentencesRef = useRef<string[]>([]);
  const matchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMatchRef = useRef<number>(0);

  // G2
  const g2 = useEvenG2({
    autoSendOnMatch: true,
    antiFlickerMs: 3000,
    language,
  });

  // Speech
  const langCode = language === 'fr' ? 'fr-FR' : language === 'de' ? 'de-DE' : 'en-US';
  const speech = useSpeechRecognition({
    language: langCode,
    continuous: true,
    interimResults: true,
  });

  // ─── Matching logic (5-sentence buffer) ─────────────────

  const runMatch = useCallback(async () => {
    if (pinned || sentencesRef.current.length === 0) return;

    const now = Date.now();
    if (now - lastMatchRef.current < 2000) return; // throttle
    lastMatchRef.current = now;

    // Use last 5 sentences for broader context
    const buffer = sentencesRef.current.slice(-5).join(' ');
    const specialtyBoost = specialty && specialty !== 'Généraliste' ? [specialty] : undefined;

    try {
      const results = await matchText(buffer, 'both', specialtyBoost);
      if (results.length > 0 && results[0].confidence > 30) {
        const best = results[0];
        // Avoid re-displaying the same fiche
        if (!currentMatch || currentMatch.fiche.id !== best.fiche.id) {
          setCurrentMatch(best);
          g2.sendMatchToG2(best);
          addEvent({
            type: 'fiche-displayed',
            data: { ficheId: best.fiche.id, ficheTitre: best.fiche.titre },
          });
        }
      }
    } catch {
      // Matching error — silently continue
    }
  }, [pinned, specialty, currentMatch, g2]);

  // Process speech results
  useEffect(() => {
    if (!isRunning || !speech.transcript) return;

    const text = speech.transcript.trim();
    if (text.length < 5) return;

    // Add as sentence when it seems complete
    if (speech.isFinal) {
      sentencesRef.current.push(text);
      addEvent({ type: 'speech-segment', data: { speechText: text } });

      // Keep buffer manageable
      if (sentencesRef.current.length > 20) {
        sentencesRef.current = sentencesRef.current.slice(-15);
      }

      // Trigger matching
      if (matchTimerRef.current) clearTimeout(matchTimerRef.current);
      matchTimerRef.current = setTimeout(runMatch, 500);
    }
  }, [speech.transcript, speech.isFinal, isRunning, runMatch]);

  // ─── Session controls ─────────────────

  const addEvent = useCallback((event: Omit<ConsultationEvent, 'timestamp'>) => {
    setSession(prev => {
      if (!prev) return prev;
      return { ...prev, events: [...prev.events, { ...event, timestamp: new Date() }] };
    });
  }, []);

  const startConsultation = () => {
    const newSession: ConsultationSession = {
      id: crypto.randomUUID(),
      startedAt: new Date(),
      patientContext: patientContext || undefined,
      specialtyMode: specialty || undefined,
      events: [],
    };
    setSession(newSession);
    setIsRunning(true);
    setCurrentMatch(null);
    setPinned(false);
    sentencesRef.current = [];
    speech.start();
    toast.success('Consultation démarrée');
  };

  const stopConsultation = () => {
    setIsRunning(false);
    speech.stop();
    setSession(prev => prev ? { ...prev, endedAt: new Date() } : prev);
    toast.info('Consultation terminée');
  };

  const togglePin = () => {
    const newPinned = !pinned;
    setPinned(newPinned);
    if (newPinned && currentMatch) {
      addEvent({
        type: 'fiche-pinned',
        data: { ficheId: currentMatch.fiche.id, ficheTitre: currentMatch.fiche.titre },
      });
    }
  };

  const toggleUrgency = () => {
    const newMode: HUDMode = g2.hudMode === 'urgent' ? 'full' : 'urgent';
    g2.setHudMode(newMode);
    addEvent({ type: 'mode-switch', data: { mode: newMode } });
  };

  // ─── Export ─────────────────

  const exportSession = () => {
    if (!session) return;

    const lines: string[] = [];
    lines.push(`# Consultation — ${session.startedAt.toLocaleDateString('fr-FR')}`);
    lines.push(`Début : ${session.startedAt.toLocaleTimeString('fr-FR')}`);
    if (session.endedAt) {
      lines.push(`Fin : ${session.endedAt.toLocaleTimeString('fr-FR')}`);
      const durationMin = Math.round((session.endedAt.getTime() - session.startedAt.getTime()) / 60000);
      lines.push(`Durée : ${durationMin} min`);
    }
    if (session.patientContext) lines.push(`Contexte : ${session.patientContext}`);
    if (session.specialtyMode) lines.push(`Spécialité : ${session.specialtyMode}`);
    lines.push('');

    lines.push('## Timeline');
    for (const event of session.events) {
      const time = event.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      switch (event.type) {
        case 'fiche-displayed':
          lines.push(`[${time}] Fiche affichée : ${event.data.ficheTitre}`);
          break;
        case 'fiche-pinned':
          lines.push(`[${time}] Fiche épinglée : ${event.data.ficheTitre}`);
          break;
        case 'mode-switch':
          lines.push(`[${time}] Mode → ${event.data.mode}`);
          break;
        case 'speech-segment':
          lines.push(`[${time}] « ${event.data.speechText} »`);
          break;
      }
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `consultation-${session.startedAt.toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export téléchargé');
  };

  // ─── Render ─────────────────

  const ficheEvents = session?.events.filter(e => e.type === 'fiche-displayed') ?? [];
  const uniqueFiches = [...new Map(ficheEvents.map(e => [e.data.ficheId, e])).values()];

  return (
    <div className="space-y-4">
      {/* Setup (before start) */}
      {!isRunning && !session?.endedAt && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nouvelle consultation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="patient-ctx" className="text-sm">Contexte patient (optionnel)</Label>
              <Input
                id="patient-ctx"
                placeholder="ex: homme 65 ans, douleur thoracique"
                value={patientContext}
                onChange={(e) => setPatientContext(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Spécialité (optionnel)</Label>
              <Select value={specialty} onValueChange={setSpecialty}>
                <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                <SelectContent>
                  {SPECIALTIES.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={startConsultation} className="w-full">
              <Play className="h-4 w-4 mr-2" />
              Démarrer la consultation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Active consultation */}
      {isRunning && (
        <>
          {/* Controls bar */}
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="destructive" size="sm" onClick={stopConsultation}>
              <Square className="h-4 w-4 mr-1" />
              Arrêter
            </Button>
            <Button variant="outline" size="sm" onClick={togglePin}>
              {pinned ? <PinOff className="h-4 w-4 mr-1" /> : <Pin className="h-4 w-4 mr-1" />}
              {pinned ? 'Libérer' : 'Épingler'}
            </Button>
            <Button variant="outline" size="sm" onClick={toggleUrgency}>
              <AlertTriangle className="h-4 w-4 mr-1" />
              {g2.hudMode === 'urgent' ? 'Mode complet' : 'Mode urgence'}
            </Button>
            {g2.isConnected && (
              <Badge variant="outline" className="text-green-600 border-green-300">
                G2 connecté
              </Badge>
            )}
            <div className="ml-auto text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {session && Math.round((Date.now() - session.startedAt.getTime()) / 60000)} min
            </div>
          </div>

          {/* Current match */}
          {currentMatch && (
            <Card className={cn('border-l-4', pinned ? 'border-l-yellow-500' : 'border-l-primary')}>
              <CardContent className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm">{currentMatch.fiche.titre}</p>
                    {currentMatch.fiche.resumeRapide && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {currentMatch.fiche.resumeRapide}
                      </p>
                    )}
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {currentMatch.confidence}%
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Live transcription preview */}
          {speech.transcript && (
            <p className="text-xs text-muted-foreground italic px-1 truncate">
              « {speech.transcript} »
            </p>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-xs text-muted-foreground">Timeline</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-40">
                <div className="px-3 pb-3 space-y-1">
                  {(session?.events ?? []).slice(-20).reverse().map((event, i) => (
                    <TimelineEntry key={i} event={event} />
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </>
      )}

      {/* Post-consultation summary */}
      {session?.endedAt && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Résumé de consultation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">
              <p>Durée : {Math.round((session.endedAt.getTime() - session.startedAt.getTime()) / 60000)} min</p>
              <p>Fiches consultées : {uniqueFiches.length}</p>
              <p>Segments vocaux : {session.events.filter(e => e.type === 'speech-segment').length}</p>
            </div>

            {uniqueFiches.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-1">Fiches affichées :</p>
                <div className="flex flex-wrap gap-1">
                  {uniqueFiches.map((e, i) => (
                    <Badge key={i} variant="outline" className="text-xs">{e.data.ficheTitre}</Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportSession}>
                <Download className="h-4 w-4 mr-1" />
                Exporter (.md)
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setSession(null); setCurrentMatch(null); }}>
                Nouvelle consultation
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Timeline entry ─────────────────

function TimelineEntry({ event }: { event: ConsultationEvent }) {
  const time = event.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  switch (event.type) {
    case 'fiche-displayed':
      return (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground w-16 shrink-0">{time}</span>
          <FileText className="h-3 w-3 text-primary shrink-0" />
          <span className="truncate">{event.data.ficheTitre}</span>
        </div>
      );
    case 'fiche-pinned':
      return (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground w-16 shrink-0">{time}</span>
          <Pin className="h-3 w-3 text-yellow-500 shrink-0" />
          <span className="truncate">Épinglé : {event.data.ficheTitre}</span>
        </div>
      );
    case 'mode-switch':
      return (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground w-16 shrink-0">{time}</span>
          <AlertTriangle className="h-3 w-3 text-orange-500 shrink-0" />
          <span>Mode → {event.data.mode}</span>
        </div>
      );
    case 'speech-segment':
      return (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground w-16 shrink-0">{time}</span>
          <span className="text-muted-foreground truncate italic">« {event.data.speechText} »</span>
        </div>
      );
    default:
      return null;
  }
}
