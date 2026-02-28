import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScoreRecord {
  id: string;
  sdd_numero: number;
  sdd_titre: string;
  type_station: string;
  clarte_score: number;
  structure_score: number;
  empathie_score: number;
  total_score: number;
  commentaire_global: string;
  created_at: string;
}

interface Props {
  sddNumero?: number;
  sddTitre?: string;
}

export function CommunicationHistory({ sddNumero, sddTitre }: Props) {
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
                <Tooltip
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }}
                />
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
            <div key={s.id} className="border border-border rounded-md">
              <button
                className="w-full flex items-center gap-2 px-2 py-1.5 text-left"
                onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
              >
                <Calendar className="h-3 w-3 text-muted-foreground shrink-0" />
                <span className="text-xs text-muted-foreground">
                  {new Date(s.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
                {!sddNumero && (
                  <span className="text-xs truncate flex-1">SDD {s.sdd_numero}</span>
                )}
                <span className="text-xs font-bold ml-auto">{s.total_score}/15</span>
                {expandedId === s.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
              {expandedId === s.id && (
                <div className="px-2 pb-2 space-y-1 border-t border-border pt-1">
                  <div className="flex gap-3 text-xs">
                    <span>🗣️ {s.clarte_score}/5</span>
                    <span>📋 {s.structure_score}/5</span>
                    <span>💛 {s.empathie_score}/5</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{s.commentaire_global}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
