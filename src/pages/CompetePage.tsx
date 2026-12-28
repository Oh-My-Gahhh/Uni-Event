import { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Swords,
  Trophy,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { LEADERBOARD_DATA, SUBJECT_META, TOURNAMENTS } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { Tournament } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export function CompetePage() {
  const profile = useAppStore((s) => s.profile);
  const recordTournamentResult = useAppStore((s) => s.recordTournamentResult);
  const [filter, setFilter] = useState<'global' | 'school' | 'friends'>('global');

  // Live Simulated Tournament Arena Modal State
  const [activeTour, setActiveTour] = useState<Tournament | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [myScore, setMyScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(12);
  const [finished, setFinished] = useState(false);

  const ranked = useMemo(() => {
    const merged = [
      ...LEADERBOARD_DATA,
      {
        id: 'me',
        name: `${profile.name} (You)`,
        avatar: profile.avatar,
        avatarImage: profile.avatarImage,
        grade: `Track ${profile.gradeTrack}`,
        xp: profile.xp,
        streak: profile.streak,
        division: (profile.xp > 4000 ? 'Legend' : profile.xp > 3000 ? 'Diamond' : 'Gold') as
          | 'Legend'
          | 'Diamond'
          | 'Gold'
          | 'Silver',
        school: 'QuestLearn Academy',
        change: 3,
        isCurrentUser: true,
      },
    ].sort((a, b) => b.xp - a.xp);
    if (filter === 'friends') return merged.slice(0, 5);
    if (filter === 'school') return merged.filter((_, i) => i % 2 === 0 || merged[i].isCurrentUser);
    return merged;
  }, [profile, filter]);

  const top3 = ranked.slice(0, 3);

  const startTournament = (tour: Tournament) => {
    setActiveTour(tour);
    setQIdx(0);
    setMyScore(0);
    setRivalScore(0);
    setPicked(null);
    setTimeLeft(12);
    setFinished(false);
  };

  useEffect(() => {
    if (!activeTour || finished || picked !== null) return;
    if (timeLeft <= 0) {
      handleSelect(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTour, timeLeft, picked, finished]);

  const handleSelect = (optIdx: number) => {
    if (!activeTour || picked !== null) return;
    setPicked(optIdx);
    const q = activeTour.questions[qIdx];
    const correct = optIdx === q.correctIndex;
    const nextMy = myScore + (correct ? 100 + timeLeft * 5 : 0);
    const rivalGotIt = Math.random() > 0.35;
    const nextRival = rivalScore + (rivalGotIt ? 90 + Math.floor(Math.random() * 45) : 0);
    setMyScore(nextMy);
    setRivalScore(nextRival);

    setTimeout(() => {
      if (qIdx + 1 < activeTour.questions.length) {
        setQIdx((i) => i + 1);
        setPicked(null);
        setTimeLeft(12);
      } else {
        setFinished(true);
        const won = nextMy >= nextRival;
        recordTournamentResult(
          won,
          won ? activeTour.prizeXp : Math.round(activeTour.prizeXp * 0.4),
          won ? activeTour.prizeCoins : Math.round(activeTour.prizeCoins * 0.3)
        );
      }
    }, 1150);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* Arena Hero */}
      <div className="rounded-3xl bg-gradient-to-r from-[#35106E] via-[#6D28D9] to-[#E11D48] p-6 sm:p-8 text-white shadow-glow">
        <Badge variant="glass" className="mb-2">
          <Swords className="h-3.5 w-3.5 text-amber-300" /> Live Quiz Battles & Divisions
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Compete Arena</h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-purple-100/95">
          Challenge live AI rivals in timed head-to-head tournaments, rack up XP, and climb from
          Silver all the way to Legend Division!
        </p>
      </div>

      {/* Live Tournaments */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
          <Zap className="h-5 w-5 text-amber-500" /> Active Tournaments
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {TOURNAMENTS.map((t) => (
            <div
              key={t.id}
              className={cn(
                'flex flex-col justify-between rounded-3xl bg-gradient-to-br p-5 text-white shadow-soft transition-all hover:-translate-y-1',
                t.gradient
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="glass">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    {t.status}
                  </Badge>
                  <span className="text-xs font-semibold flex items-center gap-1 text-white/90">
                    <Clock className="h-3.5 w-3.5" /> {t.endsIn}
                  </span>
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                  {SUBJECT_META[t.subject].icon} {SUBJECT_META[t.subject].label}
                </p>
                <h3 className="font-display text-xl font-extrabold mt-1">{t.title}</h3>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold text-amber-200">
                  <span>🏆 +{t.prizeXp} XP</span>
                  <span>🪙 +{t.prizeCoins} Coins</span>
                  <span className="text-white/85 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {t.participants}
                  </span>
                </div>
              </div>
              <Button variant="gold" className="mt-5 w-full" onClick={() => startTournament(t)}>
                <Swords className="h-4 w-4" /> Join Live Duel
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Podium + Leaderboard Table */}
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.35fr]">
        {/* Animated Top 3 Podium */}
        <Card className="bg-card-mesh p-6 flex flex-col justify-between">
          <div>
            <Badge variant="gold" className="mb-2">
              <Crown className="h-3.5 w-3.5" /> Season Champions
            </Badge>
            <h2 className="font-display text-2xl font-extrabold text-brand-900 dark:text-brand-50">
              Weekly Top 3 Podium
            </h2>
          </div>

          <div className="mt-8 flex items-end justify-center gap-3">
            {[top3[1], top3[0], top3[2]].map((p, visualIdx) => {
              if (!p) return null;
              const rank = visualIdx === 1 ? 1 : visualIdx === 0 ? 2 : 3;
              const heights = rank === 1 ? 'h-44 bg-gradient-to-b from-amber-400 to-orange-500' : rank === 2 ? 'h-32 bg-gradient-to-b from-slate-300 to-slate-400' : 'h-24 bg-gradient-to-b from-amber-600 to-amber-800';
              return (
                <div key={p.id} className="flex flex-1 flex-col items-center">
                  {p.avatarImage ? (
                    <img
                      src={p.avatarImage}
                      alt={p.name}
                      className={cn(
                        'h-11 w-11 rounded-full object-cover ring-2 ring-white shadow-md mb-1.5',
                        rank === 1 && 'animate-bounce'
                      )}
                    />
                  ) : (
                    <span className={cn('text-3xl mb-1', rank === 1 && 'animate-bounce')}>{p.avatar}</span>
                  )}
                  <p className="text-xs font-extrabold text-brand-900 dark:text-brand-50 text-center leading-tight line-clamp-1">
                    {p.name.split(' ')[0]}
                  </p>
                  <p className="text-[11px] font-bold text-brand-600 dark:text-brand-300 mb-2">{p.xp} XP</p>
                  <div className={cn('flex w-full items-center justify-center rounded-t-2xl font-display text-2xl font-extrabold text-white shadow-md', heights)}>
                    #{rank}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Full Leaderboard */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-xl font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-brand-600 dark:text-brand-300" /> Standings
            </h2>
            <div className="flex rounded-xl bg-brand-50 p-1 border border-brand-100 dark:border-brand-500/20 dark:bg-[#20173D]">
              {(['global', 'school', 'friends'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={cn(
                    'rounded-lg px-3 py-1 text-xs font-bold capitalize transition-all',
                    filter === tab ? 'bg-white text-brand-800 shadow-sm dark:bg-brand-600 dark:text-white' : 'text-slate-500 dark:text-slate-300'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {ranked.map((p, idx) => (
              <div
                key={p.id}
                className={cn(
                  'flex items-center justify-between rounded-2xl border px-4 py-3 transition-all',
                  p.isCurrentUser
                    ? 'border-brand-500 bg-brand-50 shadow-sm ring-2 ring-brand-200 dark:bg-brand-500/20 dark:ring-brand-500/30'
                    : 'border-brand-100 bg-white hover:bg-brand-50/40 dark:border-brand-500/20 dark:bg-[#20173D]/50 dark:hover:bg-[#20173D]'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 text-center font-display text-sm font-extrabold text-brand-700 dark:text-brand-300 shrink-0">
                    {idx + 1}
                  </span>
                  {p.avatarImage ? (
                    <img
                      src={p.avatarImage}
                      alt={p.name}
                      className="h-9 w-9 rounded-full object-cover shrink-0 ring-2 ring-brand-200 dark:ring-brand-500/40"
                    />
                  ) : (
                    <span className="text-2xl shrink-0">{p.avatar}</span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-900 dark:text-brand-50 truncate">{p.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {p.school} • {p.division}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden sm:flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400">
                    <Flame className="h-3.5 w-3.5 fill-orange-500" /> {p.streak}
                  </span>
                  <span className="font-display text-sm font-extrabold text-brand-700 dark:text-brand-300">
                    {p.xp.toLocaleString()} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Live Simulated Duel Modal */}
      <Modal
        open={!!activeTour}
        onClose={() => setActiveTour(null)}
        className="max-w-xl"
      >
        {activeTour && !finished && (
          <div className="space-y-5">
            <div className="flex items-center justify-between pr-8">
              <Badge variant="solid">{activeTour.title}</Badge>
              <Badge variant={timeLeft <= 4 ? 'rose' : 'gold'}>⏱ {timeLeft}s</Badge>
            </div>

            {/* Score Versus Bar */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-brand-50 p-3.5 border border-brand-100 dark:border-brand-500/20 dark:bg-[#20173D]">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-brand-700 dark:text-brand-300">
                  You{' '}
                  {profile.avatarImage ? (
                    <img src={profile.avatarImage} alt={profile.name} className="h-4 w-4 rounded-full object-cover" />
                  ) : (
                    profile.avatar
                  )}
                </p>
                <p className="font-display text-xl font-extrabold text-brand-900 dark:text-brand-50">{myScore}</p>
                <Progress value={Math.min(100, (myScore / 600) * 100)} className="h-1.5 mt-1" />
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400">🤖 RivalBot</p>
                <p className="font-display text-xl font-extrabold text-rose-700 dark:text-rose-300">{rivalScore}</p>
                <Progress
                  value={Math.min(100, (rivalScore / 600) * 100)}
                  className="h-1.5 mt-1"
                  indicatorClassName="bg-rose-500"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-muted-foreground mb-1">
                Question {qIdx + 1} of {activeTour.questions.length}
              </p>
              <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50">
                {activeTour.questions[qIdx].question}
              </h3>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {activeTour.questions[qIdx].options.map((opt, idx) => {
                const isRight = idx === activeTour.questions[qIdx].correctIndex;
                const chosen = picked === idx;
                return (
                  <button
                    key={opt}
                    onClick={() => handleSelect(idx)}
                    className={cn(
                      'flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all',
                      picked === null
                        ? 'border-brand-100 bg-brand-50/40 hover:border-brand-500 hover:bg-brand-50 dark:border-brand-500/25 dark:bg-[#20173D] dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-[#2B1F50]'
                        : isRight
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                          : chosen
                            ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200'
                            : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-500'
                    )}
                  >
                    <span>{opt}</span>
                    {picked !== null && isRight && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />}
                    {picked !== null && chosen && !isRight && <XCircle className="h-4.5 w-4.5 text-rose-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTour && finished && (
          <div className="text-center space-y-4 py-2">
            <div className="text-5xl">{myScore >= rivalScore ? '🏆' : '⚔️'}</div>
            <h2 className="font-display text-3xl font-extrabold text-brand-900 dark:text-brand-50">
              {myScore >= rivalScore ? 'Victory!' : 'Close Battle!'}
            </h2>
            <p className="text-sm text-muted-foreground">
              Final Score: <span className="font-bold text-brand-700 dark:text-brand-300">{myScore}</span> vs RivalBot{' '}
              <span className="font-bold text-rose-600 dark:text-rose-400">{rivalScore}</span>
            </p>
            <Badge variant="gold" className="text-sm px-4 py-1">
              {myScore >= rivalScore
                ? `+${activeTour.prizeXp} XP • +${activeTour.prizeCoins} Coins`
                : `+${Math.round(activeTour.prizeXp * 0.4)} XP Participation`}
            </Badge>
            <div className="pt-2 flex justify-center gap-3">
              <Button variant="gold" onClick={() => startTournament(activeTour)}>
                Rematch
              </Button>
              <Button variant="outline" onClick={() => setActiveTour(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
