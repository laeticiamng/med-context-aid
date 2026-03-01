import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts';
import { TrendingUp, Award, Mic } from 'lucide-react';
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
  created_at: string;
}

export function CommunicationDashboard() {
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('communication_scores')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setScores(data as ScoreRecord[]);
        setLoading(false);
      });
  }, []);

  const stats = useMemo(() => {
    if (scores.length === 0) return null;

    const totalSessions = scores.length;
    const avgTotal = Math.round((scores.reduce((s, r) => s + r.total_score, 0) / totalSessions) * 10) / 10;
    const avgClarte = Math.round((scores.reduce((s, r) => s + r.clarte_score, 0) / totalSessions) * 10) / 10;
    const avgStructure = Math.round((scores.reduce((s, r) => s + r.structure_score, 0) / totalSessions) * 10) / 10;
    const avgEmpathie = Math.round((scores.reduce((s, r) => s + r.empathie_score, 0) / totalSessions) * 10) / 10;
    const bestScore = Math.max(...scores.map(s => s.total_score));
    const uniqueSdd = new Set(scores.map(s => s.sdd_numero)).size;

    // Trend: compare last 3 vs first 3
    const recent = scores.slice(-3);
    const early = scores.slice(0, 3);
    const recentAvg = recent.reduce((s, r) => s + r.total_score, 0) / recent.length;
    const earlyAvg = early.reduce((s, r) => s + r.total_score, 0) / early.length;
    const trend = Math.round((recentAvg - earlyAvg) * 10) / 10;

    // Chart data (all sessions)
    const chartData = scores.map((s, i) => ({
      session: `#${i + 1}`,
      date: new Date(s.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      Clarté: s.clarte_score,
      Structure: s.structure_score,
      Empathie: s.empathie_score,
    }));

    // Per-SDD averages (top 5 most practiced)
    const sddMap = new Map<number, { titre: string; scores: number[]; count: number }>();
    for (const s of scores) {
      const entry = sddMap.get(s.sdd_numero) || { titre: s.sdd_titre, scores: [], count: 0 };
      entry.scores.push(s.total_score);
      entry.count++;
      sddMap.set(s.sdd_numero, entry);
    }
    const perSdd = [...sddMap.entries()]
      .map(([num, d]) => ({
        numero: num,
        titre: d.titre.length > 25 ? d.titre.slice(0, 25) + '…' : d.titre,
        avg: Math.round((d.scores.reduce((a, b) => a + b, 0) / d.scores.length) * 10) / 10,
        count: d.count,
        best: Math.max(...d.scores),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Weakest axis
    const axes = [
      { label: 'Clarté', avg: avgClarte },
      { label: 'Structure', avg: avgStructure },
      { label: 'Empathie', avg: avgEmpathie },
    ].sort((a, b) => a.avg - b.avg);

    return { totalSessions, avgTotal, avgClarte, avgStructure, avgEmpathie, bestScore, uniqueSdd, trend, chartData, perSdd, axes };
  }, [scores]);

  if (loading) return null;
  if (!stats) {
    return (
      <Card>
        <CardContent className="pt-6 text-center">
          <Mic className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Aucun score de communication enregistré.</p>
          <p className="text-xs text-muted-foreground mt-1">Lance un entraînement et utilise le scoring IA pour commencer.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overview stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Mic className="h-4 w-4" />
            Communication — Vue globale
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold">{stats.totalSessions}</p>
              <p className="text-[10px] text-muted-foreground">Sessions</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.avgTotal}</p>
              <p className="text-[10px] text-muted-foreground">Moy. /15</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-500">{stats.bestScore}</p>
              <p className="text-[10px] text-muted-foreground">Meilleur</p>
            </div>
          </div>

          {/* Trend */}
          {stats.totalSessions >= 3 && (
            <div className="flex items-center justify-center gap-2 mt-3 text-xs">
              <TrendingUp className="h-3.5 w-3.5" />
              <span className="text-muted-foreground">Tendance :</span>
              <span className={cn("font-bold", stats.trend > 0 ? "text-green-500" : stats.trend < 0 ? "text-destructive" : "text-muted-foreground")}>
                {stats.trend > 0 ? `+${stats.trend}` : stats.trend === 0 ? '=' : stats.trend}
              </span>
              <span className="text-muted-foreground">({stats.uniqueSdd} SDD pratiquées)</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Axes averages */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Moyennes par axe</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { label: '🗣️ Clarté', value: stats.avgClarte },
            { label: '📋 Structure', value: stats.avgStructure },
            { label: '💛 Empathie', value: stats.avgEmpathie },
          ].map(({ label, value }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span>{label}</span>
                <span className={cn("font-bold", value >= 4 ? "text-green-500" : value >= 3 ? "text-orange-500" : "text-destructive")}>
                  {value}/5
                </span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(value / 5) * 100}%`,
                    backgroundColor: value >= 4 ? '#22c55e' : value >= 3 ? '#f59e0b' : '#ef4444',
                  }}
                />
              </div>
            </div>
          ))}
          <p className="text-[10px] text-muted-foreground text-center mt-1">
            ⚡ Axe à renforcer : <span className="font-medium">{stats.axes[0].label}</span> ({stats.axes[0].avg}/5)
          </p>
        </CardContent>
      </Card>

      {/* Progression chart */}
      {stats.chartData.length >= 2 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Progression globale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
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
          </CardContent>
        </Card>
      )}

      {/* Top SDD practiced */}
      {stats.perSdd.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Award className="h-4 w-4" />
              SDD les plus pratiquées
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.perSdd.map(s => (
              <div key={s.numero} className="flex items-center gap-2 text-sm">
                <span className="text-xs font-bold text-muted-foreground w-8">{s.numero}</span>
                <span className="flex-1 truncate text-xs">{s.titre}</span>
                <span className="text-[10px] text-muted-foreground">{s.count}×</span>
                <span className="text-xs font-bold">{s.avg}/15</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
