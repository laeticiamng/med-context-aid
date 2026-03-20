import { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Mic, MicOff, Brain, Loader2, Keyboard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/error-utils';
import { CommunicationHistory } from './CommunicationHistory';

interface CommunicationScore {
  clarte: { score: number; commentaire: string };
  structure: { score: number; commentaire: string };
  empathie: { score: number; commentaire: string };
  commentaireGlobal: string;
  suggestions: string[];
}

interface Props {
  sddNumero: number;
  sddTitre: string;
  typeStation: string;
  dureeMinutes: number;
  onClose: () => void;
}

export function CommunicationScoring({ sddNumero, sddTitre, typeStation, dureeMinutes, onClose }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scoring, setScoring] = useState<CommunicationScore | null>(null);
  const recognitionRef = useRef<any>(null);

  const startRecording = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('La reconnaissance vocale n\'est pas supportée par ce navigateur');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalTranscript = transcription;

    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setTranscription(finalTranscript + interim);
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      console.error('Speech recognition error:', event.error);
      toast.error(`Erreur micro : ${event.error}`);
      if (event.error === 'not-allowed') {
        // Stop auto-restart loop
        recognitionRef.current = null;
        setIsRecording(false);
      }
    };

    recognition.onend = () => {
      // Auto-restart if still recording
      if (recognitionRef.current) {
        try { recognitionRef.current.start(); } catch { /* ignore */ }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    toast.success('🎙️ Enregistrement démarré');
  }, [transcription]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      const ref = recognitionRef.current;
      recognitionRef.current = null; // prevent auto-restart
      ref.stop();
    }
    setIsRecording(false);
  }, []);

  const analyzeTranscription = useCallback(async () => {
    if (transcription.trim().length < 20) {
      toast.error('Transcription trop courte pour une analyse');
      return;
    }

    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('score-communication', {
        body: {
          transcription: transcription.trim(),
          sddTitre,
          sddNumero,
          typeStation,
          dureeMinutes,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setScoring(data);

      // Save to database
      try {
        await supabase.from('communication_scores').insert({
          sdd_numero: sddNumero,
          sdd_titre: sddTitre,
          type_station: typeStation,
          clarte_score: data.clarte.score,
          clarte_commentaire: data.clarte.commentaire,
          structure_score: data.structure.score,
          structure_commentaire: data.structure.commentaire,
          empathie_score: data.empathie.score,
          empathie_commentaire: data.empathie.commentaire,
          total_score: data.clarte.score + data.structure.score + data.empathie.score,
          commentaire_global: data.commentaireGlobal,
          suggestions: data.suggestions,
          transcription: transcription.trim(),
        });
      } catch (saveErr) {
        console.error('Failed to save score:', saveErr);
      }

      toast.success('Analyse terminée !');

    } catch (err: unknown) {
      console.error('Analysis error:', err);
      toast.error(getErrorMessage(err));
    } finally {
      setIsAnalyzing(false);
    }
  }, [transcription, sddTitre, sddNumero, typeStation, dureeMinutes]);

  const scoreColor = (score: number) =>
    score >= 4 ? 'text-green-500' : score >= 3 ? 'text-orange-500' : 'text-destructive';

  const scoreBar = (score: number) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className={cn(
            "h-2 flex-1 rounded-full transition-colors",
            i <= score
              ? score >= 4 ? 'bg-green-500' : score >= 3 ? 'bg-orange-500' : 'bg-destructive'
              : 'bg-secondary'
          )}
        />
      ))}
    </div>
  );

  // Results view
  if (scoring) {
    const totalScore = scoring.clarte.score + scoring.structure.score + scoring.empathie.score;
    return (
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-bold">🎤 Scoring Communication IA</h3>
            <p className="text-xs text-muted-foreground">SDD {sddNumero} — {sddTitre}</p>
            <p className="text-3xl font-bold mt-2">{totalScore}/15</p>
            <p className="text-xs text-muted-foreground">
              {totalScore >= 12 ? '🌟 Excellent' : totalScore >= 9 ? '✅ Satisfaisant' : totalScore >= 6 ? '⚠️ À améliorer' : '❌ Insuffisant'}
            </p>
          </div>

          {/* Axes */}
          {[
            { label: '🗣️ Clarté', data: scoring.clarte },
            { label: '📋 Structure', data: scoring.structure },
            { label: '💛 Empathie', data: scoring.empathie },
          ].map(({ label, data }) => (
            <Card key={label}>
              <CardContent className="pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{label}</span>
                  <span className={cn("text-lg font-bold", scoreColor(data.score))}>{data.score}/5</span>
                </div>
                {scoreBar(data.score)}
                <p className="text-xs text-muted-foreground">{data.commentaire}</p>
              </CardContent>
            </Card>
          ))}

          {/* Global comment */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">💬 Commentaire global</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed">{scoring.commentaireGlobal}</p>
            </CardContent>
          </Card>

          {/* Suggestions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">🎯 Suggestions d'amélioration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {scoring.suggestions.map((s, i) => (
                <div key={i} className="flex gap-2 text-sm">
                  <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                  <span>{s}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* History */}
          <CommunicationHistory sddNumero={sddNumero} sddTitre={sddTitre} />

          {/* Transcription */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">📝 Transcription analysée</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap max-h-32 overflow-y-auto">
                {transcription}
              </p>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => { setScoring(null); setTranscription(''); }}>
              Nouvel enregistrement
            </Button>
            <Button className="flex-1" onClick={onClose}>
              Fermer
            </Button>
          </div>
        </div>
      </ScrollArea>
    );
  }

  // Recording view
  return (
    <div className="flex flex-col flex-1 p-4 space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-bold">🎤 Scoring Communication IA</h3>
        <p className="text-xs text-muted-foreground">SDD {sddNumero} — {sddTitre}</p>
        <p className="text-xs text-muted-foreground mt-1">
          Enregistrez votre prestation orale, puis l'IA analysera clarté, structure et empathie.
        </p>
      </div>

      {/* Mode toggle */}
      <div className="flex justify-center gap-2">
        <Button
          variant={manualMode ? 'outline' : 'default'}
          size="sm"
          className="gap-1.5"
          onClick={() => { setManualMode(false); }}
        >
          <Mic className="h-3.5 w-3.5" /> Micro
        </Button>
        <Button
          variant={manualMode ? 'default' : 'outline'}
          size="sm"
          className="gap-1.5"
          onClick={() => { stopRecording(); setManualMode(true); }}
        >
          <Keyboard className="h-3.5 w-3.5" /> Saisie manuelle
        </Button>
      </div>

      {manualMode ? (
        /* Manual textarea */
        <div className="flex-1 min-h-0 space-y-2">
          <Textarea
            placeholder="Collez ou tapez votre transcription ici...&#10;&#10;Ex: Bonjour Madame, je suis le Dr Martin. Je vois que vous consultez pour des douleurs thoraciques..."
            className="min-h-[180px] text-sm"
            value={transcription}
            onChange={(e) => setTranscription(e.target.value)}
          />
          <p className="text-xs text-muted-foreground text-center">
            {transcription.length} caractères · {transcription.trim().split(/\s+/).filter(Boolean).length} mots
          </p>
        </div>
      ) : (
        <>
          {/* Recording button */}
          <div className="flex justify-center py-6">
            <button
              className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center transition-all",
                isRecording
                  ? "bg-destructive text-destructive-foreground animate-pulse shadow-lg shadow-destructive/30"
                  : "bg-primary text-primary-foreground hover:scale-105"
              )}
              onClick={isRecording ? stopRecording : startRecording}
            >
              {isRecording ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
            </button>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {isRecording ? '🔴 Enregistrement en cours... Cliquez pour arrêter' : 'Cliquez pour commencer l\'enregistrement'}
          </p>

          {/* Live transcription */}
          {transcription && (
            <Card className="flex-1 min-h-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">📝 Transcription en direct</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-40">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{transcription}</p>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </>
      )}
      {/* Previous scores history */}
      <CommunicationHistory sddNumero={sddNumero} sddTitre={sddTitre} />

      {/* Action buttons */}
      <div className="flex gap-2 mt-auto">
        <Button variant="outline" className="flex-1" onClick={onClose}>
          Annuler
        </Button>
        <Button
          className="flex-1 gap-2"
          disabled={!transcription.trim() || isRecording || isAnalyzing}
          onClick={analyzeTranscription}
        >
          {isAnalyzing ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Analyse...</>
          ) : (
            <><Brain className="h-4 w-4" /> Analyser</>
          )}
        </Button>
      </div>
    </div>
  );
}
