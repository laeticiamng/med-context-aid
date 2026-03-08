import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FicheSDD, ScenarioECOS, CritereGrille, FAMILLES_SDD, DOMAINES_ECOS, TYPES_STATION, getFamilleColor } from '@/lib/ecos-types';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Play, Pause, RotateCcw, ChevronLeft, ChevronRight,
  Timer, Shuffle, Target, ListOrdered, Check, X, Minus,
  BookOpen, Zap, Mic,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { CommunicationScoring } from './CommunicationScoring';

type TrainingMode = 'select' | 'cible' | 'aleatoire' | 'circuit';
type StationPhase = 'devant_porte' | 'en_station' | 'correction';

interface ActiveStation {
  scenario: ScenarioECOS;
  sdd: FicheSDD;
  phase: StationPhase;
  notes: string;
  criteresEvalues: { fait: 'oui' | 'non' | 'partiel'; niveau?: number }[];
  startTime?: number;
  timeElapsed: number;
}

interface CircuitState {
  stations: ActiveStation[];
  currentIndex: number;
  transitionCountdown: number | null;
}

export function EcosTraining({ fichesSDD }: { fichesSDD: FicheSDD[] }) {
  const [mode, setMode] = useState<TrainingMode>('select');
  const [activeStation, setActiveStation] = useState<ActiveStation | null>(null);
  const [circuit, setCircuit] = useState<CircuitState | null>(null);
  const [porteCountdown, setPorteCountdown] = useState(60);
  const [stationTime, setStationTime] = useState(0);
  const [timerPaused, setTimerPaused] = useState(false);
  const [realisticMode, setRealisticMode] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const alertedRef = useRef<{ twoMin: boolean; oneMin: boolean; end: boolean }>({ twoMin: false, oneMin: false, end: false });
  const [showConsigne, setShowConsigne] = useState(false);
  const [completedStations, setCompletedStations] = useState<{ sddTitre: string; score: number; max: number }[]>([]);

  // Get all scenarios
  const allScenarios = useMemo(() => {
    const result: { scenario: ScenarioECOS; sdd: FicheSDD }[] = [];
    fichesSDD.forEach(sdd => {
      sdd.scenariosExemples.forEach(sc => {
        result.push({ scenario: sc, sdd });
      });
    });
    return result;
  }, [fichesSDD]);

  // Cleanup timer + audio
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  // Audio beep helper
  const playBeep = useCallback((frequency: number, duration: number, count: number = 1) => {
    if (!realisticMode) return;
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      for (let i = 0; i < count; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = frequency;
        osc.type = 'sine';
        gain.gain.value = 0.3;
        const startTime = ctx.currentTime + i * (duration / 1000 + 0.15);
        osc.start(startTime);
        osc.stop(startTime + duration / 1000);
      }
    } catch { /* AudioContext not available */ }
  }, [realisticMode]);

  // Vibrate helper
  const vibrate = useCallback((pattern: number | number[]) => {
    if (!realisticMode) return;
    try { navigator.vibrate?.(pattern); } catch { /* not supported */ }
  }, [realisticMode]);

  // ─── Timer logic ───
  const startPorteTimer = useCallback(() => {
    setPorteCountdown(60); // Official: vignettes are calibrated for ~1 minute reading
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setPorteCountdown(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const startStationTimer = useCallback((durationMin: number) => {
    setStationTime(durationMin * 60);
    setTimerPaused(false);
    alertedRef.current = { twoMin: false, oneMin: false, end: false };
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setStationTime(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // ─── Actions ───
  const startScenario = useCallback((scenario: ScenarioECOS, sdd: FicheSDD) => {
    const station: ActiveStation = {
      scenario,
      sdd,
      phase: 'devant_porte',
      notes: '',
      criteresEvalues: scenario.grilleEvaluation.map(() => ({ fait: 'non' as const })),
      timeElapsed: 0,
    };
    setActiveStation(station);
    startPorteTimer();
  }, [startPorteTimer]);

  const enterStation = useCallback(() => {
    if (!activeStation) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveStation(prev => prev ? { ...prev, phase: 'en_station', startTime: Date.now() } : null);
    startStationTimer(activeStation.scenario.dureeMinutes);
  }, [activeStation, startStationTimer]);

  const finishStation = useCallback(() => {
    if (!activeStation) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const elapsed = activeStation.startTime ? Math.round((Date.now() - activeStation.startTime) / 1000) : 0;
    setActiveStation(prev => prev ? { ...prev, phase: 'correction', timeElapsed: elapsed } : null);
  }, [activeStation]);

  const computeScore = useCallback(() => {
    if (!activeStation) return { score: 0, max: 0, scoreClinique: 0, maxClinique: 0, scoreComm: 0, maxComm: 0 };
    let scoreClinique = 0, maxClinique = 0, scoreComm = 0, maxComm = 0;
    activeStation.scenario.grilleEvaluation.forEach((critere, i) => {
      const eval_ = activeStation.criteresEvalues[i];
      if (critere.section === 'communication') {
        maxComm += critere.points;
        // Communication: 3 niveaux → 0, 0.5, 1 × points
        const niveau = eval_.niveau ?? (eval_.fait === 'oui' ? 2 : eval_.fait === 'partiel' ? 1 : 0);
        scoreComm += critere.points * (niveau / 2);
      } else {
        maxClinique += critere.points;
        // Aptitudes cliniques: binaire (observé=1, non observé=0)
        if (eval_.fait === 'oui') scoreClinique += critere.points;
      }
    });
    return {
      score: Math.round(scoreClinique + scoreComm),
      max: maxClinique + maxComm,
      scoreClinique: Math.round(scoreClinique),
      maxClinique,
      scoreComm: Math.round(scoreComm * 10) / 10,
      maxComm,
    };
  }, [activeStation]);

  const saveAndExit = useCallback(async () => {
    if (activeStation) {
      const { score, max } = computeScore();
      setCompletedStations(prev => [...prev, { sddTitre: activeStation.sdd.titre, score, max }]);

      // Persist to DB
      try {
        await db.trainingSessions.add({
          date: new Date().toISOString(),
          mode: circuit ? 'circuit' : mode,
          stations: [{
            sddNumero: activeStation.sdd.numero,
            sddTitre: activeStation.sdd.titre,
            score,
            max,
            duree: activeStation.timeElapsed,
            typeStation: activeStation.scenario.typeStation,
          }],
          score_total: score,
          score_max: max,
          duree_total: activeStation.timeElapsed,
        } as any);
      } catch { /* ignore persistence errors */ }
    }
    setActiveStation(null);
    if (timerRef.current) clearInterval(timerRef.current);

    // If in circuit mode, move to next
    if (circuit && circuit.currentIndex < circuit.stations.length - 1) {
      const nextIndex = circuit.currentIndex + 1;
      setCircuit(prev => prev ? { ...prev, currentIndex: nextIndex, transitionCountdown: 120 } : null);
      // Start transition countdown
      if (timerRef.current) clearInterval(timerRef.current);
      let countdown = 120;
      timerRef.current = setInterval(() => {
        countdown--;
        setCircuit(prev => prev ? { ...prev, transitionCountdown: countdown } : null);
        if (countdown <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          const nextStation = circuit!.stations[nextIndex];
          startScenario(nextStation.scenario, nextStation.sdd);
        }
      }, 1000);
    } else if (circuit) {
      // Circuit finished
      setMode('select');
      setCircuit(null);
      toast.success('Circuit terminé !');
    } else {
      setMode('select');
    }
  }, [activeStation, circuit, computeScore, startScenario, mode]);

  const startRandomStation = useCallback(() => {
    if (allScenarios.length === 0) { toast.error('Aucun scénario disponible'); return; }
    const idx = Math.floor(Math.random() * allScenarios.length);
    const { scenario, sdd } = allScenarios[idx];
    startScenario(scenario, sdd);
    setMode('aleatoire');
  }, [allScenarios, startScenario]);

  const startCircuit = useCallback((count: number) => {
    if (allScenarios.length === 0) { toast.error('Aucun scénario disponible'); return; }
    const shuffled = [...allScenarios].sort(() => Math.random() - 0.5).slice(0, count);
    const stations = shuffled.map(({ scenario, sdd }) => ({
      scenario, sdd, phase: 'devant_porte' as const, notes: '', criteresEvalues: scenario.grilleEvaluation.map(() => ({ fait: 'non' as const })), timeElapsed: 0,
    }));
    setCircuit({ stations, currentIndex: 0, transitionCountdown: null });
    setCompletedStations([]);
    startScenario(stations[0].scenario, stations[0].sdd);
    setMode('circuit');
  }, [allScenarios, startScenario]);

  const toggleCritere = (index: number) => {
    if (!activeStation) return;
    const critere = activeStation.scenario.grilleEvaluation[index];
    const updated = [...activeStation.criteresEvalues];
    
    if (critere.section === 'communication') {
      // Communication: cycle through 3 levels (0=insuffisant, 1=satisfaisant, 2=remarquable)
      const currentNiveau = updated[index].niveau ?? 0;
      const nextNiveau = (currentNiveau + 1) % 3;
      updated[index] = { fait: nextNiveau === 2 ? 'oui' : nextNiveau === 1 ? 'partiel' : 'non', niveau: nextNiveau };
    } else {
      // Aptitudes cliniques: binary (observé / non observé)
      const current = updated[index].fait;
      updated[index] = { fait: current === 'non' ? 'oui' : 'non' };
    }
    
    setActiveStation(prev => prev ? { ...prev, criteresEvalues: updated } : null);
  };
  
  const getNiveauLabel = (niveau: number) => {
    switch(niveau) {
      case 0: return 'Insuffisant';
      case 1: return 'Satisfaisant';
      case 2: return 'Remarquable';
      default: return '';
    }
  };

  // Timer alert effects
  useEffect(() => {
    if (!activeStation || activeStation.phase !== 'en_station') return;
    if (stationTime === 120 && !alertedRef.current.twoMin) {
      alertedRef.current.twoMin = true;
      playBeep(880, 200, 2);
    }
    if (stationTime === 60 && !alertedRef.current.oneMin) {
      alertedRef.current.oneMin = true;
      vibrate([200, 100, 200, 100, 200]);
      playBeep(1000, 150, 3);
    }
    if (stationTime === 0 && !alertedRef.current.end) {
      alertedRef.current.end = true;
      playBeep(440, 500, 2);
      vibrate([500, 200, 500]);
    }
  }, [stationTime, activeStation, playBeep, vibrate]);

  // ─── Timer formatting ───
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const timerColor = stationTime > 180 ? 'text-green-500' : stationTime > 60 ? 'text-orange-500' : 'text-destructive';

  // ═══════════════════════════════════════════
  // RENDER: Transition screen (circuit mode)
  // ═══════════════════════════════════════════
  if (circuit?.transitionCountdown !== null && circuit?.transitionCountdown > 0 && !activeStation) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center p-6 space-y-4">
        <Timer className="h-12 w-12 text-muted-foreground" />
        <p className="text-lg font-bold">Pause entre les stations</p>
        <p className="text-4xl font-mono">{formatTime(circuit.transitionCountdown)}</p>
        <p className="text-sm text-muted-foreground">
          Station {circuit.currentIndex + 1} / {circuit.stations.length} à venir
        </p>
        <Button onClick={() => {
          if (timerRef.current) clearInterval(timerRef.current);
          setCircuit(prev => prev ? { ...prev, transitionCountdown: null } : null);
          const nextStation = circuit.stations[circuit.currentIndex];
          startScenario(nextStation.scenario, nextStation.sdd);
        }}>
          Commencer maintenant
        </Button>
      </div>
    );
  }

  // ═══════════════════════════════════════════
  // RENDER: Active station
  // ═══════════════════════════════════════════
  if (activeStation) {
    const { scenario, sdd, phase } = activeStation;

    // ─── Devant la porte ───
    if (phase === 'devant_porte') {
      return (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="shrink-0 px-4 py-3 border-b border-border flex items-center gap-2">
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setActiveStation(null); setMode('select'); if (timerRef.current) clearInterval(timerRef.current); }}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-bold flex-1">🚪 Devant la porte</span>
            <span className="text-lg font-mono">{porteCountdown}s</span>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              <Card>
                <CardContent className="pt-3">
                  <p className="text-sm leading-relaxed">{scenario.consigneEtudiant}</p>
                </CardContent>
              </Card>
              {/* Anonymity & rules reminder */}
              <div className="rounded-md bg-secondary/50 p-3 border border-border space-y-1">
                <p className="text-xs font-bold">📋 Rappels officiels</p>
                <p className="text-[11px] text-muted-foreground">• Identité anonyme : présentez-vous comme <strong>"[Jour] [MOIS]"</strong> (ex: "Mercredi MAI")</p>
                <p className="text-[11px] text-muted-foreground">• Station {scenario.typeStation === 'avec_PS' ? 'AVEC Patient Standardisé (PS) — langage vulgarisé' : scenario.typeStation === 'avec_PSS' ? 'AVEC Professionnel de Santé Standardisé (PSS) — termes médicaux' : 'SANS PS ni PSS — raisonnement à voix haute, termes médicaux'}</p>
                <p className="text-[11px] text-muted-foreground">• Aucune interaction avec les examinateurs</p>
                <p className="text-[11px] text-muted-foreground">• Pas de notes avant d'entrer en station</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">{scenario.specialite}</Badge>
                <Badge variant="outline">{scenario.domainePrincipal}</Badge>
                <Badge variant="outline">⏱ {scenario.dureeMinutes} min</Badge>
                <Badge variant="outline">{'⭐'.repeat(scenario.difficulte)}</Badge>
              </div>
              <Button className="w-full" size="lg" onClick={enterStation}>
                🚪 Entrer en station
              </Button>
            </div>
          </ScrollArea>
        </div>
      );
    }

    // ─── En station ───
    if (phase === 'en_station') {
      return (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="shrink-0 px-4 py-2 border-b border-border flex items-center gap-2">
            <span className="text-sm font-bold flex-1 truncate">
              SDD {sdd.numero} — {sdd.titre}
            </span>
            <span className={cn("text-xl font-mono font-bold", timerColor)} aria-live="polite">
              {formatTime(stationTime)}
            </span>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* Toggle consigne */}
              <Button variant="outline" size="sm" className="w-full" onClick={() => setShowConsigne(!showConsigne)}>
                {showConsigne ? 'Masquer la consigne' : 'Afficher la consigne'}
              </Button>
              {showConsigne && (
                <Card>
                  <CardContent className="pt-3">
                    <p className="text-sm">{scenario.consigneEtudiant}</p>
                  </CardContent>
                </Card>
              )}

              {/* Notes */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">📝 Notes</p>
                <Textarea
                  value={activeStation.notes}
                  onChange={e => setActiveStation(prev => prev ? { ...prev, notes: e.target.value } : null)}
                  placeholder="Prenez des notes pendant la station..."
                  className="text-sm min-h-[120px]"
                />
              </div>

              {stationTime === 0 && (
                <div className="rounded-md bg-destructive/10 p-3 text-center">
                  <p className="text-sm font-bold text-destructive">⏰ Temps écoulé !</p>
                </div>
              )}

              <Button className="w-full" onClick={finishStation}>
                ✅ Terminer la station
              </Button>
            </div>
          </ScrollArea>
        </div>
      );
    }

    // ─── Correction ───
    if (phase === 'correction') {
      const { score, max, scoreClinique, maxClinique, scoreComm, maxComm } = computeScore();
      const pct = max > 0 ? Math.round((score / max) * 100) : 0;

      return (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="shrink-0 px-4 py-3 border-b border-border">
            <p className="text-sm font-bold">📊 Correction — SDD {sdd.numero}</p>
            <p className="text-xs text-muted-foreground">{sdd.titre}</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* Score */}
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center space-y-2">
                    <p className="text-4xl font-bold">{score}/{max}</p>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", pct >= 50 ? 'bg-primary' : 'bg-destructive')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">{pct}% — {pct >= 50 ? '✅ Validé' : '❌ Non validé'}</p>
                    <div className="flex gap-4 justify-center text-xs text-muted-foreground pt-1">
                      <span>🩺 Clinique : {scoreClinique}/{maxClinique}</span>
                      <span>💬 Communication : {scoreComm}/{maxComm}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Durée : {formatTime(activeStation.timeElapsed)}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Grille d'auto-évaluation */}
              <div>
                <p className="text-xs font-bold mb-2">📋 Grille d'évaluation (cliquez pour auto-évaluer)</p>
                <div className="space-y-1.5">
                  {scenario.grilleEvaluation.map((critere, i) => {
                    const eval_ = activeStation.criteresEvalues[i];
                    return (
                      <div
                        key={i}
                        role="button"
                        tabIndex={0}
                        aria-label={`${critere.description} — ${eval_.fait === 'oui' ? 'Observé' : eval_.fait === 'partiel' ? 'Partiel' : 'Non observé'}`}
                        className={cn(
                          "flex items-center gap-2 px-2 py-1.5 rounded border cursor-pointer transition-colors",
                          eval_.fait === 'oui' ? 'border-primary/50 bg-primary/10' :
                          eval_.fait === 'partiel' ? 'border-accent/50 bg-accent/10' :
                          'border-border'
                        )}
                        onClick={() => toggleCritere(i)}
                        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCritere(i); } }}
                      >
                        <div className="shrink-0">
                          {eval_.fait === 'oui' ? <Check className="h-4 w-4 text-primary" /> :
                           eval_.fait === 'partiel' ? <Minus className="h-4 w-4 text-muted-foreground" /> :
                           <X className="h-4 w-4 text-muted-foreground" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs leading-tight">{critere.description}</p>
                          <div className="flex gap-1 items-center">
                            {critere.section === 'communication' && <span className="text-[10px] text-muted-foreground">💬 {getNiveauLabel(eval_.niveau ?? 0)}</span>}
                            {critere.obligatoire && <span className="text-[10px] text-destructive">Obligatoire</span>}
                          </div>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground shrink-0">{critere.points}pts</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Correction détaillée */}
              {scenario.correctionDetaillee && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">📖 Correction détaillée</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{scenario.correctionDetaillee}</p>
                  </CardContent>
                </Card>
              )}

              {/* Réflexes + Pièges */}
              {sdd.reflexesECOS.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">⚡ Réflexes ECOS</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {sdd.reflexesECOS.map((r, i) => <p key={i} className="text-xs">✓ {r}</p>)}
                  </CardContent>
                </Card>
              )}

              {sdd.piegesFrequents.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">⚠️ Pièges fréquents</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {sdd.piegesFrequents.map((p, i) => <p key={i} className="text-xs">✗ {p}</p>)}
                  </CardContent>
                </Card>
              )}

              {sdd.phrasesCles.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">💎 Phrases clés</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {sdd.phrasesCles.map((p, i) => <p key={i} className="text-xs italic">• {p}</p>)}
                  </CardContent>
                </Card>
              )}

              {/* Communication Scoring IA */}
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="pt-4">
                  <CommunicationScoring
                    sddNumero={sdd.numero}
                    sddTitre={sdd.titre}
                    typeStation={scenario.typeStation}
                    dureeMinutes={scenario.dureeMinutes}
                    onClose={() => {}}
                  />
                </CardContent>
              </Card>

              <Button className="w-full" onClick={saveAndExit}>
                {circuit ? '➡️ Station suivante' : '✅ Sauvegarder et quitter'}
              </Button>
            </div>
          </ScrollArea>
        </div>
      );
    }
  }

  // ═══════════════════════════════════════════
  // RENDER: Mode selection
  // ═══════════════════════════════════════════
  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4">
        {/* Stats */}
        <div className="text-center text-sm text-muted-foreground">
          {allScenarios.length} scénario(s) disponible(s) dans {fichesSDD.filter(f => f.scenariosExemples.length > 0).length} SDD
        </div>

        {allScenarios.length === 0 ? (
          <Card>
            <CardContent className="pt-4 text-center space-y-2">
              <BookOpen className="h-8 w-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Aucun scénario d'entraînement disponible.</p>
              <p className="text-xs text-muted-foreground">Les scénarios sont liés aux fiches SDD qui en contiennent.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Mode aléatoire */}
            <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={startRandomStation}>
              <CardContent className="pt-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Shuffle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Mode aléatoire</p>
                  <p className="text-xs text-muted-foreground">Une station au hasard</p>
                </div>
              </CardContent>
            </Card>

            {/* Toggle mode réaliste */}
            <Card className={cn("border", realisticMode ? "border-primary bg-primary/5" : "border-border")}>
              <CardContent className="pt-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
                  <Timer className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Mode examen réaliste</p>
                  <p className="text-xs text-muted-foreground">Son + vibration + pas de pause</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-xs font-medium", realisticMode ? "text-primary" : "text-muted-foreground")}>
                    {realisticMode ? 'Activé' : 'Désactivé'}
                  </span>
                  <button
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative",
                      realisticMode ? "bg-primary" : "bg-secondary"
                    )}
                    onClick={() => setRealisticMode(!realisticMode)}
                    aria-label={realisticMode ? 'Désactiver le mode examen réaliste' : 'Activer le mode examen réaliste'}
                  >
                    <div className={cn(
                      "w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-transform",
                      realisticMode ? "translate-x-6" : "translate-x-0.5"
                    )} />
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Mode circuit */}
            <Card>
              <CardContent className="pt-4 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <ListOrdered className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Mode circuit</p>
                    <p className="text-xs text-muted-foreground">Stations enchaînées avec pauses</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => startCircuit(3)}>3 stations</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => startCircuit(5)}>5 stations</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => startCircuit(Math.min(10, allScenarios.length))}>
                    {Math.min(10, allScenarios.length)} stations
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Mode ciblé */}
            <div>
              <p className="text-xs font-bold text-muted-foreground mb-2">Mode ciblé — choisir un scénario</p>
              <div className="space-y-2">
                {allScenarios.map(({ scenario, sdd }) => (
                  <Card
                    key={scenario.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => { startScenario(scenario, sdd); setMode('cible'); }}
                  >
                    <CardContent className="pt-3 pb-3">
                      <div className="flex items-start gap-2">
                        <span
                          className="shrink-0 text-[10px] font-bold px-1 py-0.5 rounded text-white"
                          style={{ backgroundColor: getFamilleColor(sdd.famille) }}
                        >
                          {sdd.numero}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium leading-tight">{scenario.titre}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{scenario.domainePrincipal} • {scenario.specialite} • {'⭐'.repeat(scenario.difficulte)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Completed stations summary */}
        {completedStations.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">📊 Résultats de la session</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {completedStations.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="truncate flex-1">{s.sddTitre}</span>
                  <span className="font-mono text-xs">{s.score}/{s.max}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-border flex justify-between font-bold text-sm">
                <span>Total</span>
                <span>{completedStations.reduce((a, s) => a + s.score, 0)}/{completedStations.reduce((a, s) => a + s.max, 0)}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  );
}
