import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { ArrowLeft, Eye, MousePointerClick, UserPlus, Mail, Users, Loader2, RefreshCw, Share2, Download, Filter, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Slider } from '@/components/ui/slider';
import { useIsAdmin } from '@/hooks/use-admin';
import { getErrorMessage } from '@/lib/error-utils';
import { Helmet } from 'react-helmet-async';

interface AnalyticsData {
  totals: { pageviews: number; conversions: number; cta_clicks: number; sessions: number; leads: number; shares: number };
  daily: { date: string; pageviews: number; conversions: number; cta_clicks: number; sessions: number; shares: number }[];
  topPages: { path: string; views: number }[];
  eventBreakdown: { type: string; count: number }[];
  referrers: { referrer: string; count: number }[];
  shareBreakdown: { type: string; count: number }[];
  retention: { date: string; newUsers: number; returning: number; retentionRate: number }[];
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  'hsl(142 71% 45%)',
  'hsl(48 96% 53%)',
  'hsl(262 83% 58%)',
  'hsl(0 84% 60%)',
  'hsl(199 89% 48%)',
  'hsl(25 95% 53%)',
];

function StatCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: number | string; sub?: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
          {sub && <p className="text-xs text-muted-foreground/70 mt-0.5">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useIsAdmin();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState('30');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [retentionThreshold, setRetentionThreshold] = useState(() => {
    const saved = localStorage.getItem('admin_retention_threshold');
    return saved ? parseInt(saved, 10) : 20;
  });

  const avgRetention = data?.retention.length
    ? Math.round(
        data.retention.reduce((a, d) => a + d.returning, 0) /
        (data.retention.reduce((a, d) => a + d.returning + d.newUsers, 0) || 1) * 100
      )
    : null;

  const retentionAlert = avgRetention !== null && avgRetention < retentionThreshold;

  // Cache retention status for global toast on other pages
  useEffect(() => {
    if (avgRetention !== null) {
      localStorage.setItem('admin_retention_alert', JSON.stringify({
        avgRetention,
        threshold: retentionThreshold,
        timestamp: Date.now(),
      }));
    }
  }, [avgRetention, retentionThreshold]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session?.session?.access_token;
      if (!token) throw new Error('Non connecté');

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-analytics?days=${days}`,
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (!data) return;
    // Daily CSV
    const headers = ['date', 'pageviews', 'sessions', 'cta_clicks', 'conversions', 'shares'];
    const rows = data.daily.map(d => [d.date, d.pageviews, d.sessions, d.cta_clicks, d.conversions, d.shares].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${days}j-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCsv = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportDetailsCsv = () => {
    if (!data) return;
    const dateSuffix = new Date().toISOString().slice(0, 10);
    // Top pages
    const pagesRows = ['page,vues', ...data.topPages.map(p => `"${p.path}",${p.views}`)].join('\n');
    downloadCsv(pagesRows, `top-pages-${days}j-${dateSuffix}.csv`);
    // Referrers
    const refRows = ['source,count', ...data.referrers.map(r => `"${r.referrer}",${r.count}`)].join('\n');
    setTimeout(() => downloadCsv(refRows, `sources-trafic-${days}j-${dateSuffix}.csv`), 100);
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user, days]); // eslint-disable-line react-hooks/exhaustive-deps

  if (authLoading || adminLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center">
        <h1 className="text-xl font-bold">Accès restreint</h1>
        <p className="text-muted-foreground">Cette page est réservée aux administrateurs.</p>
        <Button onClick={() => navigate(-1)}>Retour</Button>
      </div>
    );
  }

  const tooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    fontSize: '12px',
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet><title>Admin — MedContext</title><meta name="robots" content="noindex" /></Helmet>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-lg font-bold">📊 Dashboard Analytics</h1>
          </div>
          <div className="flex items-center gap-2">
            <Select value={days} onValueChange={setDays}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 derniers jours</SelectItem>
                <SelectItem value="14">14 derniers jours</SelectItem>
                <SelectItem value="30">30 derniers jours</SelectItem>
                <SelectItem value="90">90 derniers jours</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => exportCsv()} disabled={!data} title="Export CSV tendances">
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportDetailsCsv()} disabled={!data} title="Export CSV pages & sources" className="text-xs gap-1">
              <Download className="h-3.5 w-3.5" /> Détails
            </Button>
            <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        {loading && !data && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <Card>
            <CardContent className="p-6 text-center text-destructive">
              <p>Erreur : {error}</p>
              <Button variant="outline" className="mt-3" onClick={fetchData}>Réessayer</Button>
            </CardContent>
          </Card>
        )}

        {data && (
          <>
            {/* Retention alert */}
            {retentionAlert && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Rétention faible</AlertTitle>
                <AlertDescription>
                  Le taux de rétention moyen ({avgRetention}%) est inférieur au seuil configuré ({retentionThreshold}%). Envisagez des actions pour fidéliser vos utilisateurs.
                </AlertDescription>
              </Alert>
            )}

            {/* KPI Cards */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-6">
              <StatCard icon={Eye} label="Pages vues" value={data.totals.pageviews} />
              <StatCard icon={Users} label="Sessions" value={data.totals.sessions} />
              <StatCard icon={MousePointerClick} label="Clics CTA" value={data.totals.cta_clicks} />
              <StatCard icon={UserPlus} label="Conversions" value={data.totals.conversions} />
              <StatCard icon={Mail} label="Leads email" value={data.totals.leads} />
              <StatCard icon={Share2} label="Partages" value={data.totals.shares} />
            </div>

            {/* Event type filter */}
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground mr-1">Filtrer :</span>
              {[
                { value: 'all', label: 'Tout' },
                { value: 'traffic', label: 'Trafic' },
                { value: 'cta', label: 'CTA & Conversions' },
                { value: 'shares', label: 'Partages' },
              ].map(f => (
                <Badge
                  key={f.value}
                  variant={eventFilter === f.value ? 'default' : 'outline'}
                  className="cursor-pointer select-none"
                  onClick={() => setEventFilter(f.value)}
                >
                  {f.label}
                </Badge>
              ))}
            </div>

            {/* Pageviews + Sessions over time */}
            {(eventFilter === 'all' || eventFilter === 'traffic') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Pages vues & sessions par jour</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data.daily}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => v.slice(5)} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Line type="monotone" dataKey="pageviews" stroke="hsl(var(--primary))" strokeWidth={2} name="Pages vues" dot={false} />
                      <Line type="monotone" dataKey="sessions" stroke="hsl(142 71% 45%)" strokeWidth={2} name="Sessions" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* CTA Clicks + Conversions */}
            {(eventFilter === 'all' || eventFilter === 'cta') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Clics CTA & conversions par jour</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.daily}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => v.slice(5)} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="cta_clicks" fill="hsl(var(--primary))" name="Clics CTA" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="conversions" fill="hsl(48 96% 53%)" name="Conversions" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Shares over time */}
            {(eventFilter === 'all' || eventFilter === 'shares') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Partages par jour</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data.daily}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => v.slice(5)} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="shares" fill="hsl(262 83% 58%)" name="Partages" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Retention chart */}
            {(
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Rétention : nouveaux vs récurrents</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={data.retention}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => v.slice(5)} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(value: number, name: string) => [value, name === 'returning' ? 'Récurrents' : name === 'newUsers' ? 'Nouveaux' : name]} />
                      <Legend formatter={(value) => value === 'returning' ? 'Récurrents' : value === 'newUsers' ? 'Nouveaux' : value} />
                      <Area type="monotone" dataKey="returning" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.4)" name="returning" />
                      <Area type="monotone" dataKey="newUsers" stackId="1" stroke="hsl(142 71% 45%)" fill="hsl(142 71% 45% / 0.4)" name="newUsers" />
                    </AreaChart>
                  </ResponsiveContainer>
                  <div className="mt-3 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-muted-foreground">
                    <span>Taux de rétention moyen : <strong className="text-foreground">{avgRetention ?? 0}%</strong></span>
                    <div className="flex items-center gap-2">
                      <span>Seuil d'alerte :</span>
                      <Slider
                        value={[retentionThreshold]}
                        onValueChange={([v]) => { setRetentionThreshold(v); localStorage.setItem('admin_retention_threshold', String(v)); }}
                        min={0}
                        max={50}
                        step={5}
                        className="w-24"
                      />
                      <span className="font-bold text-foreground w-8">{retentionThreshold}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Top pages */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Pages les plus visitées</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {data.topPages.map((p, i) => (
                      <div key={p.path} className="flex items-center justify-between text-sm">
                        <span className="truncate flex-1 text-muted-foreground">
                          <span className="text-foreground font-mono mr-2">{i + 1}.</span>
                          {p.path}
                        </span>
                        <span className="font-bold ml-2 tabular-nums">{p.views}</span>
                      </div>
                    ))}
                    {data.topPages.length === 0 && <p className="text-sm text-muted-foreground">Aucune donnée</p>}
                  </div>
                </CardContent>
              </Card>

              {/* Event breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Répartition des événements</CardTitle>
                </CardHeader>
                <CardContent>
                  {data.eventBreakdown.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={data.eventBreakdown}
                          dataKey="count"
                          nameKey="type"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          label={({ type, percent }) => `${type} (${(percent * 100).toFixed(0)}%)`}
                          labelLine={false}
                          fontSize={10}
                        >
                          {data.eventBreakdown.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-sm text-muted-foreground">Aucune donnée</p>
                  )}
                </CardContent>
              </Card>

              {/* Referrers */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Sources de trafic</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {data.referrers.map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="truncate flex-1 text-muted-foreground">{r.referrer}</span>
                        <span className="font-bold ml-2 tabular-nums">{r.count}</span>
                      </div>
                    ))}
                    {data.referrers.length === 0 && <p className="text-sm text-muted-foreground">Aucune donnée</p>}
                  </div>
                </CardContent>
              </Card>

              {/* Event types table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Tous les événements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1.5">
                    {data.eventBreakdown.map(e => (
                      <div key={e.type} className="flex items-center justify-between text-sm">
                        <code className="text-xs bg-muted px-2 py-0.5 rounded">{e.type}</code>
                        <span className="font-bold tabular-nums">{e.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Share breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Partages par canal</CardTitle>
                </CardHeader>
                <CardContent>
                  {data.shareBreakdown.length > 0 ? (
                    <div className="space-y-3">
                      {data.shareBreakdown.map(s => {
                        const pct = data.totals.shares > 0 ? Math.round((s.count / data.totals.shares) * 100) : 0;
                        return (
                          <div key={s.type} className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="capitalize text-muted-foreground">{s.type}</span>
                              <span className="font-bold tabular-nums">{s.count} <span className="text-muted-foreground font-normal">({pct}%)</span></span>
                            </div>
                            <div className="h-2 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Aucun partage</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
