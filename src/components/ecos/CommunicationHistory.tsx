import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Calendar, ChevronDown, ChevronUp, FileText, Lightbulb, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScoreRecord {
  id: string;
  sdd_numero: number;
  sdd_titre: string;
  type_station: string;
  clarte_score: number;
  clarte_commentaire: string;
  structure_score: number;
  structure_commentaire: string;
  empathie_score: number;
  empathie_commentaire: string;
  total_score: number;
  commentaire_global: string;
  suggestions: string[];
  transcription: string | null;
  created_at: string;
}

interface Props {
  sddNumero?: number;
  sddTitre?: string;
}

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            i <= score
              ? score >= 4 ? 'bg-green-500' : score >= 3 ? 'bg-orange-500' : 'bg-destructive'
              : 'bg-secondary'
          )}
        />
      ))}
    </div>
  );
}

function DetailPanel({ record, onClose }: { record: ScoreRecord; onClose: () => void }) {
  const scoreColor = (s: number) =>
    s >= 4 ? 'text-green-500' : s >= 3 ? 'text-orange-500' : 'text-destructive';

  return (
    <Card className="border-primary/30">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">
            SDD {record.sdd_numero} — {new Date(record.created_at).toLocaleDateString('fr-FR', {
              day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold">{record.total_score}/15</span>
          <Badge variant={record.total_score >= 12 ? 'default' : record.total_score >= 9 ? 'secondary' : 'destructive'} className="text-[10px]">
            {record.total_score >= 12 ? 'Excellent' : record.total_score >= 9 ? 'Satisfaisant' : record.total_score >= 6 ? 'À améliorer' : 'Insuffisant'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {/* Axes */}
        {[
          { label: '🗣️ Clarté', score: record.clarte_score, comment: record.clarte_commentaire },
          { label: '📋 Structure', score: record.structure_score, comment: record.structure_commentaire },
          { label: '💛 Empathie', score: record.empathie_score, comment: record.empathie_commentaire },
        ].map(({ label, score, comment }) => (
          <div key={label} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium">{label}</span>
              <span className={cn("font-bold", scoreColor(score))}>{score}/5</span>
            </div>
            <ScoreBar score={score} />
            {comment && <p className="text-muted-foreground">{comment}</p>}
          </div>
        ))}

        {/* Global comment */}
        <div className="p-2 bg-secondary/40 rounded-md">
          <p className="font-medium mb-0.5">💬 Commentaire global</p>
          <p className="text-muted-foreground">{record.commentaire_global}</p>
        </div>

        {/* Suggestions */}
        {record.suggestions?.length > 0 && (
          <div className="space-y-1.5">
            <p className="font-medium flex items-center gap-1">
              <Lightbulb className="h-3.5 w-3.5 text-primary" /> Suggestions d'amélioration
            </p>
            {record.suggestions.map((s, i) => (
              <div key={i} className="flex gap-2 text-muted-foreground">
                <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        )}

        {/* Transcription */}
        {record.transcription && (
          <div className="space-y-1">
            <p className="font-medium flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" /> Transcription
            </p>
            <ScrollArea className="max-h-32">
              <p className="text-muted-foreground whitespace-pre-wrap p-2 bg-secondary/30 rounded text-[11px]">
                {record.transcription}
              </p>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function CommunicationHistory({ sddNumero, sddTitre }: Props) {
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    loadScores();
  }, [sddNumero]);

  const loadScores = async () => {
    setLoading(true);
    let query = supabase
      .from('communication_scores')
      .select('*')
      .order('created_at', { ascending: true });

    if (sddNumero) {
      query = query.eq('sdd_numero', sddNumero);
    }

    const { data, error } = await query;
    if (!error && data) {
      setScores(data as ScoreRecord[]);
    }
    setLoading(false);
  };

  if (loading) return null;
  if (scores.length === 0) return null;

  const selected = scores.find(s => s.id === selectedId);

  const chartData = scores.map((s, i) => ({
    session: `#${i + 1}`,
    date: new Date(s.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
    Clarté: s.clarte_score,
    Structure: s.structure_score,
    Empathie: s.empathie_score,
    Total: s.total_score,
  }));

  const latest = scores[scores.length - 1];
  const previous = scores.length >= 2 ? scores[scores.length - 2] : null;
  const trend = previous ? latest.total_score - previous.total_score : 0;

  return (
    <div className="space-y-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Historique Communication{sddTitre ? ` — ${sddTitre}` : ''}
            <span className="text-xs text-muted-foreground font-normal ml-auto">
              {scores.length} session{scores.length > 1 ? 's' : ''}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Trend indicator */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Dernier score :</span>
            <span className="font-bold">{latest.total_score}/15</span>
            {trend !== 0 && (
              <span className={cn("font-medium", trend > 0 ? "text-green-500" : "text-destructive")}>
                {trend > 0 ? `+${trend}` : trend}
              </span>
            )}
          </div>

          {/* Chart */}
          {scores.length >= 2 && (
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} className="fill-muted-foreground" />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 10 }} className="fill-muted-foreground" />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="Clarté" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Structure" stroke="hsl(210, 70%, 50%)" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Empathie" stroke="hsl(340, 70%, 50%)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Session list */}
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {[...scores].reverse().map((s) => (
              <button
                key={s.id}
                className={cn(
                  "w-full flex items-center gap-2 px-2 py-1.5 text-left border rounded-md transition-colors",
                  selectedId === s.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/50"
                )}
                onClick={() => setSelectedId(selectedId === s.id ? null : s.id)}
              >
                <Calendar className="h-3 w-3 text-muted-foreground shrink-0" />
                <span className="text-xs text-muted-foreground">
                  {new Date(s.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
                {!sddNumero && (
                  <span className="text-xs truncate flex-1">SDD {s.sdd_numero}</span>
                )}
                <span className="text-xs font-bold ml-auto">{s.total_score}/15</span>
                {selectedId === s.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detail panel */}
      {selected && (
        <DetailPanel record={selected} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
