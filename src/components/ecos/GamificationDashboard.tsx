import { useState, useEffect, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FicheSDD } from '@/lib/ecos-types';
import {
  GamificationData,
  getGamificationData,
  getDailyChallengeSddNumero,
  completeDailyChallenge,
  recordActivity,
  ALL_BADGES,
  Badge,
} from '@/lib/gamification';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Flame, Trophy, Target, Calendar, Lock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

interface Props {
  fichesSDD: FicheSDD[];
  onNavigateToSdd?: (numero: number) => void;
}

export function GamificationDashboard({ fichesSDD, onNavigateToSdd }: Props) {
  const [data, setData] = useState<GamificationData | null>(null);
  const [dailySdd, setDailySdd] = useState<FicheSDD | null>(null);
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    const d = await getGamificationData();
    setData(d);

    const dailyNum = getDailyChallengeSddNumero(fichesSDD.length || 356);
    const sdd = fichesSDD.find(f => f.numero === dailyNum) ?? null;
    setDailySdd(sdd);
  }, [fichesSDD]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDailyChallenge = async () => {
    if (!dailySdd) return;
    const newBadges = await completeDailyChallenge();
    await recordActivity(fichesSDD);

    for (const b of newBadges) {
      toast({ title: `${b.icon} Badge débloqué !`, description: b.label });
    }

    onNavigateToSdd?.(dailySdd.numero);
    loadData();
  };

  if (!data) return null;

  const today = new Date().toISOString().split('T')[0];
  const isDailyDone = data.dailyChallengeDate === today && data.dailyChallengeCompleted;

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4">
        {/* Streak card */}
        <Card className="border-orange-500/30 bg-gradient-to-r from-orange-500/5 to-red-500/5">
          <CardContent className="pt-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10">
                <Flame className="h-7 w-7 text-orange-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-orange-500">{data.currentStreak}</span>
                  <span className="text-sm text-muted-foreground">jour{data.currentStreak !== 1 ? 's' : ''}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Record : {data.longestStreak} jour{data.longestStreak !== 1 ? 's' : ''} · {data.totalReviews} révision{data.totalReviews !== 1 ? 's' : ''}
                </p>
              </div>
              {/* Streak dots (last 7 days) */}
              <div className="flex gap-1">
                {Array.from({ length: 7 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const dateStr = d.toISOString().split('T')[0];
                  const active = data.lastActivityDate >= dateStr && i >= 7 - data.currentStreak;
                  return (
                    <div
                      key={i}
                      className={`h-3 w-3 rounded-full ${active ? 'bg-orange-500' : 'bg-muted'}`}
                    />
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daily challenge */}
        <Card className="border-primary/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              Défi du jour
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dailySdd ? (
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-sm">SDD {dailySdd.numero} — {dailySdd.titre}</p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {dailySdd.resumeRapide || dailySdd.definition || 'Consultez cette SDD pour compléter le défi.'}
                  </p>
                </div>
                {isDailyDone ? (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <Trophy className="h-4 w-4" />
                    <span className="font-medium">Défi complété ! ✓</span>
                  </div>
                ) : (
                  <Button size="sm" onClick={handleDailyChallenge} className="w-full gap-2">
                    Relever le défi <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Chargement…</p>
            )}
          </CardContent>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Badges ({data.badges.length}/{ALL_BADGES.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-3">
              <AnimatePresence>
                {ALL_BADGES.map(badgeDef => {
                  const earned = data.badges.find(b => b.id === badgeDef.id);
                  return (
                    <motion.div
                      key={badgeDef.id}
                      initial={earned?.unlockedAt === today ? { scale: 0 } : false}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className="flex flex-col items-center text-center"
                      title={`${badgeDef.label}: ${badgeDef.description}`}
                    >
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl transition-all ${
                          earned
                            ? 'bg-primary/10 shadow-sm'
                            : 'bg-muted opacity-40 grayscale'
                        }`}
                      >
                        {earned ? badgeDef.icon : <Lock className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <span className={`text-[10px] mt-1 leading-tight ${earned ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {badgeDef.label}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>

        {/* Stats recap */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Statistiques
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xl font-bold">{data.totalDays}</p>
                <p className="text-[10px] text-muted-foreground">Jours actifs</p>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xl font-bold">{data.totalReviews}</p>
                <p className="text-[10px] text-muted-foreground">Révisions totales</p>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xl font-bold">{data.longestStreak}</p>
                <p className="text-[10px] text-muted-foreground">Record streak</p>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xl font-bold">{(data as any).totalDailies ?? 0}</p>
                <p className="text-[10px] text-muted-foreground">Défis complétés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}
