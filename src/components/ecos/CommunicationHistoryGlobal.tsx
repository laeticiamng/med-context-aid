import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, BarChart, Bar,
} from 'recharts';
import {
  TrendingUp, Calendar, ChevronDown, ChevronUp, FileText,
  Lightbulb, X, Mic, Award, Search, Printer, Filter,
} from 'lucide-react';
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

export function CommunicationHistoryGlobal() {
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [sddFilter, setSddFilter] = useState<number | null>(null);
  const [searchSdd, setSearchSdd] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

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

  // Unique SDD list for filter
  const sddOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const s of scores) map.set(s.sdd_numero, s.sdd_titre);
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [scores]);

  const filteredSddOptions = useMemo(() => {
    if (!searchSdd.trim()) return sddOptions;
    const q = searchSdd.toLowerCase();
    return sddOptions.filter(([num, titre]) =>
      num.toString().includes(q) || titre.toLowerCase().includes(q)
    );
  }, [sddOptions, searchSdd]);

  const filtered = useMemo(() => {
    if (!sddFilter) return scores;
    return scores.filter(s => s.sdd_numero === sddFilter);
  }, [scores, sddFilter]);

  const stats = useMemo(() => {
    if (filtered.length === 0) return null;

    const n = filtered.length;
    const avgTotal = Math.round((filtered.reduce((s, r) => s + r.total_score, 0) / n) * 10) / 10;
    const avgClarte = Math.round((filtered.reduce((s, r) => s + r.clarte_score, 0) / n) * 10) / 10;
    const avgStructure = Math.round((filtered.reduce((s, r) => s + r.structure_score, 0) / n) * 10) / 10;
    const avgEmpathie = Math.round((filtered.reduce((s, r) => s + r.empathie_score, 0) / n) * 10) / 10;
    const bestScore = Math.max(...filtered.map(s => s.total_score));
    const uniqueSdd = new Set(filtered.map(s => s.sdd_numero)).size;

    // Trend
    const recent = filtered.slice(-3);
    const early = filtered.slice(0, 3);
    const recentAvg = recent.reduce((s, r) => s + r.total_score, 0) / recent.length;
    const earlyAvg = early.reduce((s, r) => s + r.total_score, 0) / early.length;
    const trend = Math.round((recentAvg - earlyAvg) * 10) / 10;

    // Chart data
    const chartData = filtered.map((s, i) => ({
      session: `#${i + 1}`,
      date: new Date(s.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      Clarté: s.clarte_score,
      Structure: s.structure_score,
      Empathie: s.empathie_score,
      Total: s.total_score,
    }));

    // Per-SDD bar chart
    const sddMap = new Map<number, { titre: string; scores: number[]; count: number }>();
    for (const s of filtered) {
      const entry = sddMap.get(s.sdd_numero) || { titre: s.sdd_titre, scores: [], count: 0 };
      entry.scores.push(s.total_score);
      entry.count++;
      sddMap.set(s.sdd_numero, entry);
    }
    const perSdd = [...sddMap.entries()]
      .map(([num, d]) => ({
        name: `${num}`,
        titre: d.titre.length > 20 ? d.titre.slice(0, 20) + '…' : d.titre,
        avg: Math.round((d.scores.reduce((a, b) => a + b, 0) / d.scores.length) * 10) / 10,
        count: d.count,
        best: Math.max(...d.scores),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Weakest axis
    const axes = [
      { label: 'Clarté', avg: avgClarte },
      { label: 'Structure', avg: avgStructure },
      { label: 'Empathie', avg: avgEmpathie },
    ].sort((a, b) => a.avg - b.avg);

    return { n, avgTotal, avgClarte, avgStructure, avgEmpathie, bestScore, uniqueSdd, trend, chartData, perSdd, axes };
  }, [filtered]);

  const selected = filtered.find(s => s.id === selectedId);

  // PDF export
  const exportPdf = () => {
    const records = [...filtered].reverse();
    const rows = records.map(r => {
      const date = new Date(r.created_at).toLocaleDateString('fr-FR', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
      return `<tr>
        <td>${date}</td>
        <td>SDD ${r.sdd_numero} — ${r.sdd_titre}</td>
        <td>${r.type_station}</td>
        <td style="text-align:center;font-weight:bold">${r.clarte_score}/5</td>
        <td style="text-align:center;font-weight:bold">${r.structure_score}/5</td>
        <td style="text-align:center;font-weight:bold">${r.empathie_score}/5</td>
        <td style="text-align:center;font-weight:bold;color:${r.total_score >= 12 ? '#16a34a' : r.total_score >= 9 ? '#d97706' : '#dc2626'}">${r.total_score}/15</td>
      </tr>`;
    }).join('');

    const avgRow = stats ? `<tr style="font-weight:bold;background:#f0f0f0">
      <td colspan="3">Moyenne</td>
      <td style="text-align:center">${stats.avgClarte}/5</td>
      <td style="text-align:center">${stats.avgStructure}/5</td>
      <td style="text-align:center">${stats.avgEmpathie}/5</td>
      <td style="text-align:center">${stats.avgTotal}/15</td>
    </tr>` : '';

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`<!DOCTYPE html><html><head>
      <meta charset="utf-8" />
      <title>Historique Communication ECOS</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; padding: 12mm; }
        h1 { font-size: 16px; margin-bottom: 4px; }
        .meta { font-size: 10px; color: #666; margin-bottom: 12px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ddd; padding: 4px 6px; text-align: left; font-size: 10px; }
        th { background: #333; color: white; font-size: 9px; text-transform: uppercase; }
        @media print { body { padding: 8mm; } }
      </style>
    </head><body>
      <h1>🎤 Historique Communication ECOS</h1>
      <p class="meta">${records.length} session(s)${sddFilter ? ` — Filtre SDD ${sddFilter}` : ''} — Exporté le ${new Date().toLocaleDateString('fr-FR')}</p>
      <table>
        <thead><tr>
          <th>Date</th><th>SDD</th><th>Type</th><th>Clarté</th><th>Structure</th><th>Empathie</th><th>Total</th>
        </tr></thead>
        <tbody>${rows}${avgRow}</tbody>
      </table>
    </body></html>`);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  if (scores.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <Mic className="h-12 w-12 text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground text-center">Aucun score de communication enregistré.</p>
        <p className="text-xs text-muted-foreground mt-1 text-center">
          Lancez un entraînement ECOS et utilisez le scoring IA pour commencer à suivre votre progression.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4">
        {/* Header + filters */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Mic className="h-4 w-4" />
              Historique Communication
              <span className="text-xs text-muted-foreground font-normal">
                ({filtered.length} session{filtered.length > 1 ? 's' : ''})
              </span>
            </h2>
            <div className="flex gap-1.5">
              <Button size="sm" variant={showFilters ? 'default' : 'outline'} className="h-7 text-xs gap-1" onClick={() => setShowFilters(!showFilters)}>
                <Filter className="h-3 w-3" />
                Filtrer
              </Button>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={exportPdf}>
                <Printer className="h-3 w-3" />
                PDF
              </Button>
            </div>
          </div>

          {/* SDD filter */}
          {showFilters && (
            <Card className="p-3 space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  className="pl-8 h-8 text-xs"
                  placeholder="Filtrer par N° ou titre SDD..."
                  value={searchSdd}
                  onChange={e => setSearchSdd(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                <button
                  className={cn(
                    "text-xs px-2 py-1 rounded-full transition-colors",
                    !sddFilter ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => setSddFilter(null)}
                >
                  Toutes
                </button>
                {filteredSddOptions.map(([num, titre]) => (
                  <button
                    key={num}
                    className={cn(
                      "text-xs px-2 py-1 rounded-full transition-colors",
                      sddFilter === num ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setSddFilter(sddFilter === num ? null : num)}
                  >
                    {num} — {titre.length > 18 ? titre.slice(0, 18) + '…' : titre}
                  </button>
                ))}
              </div>
              {sddFilter && (
                <Badge variant="default" className="text-xs gap-1">
                  🎯 SDD {sddFilter}
                  <button onClick={() => setSddFilter(null)} className="ml-1 hover:opacity-70">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </Card>
          )}
        </div>

        {/* Stats overview */}
        {stats && (
          <>
            <Card>
              <CardContent className="pt-4">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-xl font-bold">{stats.n}</p>
                    <p className="text-[10px] text-muted-foreground">Sessions</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">{stats.avgTotal}</p>
                    <p className="text-[10px] text-muted-foreground">Moy. /15</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-green-500">{stats.bestScore}</p>
                    <p className="text-[10px] text-muted-foreground">Meilleur</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">{stats.uniqueSdd}</p>
                    <p className="text-[10px] text-muted-foreground">SDD</p>
                  </div>
                </div>
                {stats.n >= 3 && (
                  <div className="flex items-center justify-center gap-2 mt-2 text-xs">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span className="text-muted-foreground">Tendance :</span>
                    <span className={cn("font-bold", stats.trend > 0 ? "text-green-500" : stats.trend < 0 ? "text-destructive" : "text-muted-foreground")}>
                      {stats.trend > 0 ? `+${stats.trend}` : stats.trend === 0 ? '=' : stats.trend}
                    </span>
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
                <p className="text-[10px] text-muted-foreground text-center">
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
                    Progression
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

            {/* Per-SDD bar chart */}
            {stats.perSdd.length > 1 && !sddFilter && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    Score moyen par SDD
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.perSdd} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="name" tick={{ fontSize: 9 }} className="fill-muted-foreground" />
                        <YAxis domain={[0, 15]} tick={{ fontSize: 10 }} className="fill-muted-foreground" />
                        <Tooltip
                          contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }}
                          formatter={(value: number, name: string) => [`${value}/15`, name]}
                          labelFormatter={(label) => {
                            const item = stats.perSdd.find(s => s.name === label);
                            return item ? `SDD ${label} — ${item.titre}` : `SDD ${label}`;
                          }}
                        />
                        <Bar dataKey="avg" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Moyenne" />
                        <Bar dataKey="best" fill="hsl(var(--primary) / 0.3)" radius={[4, 4, 0, 0]} name="Meilleur" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Session list */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Toutes les sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {[...filtered].reverse().map(s => (
              <div key={s.id}>
                <button
                  className={cn(
                    "w-full flex items-center gap-2 px-2 py-2 text-left border rounded-md transition-colors",
                    selectedId === s.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/50"
                  )}
                  onClick={() => setSelectedId(selectedId === s.id ? null : s.id)}
                >
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(s.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-xs truncate flex-1">SDD {s.sdd_numero} — {s.sdd_titre}</span>
                  <span className={cn(
                    "text-xs font-bold shrink-0",
                    s.total_score >= 12 ? 'text-green-500' : s.total_score >= 9 ? 'text-orange-500' : 'text-destructive'
                  )}>
                    {s.total_score}/15
                  </span>
                  {selectedId === s.id ? <ChevronUp className="h-3 w-3 shrink-0" /> : <ChevronDown className="h-3 w-3 shrink-0" />}
                </button>

                {/* Expanded detail */}
                {selectedId === s.id && (
                  <Card className="mt-1.5 border-primary/20">
                    <CardContent className="pt-3 space-y-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{s.total_score}/15</span>
                        <Badge variant={s.total_score >= 12 ? 'default' : s.total_score >= 9 ? 'secondary' : 'destructive'} className="text-[10px]">
                          {s.total_score >= 12 ? 'Excellent' : s.total_score >= 9 ? 'Satisfaisant' : s.total_score >= 6 ? 'À améliorer' : 'Insuffisant'}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] ml-auto">{s.type_station}</Badge>
                      </div>

                      {[
                        { label: '🗣️ Clarté', score: s.clarte_score, comment: s.clarte_commentaire },
                        { label: '📋 Structure', score: s.structure_score, comment: s.structure_commentaire },
                        { label: '💛 Empathie', score: s.empathie_score, comment: s.empathie_commentaire },
                      ].map(({ label, score, comment }) => (
                        <div key={label} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{label}</span>
                            <span className={cn("font-bold", score >= 4 ? 'text-green-500' : score >= 3 ? 'text-orange-500' : 'text-destructive')}>{score}/5</span>
                          </div>
                          <ScoreBar score={score} />
                          {comment && <p className="text-muted-foreground">{comment}</p>}
                        </div>
                      ))}

                      <div className="p-2 bg-secondary/40 rounded-md">
                        <p className="font-medium mb-0.5">💬 Commentaire global</p>
                        <p className="text-muted-foreground">{s.commentaire_global}</p>
                      </div>

                      {s.suggestions?.length > 0 && (
                        <div className="space-y-1">
                          <p className="font-medium flex items-center gap-1">
                            <Lightbulb className="h-3.5 w-3.5 text-primary" /> Suggestions
                          </p>
                          {s.suggestions.map((sg, i) => (
                            <div key={i} className="flex gap-2 text-muted-foreground">
                              <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                              <span>{sg}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {s.transcription && (
                        <div className="space-y-1">
                          <p className="font-medium flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" /> Transcription
                          </p>
                          <p className="text-muted-foreground whitespace-pre-wrap p-2 bg-secondary/30 rounded text-[11px] max-h-24 overflow-y-auto">
                            {s.transcription}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}
