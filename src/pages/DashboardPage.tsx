import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Flame,
  Gamepad2,
  Play,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { BADGES, COURSES, DAILY_QUESTS, GAMES, WEEKLY_XP_DATA } from '@/data/mockData';
import { getLevelFromXp, cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AvatarWithFrame } from '@/components/shared/AvatarWithFrame';

export function DashboardPage() {
  const profile = useAppStore((s) => s.profile);
  const completedChapters = useAppStore((s) => s.completedChapters);
  const gamesPlayed = useAppStore((s) => s.gamesPlayed);
  const postsCreated = useAppStore((s) => s.postsCreated);
  const claimedQuests = useAppStore((s) => s.claimedQuests);
  const claimDailyQuest = useAppStore((s) => s.claimDailyQuest);
  const unlockedBadges = useAppStore((s) => s.unlockedBadges);
  const gameHighScores = useAppStore((s) => s.gameHighScores);

  const levelInfo = getLevelFromXp(profile.xp);
  const goalPct = Math.min(100, Math.round((profile.dailyXpEarned / profile.dailyXpGoal) * 100));

  const continueCourse = COURSES.find((c) =>
    c.chapters.some((ch) => !completedChapters.includes(ch.id))
  ) || COURSES[0];

  const questProgress = (type: string) => {
    if (type === 'lessons') return completedChapters.length;
    if (type === 'games') return gamesPlayed;
    if (type === 'posts') return postsCreated;
    return 0;
  };

  const recentBadges = BADGES.filter((b) => unlockedBadges.includes(b.id)).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-byjus-hero p-6 sm:p-8 text-white shadow-glow">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between relative z-10">
          <div className="flex items-center gap-4">
            <AvatarWithFrame
              avatar={profile.avatar}
              image={profile.avatarImage}
              alt={profile.name}
              frame={profile.avatarFrame}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="glass">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  Level {levelInfo.level} • {levelInfo.title}
                </Badge>
                <Badge variant="glass">
                  <Flame className="h-3 w-3 text-orange-300" /> {profile.streak} Day Streak
                </Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                Welcome back, {profile.name.split(' ')[0]}!
              </h1>
              <p className="text-sm text-purple-100/90 mt-1">
                {profile.dailyXpEarned >= profile.dailyXpGoal
                  ? 'Daily goal crushed! Keep climbing the Legend leaderboard.'
                  : `${profile.dailyXpGoal - profile.dailyXpEarned} XP away from hitting today’s daily quest goal!`}
              </p>
            </div>
          </div>

          {/* Daily Goal Mini Card */}
          <div className="w-full md:w-72 rounded-2xl border border-white/20 bg-white/15 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="flex items-center gap-1.5">
                <Target className="h-4 w-4 text-amber-300" /> Daily XP Goal
              </span>
              <span className="text-amber-200">
                {profile.dailyXpEarned} / {profile.dailyXpGoal} XP
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-400 transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-purple-100/90 flex justify-between">
              <span>{goalPct}% complete</span>
              <span>LV Progress: {levelInfo.progress}%</span>
            </p>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total XP Earned', value: profile.xp.toLocaleString(), icon: Sparkles, color: 'text-brand-600 dark:text-brand-300', bg: 'bg-brand-100 dark:bg-brand-500/20' },
          { label: 'Quest Coins', value: profile.coins, icon: Coins, color: 'text-amber-600 dark:text-amber-300', bg: 'bg-amber-100 dark:bg-amber-500/20' },
          { label: 'Chapters Done', value: completedChapters.length, icon: BookOpen, color: 'text-sky-600 dark:text-sky-300', bg: 'bg-sky-100 dark:bg-sky-500/20' },
          { label: 'Badges Unlocked', value: `${unlockedBadges.length}/${BADGES.length}`, icon: Award, color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-500/20' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 flex items-center gap-3.5 hover:-translate-y-0.5 hover:shadow-soft">
            <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl shrink-0', stat.bg)}>
              <stat.icon className={cn('h-6 w-6', stat.color)} />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">{stat.label}</p>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-brand-900 dark:text-brand-50">
                {stat.value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Continue Learning Hero */}
          <Card className="overflow-hidden border-brand-200 dark:border-brand-500/25">
            <div className={cn('bg-gradient-to-r p-6 text-white', continueCourse.gradient)}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <Badge variant="glass">Continue Learning</Badge>
                <span className="text-xs font-bold text-amber-200">+{continueCourse.xpReward} XP Course</span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold">{continueCourse.title}</h2>
                  <p className="mt-1 text-sm text-white/90">{continueCourse.subtitle}</p>
                </div>
                <span className="text-4xl">{continueCourse.icon}</span>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[160px]">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span>Chapter Progress</span>
                    <span>
                      {continueCourse.chapters.filter((ch) => completedChapters.includes(ch.id)).length} /{' '}
                      {continueCourse.chapters.length}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-300"
                      style={{
                        width: `${Math.round(
                          (continueCourse.chapters.filter((ch) => completedChapters.includes(ch.id)).length /
                            continueCourse.chapters.length) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <Link to={`/learn/${continueCourse.id}`}>
                  <Button variant="gold" size="sm">
                    Resume Lesson <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          {/* Weekly XP Activity Chart (Recharts) */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50">
                  Weekly XP Activity
                </h3>
                <p className="text-xs text-muted-foreground">
                  Lessons, quizzes & Phaser arcade runs combined
                </p>
              </div>
              <Badge variant="emerald">↑ 24% vs last week</Badge>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WEEKLY_XP_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis axisLine={false} tickLine={false} fontSize={12} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(139, 92, 246, 0.14)' }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      color: 'hsl(var(--card-foreground))',
                      borderRadius: '14px',
                      border: '1px solid hsl(var(--border))',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Bar dataKey="xp" fill="url(#xpGrad)" radius={[10, 10, 4, 4]} />
                  <defs>
                    <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8135E8" />
                      <stop offset="100%" stopColor="#C084FC" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Quick Play Arcade Strip */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-brand-600 dark:text-brand-300" /> Quick Play Arcade
              </h3>
              <Link to="/games" className="text-xs font-bold text-brand-600 dark:text-brand-300 hover:underline">
                See all →
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {GAMES.map((g) => (
                <Link key={g.id} to={`/games/${g.id}`}>
                  <Card className="group p-4 hover:-translate-y-1 hover:border-brand-300 dark:hover:border-brand-400/50 hover:shadow-soft h-full">
                    <div className={cn('mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-2xl text-white', g.gradient)}>
                      {g.badgeIcon}
                    </div>
                    <h4 className="font-display text-sm font-bold text-brand-900 dark:text-brand-50 leading-tight">
                      {g.title}
                    </h4>
                    <p className="mt-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      Best: {gameHighScores[g.id] || 0} pts
                    </p>
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-300 group-hover:translate-x-0.5 transition-transform">
                      <Play className="h-3 w-3 fill-current" /> Play now
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Daily Quests */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
                <Target className="h-5 w-5 text-amber-500" /> Daily Quests
              </h3>
              <Badge variant="gold">Resets daily</Badge>
            </div>

            <div className="space-y-3">
              {DAILY_QUESTS.map((q) => {
                const current = Math.min(q.target, questProgress(q.type));
                const ready = current >= q.target;
                const claimed = claimedQuests.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={cn(
                      'rounded-2xl border p-3.5 transition-all',
                      claimed
                        ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                        : ready
                          ? 'border-amber-300 bg-amber-50/60 dark:border-amber-500/35 dark:bg-amber-500/10'
                          : 'border-brand-100 bg-brand-50/30 dark:border-brand-500/20 dark:bg-[#20173D]/60'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="text-2xl leading-none">{q.icon}</span>
                        <div>
                          <p className="text-sm font-bold text-brand-900 dark:text-brand-50">{q.title}</p>
                          <p className="text-[11px] text-muted-foreground">{q.description}</p>
                          <p className="mt-1 text-[11px] font-bold text-brand-600 dark:text-brand-300">
                            +{q.rewardXp} XP • +{q.rewardCoins} Coins
                          </p>
                        </div>
                      </div>
                      {claimed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                      ) : ready ? (
                        <Button
                          size="sm"
                          variant="gold"
                          onClick={() => claimDailyQuest(q.id, q.rewardXp, q.rewardCoins)}
                        >
                          Claim
                        </Button>
                      ) : (
                        <Badge variant="outline">
                          {current}/{q.target}
                        </Badge>
                      )}
                    </div>
                    {!claimed && (
                      <Progress value={(current / q.target) * 100} className="mt-2.5 h-1.5" />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Recent Badges */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-brand-600 dark:text-brand-300" /> Recent Badges
              </h3>
              <Link to="/rewards" className="text-xs font-bold text-brand-600 dark:text-brand-300 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {recentBadges.map((b) => (
                <div
                  key={b.id}
                  className={cn(
                    'rounded-2xl bg-gradient-to-br p-3.5 text-white shadow-sm',
                    b.color
                  )}
                >
                  <div className="text-2xl mb-1.5">{b.icon}</div>
                  <p className="text-xs font-extrabold leading-tight">{b.title}</p>
                  <p className="text-[10px] text-white/85 mt-0.5">{b.rarity}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
