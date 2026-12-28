import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Gamepad2,
  Play,
  Rocket,
  Sparkles,
  Star,
  Trophy,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { GAMES, GRADE_TRACKS, HERO_MINI_QUIZ, LEADERBOARD_DATA, SUBJECT_META } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

export function LandingPage() {
  const gradeTrack = useAppStore((s) => s.profile.gradeTrack);
  const setGradeTrack = useAppStore((s) => s.setGradeTrack);
  const addXpAndCoins = useAppStore((s) => s.addXpAndCoins);
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answeredIds, setAnsweredIds] = useState<string[]>([]);

  const currentQuiz = HERO_MINI_QUIZ[quizIdx];
  const isCorrect = picked === currentQuiz.correctIndex;

  const handleAnswer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === currentQuiz.correctIndex && !answeredIds.includes(currentQuiz.id)) {
      setAnsweredIds((prev) => [...prev, currentQuiz.id]);
      addXpAndCoins(currentQuiz.xp, 10, 'Hero warm-up quiz nailed!');
    }
  };

  const nextQuiz = () => {
    setPicked(null);
    setQuizIdx((prev) => (prev + 1) % HERO_MINI_QUIZ.length);
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* BYJU'S-Inspired Vibrant Hero Section */}
      <section className="relative overflow-hidden bg-byjus-hero text-white">
        {/* Decorative floating shapes */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
          <div className="space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-bold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Next-Gen Gamified Learning • Real Phaser 2D Games</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              Don’t Just Study.{' '}
              <span className="text-gradient-gold">Play, Compete</span> & Master Every Concept.
            </h1>

            <p className="max-w-xl text-base text-purple-100/95 sm:text-lg leading-relaxed">
              QuestLearn transforms learning into an adventure — with interactive visual labs,
              real HTML5 2D educational games, live quiz arenas, XP streaks, and a thriving learner
              community.
            </p>

            {/* Grade Selector Pills (BYJU'S signature touch) */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-200/90">
                Choose Your Learning Track
              </p>
              <div className="flex flex-wrap gap-2">
                {GRADE_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    onClick={() => setGradeTrack(track.id)}
                    className={cn(
                      'rounded-2xl border px-3.5 py-2 text-left transition-all duration-150',
                      gradeTrack === track.id
                        ? 'border-amber-300 bg-amber-400 text-brand-900 shadow-gold scale-[1.02]'
                        : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                    )}
                  >
                    <div className="text-xs font-extrabold">{track.label}</div>
                    <div className="text-[10px] opacity-80">{track.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/dashboard">
                <Button size="xl" variant="gold">
                  <Rocket className="h-5 w-5" />
                  Launch My Dashboard
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/games/math-blaster">
                <Button size="xl" variant="glass">
                  <Gamepad2 className="h-5 w-5 text-amber-300" />
                  Play Phaser Arcade
                </Button>
              </Link>
            </div>

            {/* Quick Social Proof Row */}
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-semibold text-purple-100/90">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                <span>4.9/5 Student Rating</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-sky-300" />
                <span>48,000+ Active Learners</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-orange-300" />
                <span>1.2M+ Games Played</span>
              </div>
            </div>
          </div>

          {/* Interactive Mini-Quiz Preview Card right in Hero! */}
          <div className="relative z-10 animate-float-slow">
            <div className="rounded-3xl border border-white/30 bg-white p-5 sm:p-6 text-foreground shadow-2xl dark:border-brand-500/30 dark:bg-[#17102E]">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="solid">
                  <Zap className="h-3 w-3" /> Try Instant Quiz
                </Badge>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-300">+{currentQuiz.xp} XP</span>
              </div>

              <h3 className="font-display text-base sm:text-lg font-extrabold text-brand-900 dark:text-brand-50 leading-snug mb-4">
                {currentQuiz.question}
              </h3>

              <div className="space-y-2.5">
                {currentQuiz.options.map((opt, i) => {
                  const chosen = picked === i;
                  const right = i === currentQuiz.correctIndex;
                  return (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(i)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all',
                        picked === null
                          ? 'border-brand-100 bg-brand-50/40 hover:border-brand-400 hover:bg-brand-50 dark:border-brand-500/25 dark:bg-[#20173D] dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-[#2B1F50]'
                          : right
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                            : chosen
                              ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200'
                              : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-500'
                      )}
                    >
                      <span>{opt}</span>
                      {picked !== null && right && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />}
                      {picked !== null && chosen && !right && <XCircle className="h-4.5 w-4.5 text-rose-500" />}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="mt-4 rounded-2xl bg-brand-50 p-3.5 text-xs leading-relaxed text-brand-900 dark:bg-brand-500/15 dark:text-brand-100 animate-pop-in">
                  <p className="font-bold mb-1">
                    {isCorrect ? '🎉 Spot on! XP added to your profile!' : '💡 Great try — here’s the insight:'}
                  </p>
                  <p className="text-brand-800/90 dark:text-brand-200/90">{currentQuiz.explanation}</p>
                  <Button size="sm" variant="default" onClick={nextQuiz} className="mt-3">
                    Next Brain Teaser <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Subject Explorer Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="default" className="mb-3">Visual Concept Mastery</Badge>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-900 dark:text-brand-50">
            Explore Interactive Worlds
          </h2>
          <p className="mt-2 text-muted-foreground">
            Slide graphs, poke inside atoms, step through algorithms, and earn rewards at every turn.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(SUBJECT_META).map(([key, meta]) => (
            <Link key={key} to={`/learn?subject=${key}`}>
              <Card className="group p-5 text-center hover:-translate-y-1.5 hover:shadow-soft hover:border-brand-300">
                <div className={cn('mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl transition-transform group-hover:scale-110 group-hover:rotate-3', meta.bg)}>
                  {meta.icon}
                </div>
                <h3 className="font-display text-sm font-bold text-brand-900 dark:text-brand-50">{meta.label}</h3>
                <p className="mt-1 text-xs text-muted-foreground">Interactive Labs</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Phaser Game Arcade Showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Badge variant="gold" className="mb-2">
              <Gamepad2 className="h-3.5 w-3.5" /> Powered by Phaser 3 Engine
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-900 dark:text-brand-50">
              Real Browser Games That Teach
            </h2>
          </div>
          <Link to="/games">
            <Button variant="outline">
              Visit Full Arcade <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {GAMES.map((game) => (
            <div
              key={game.id}
              className={cn(
                'group relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-soft transition-all duration-200 hover:-translate-y-1.5 hover:shadow-2xl',
                game.gradient
              )}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur-sm transition-transform group-hover:scale-110">
                  {game.badgeIcon}
                </span>
                <Badge variant="glass">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  {game.playersOnline} playing
                </Badge>
              </div>
              <h3 className="font-display text-xl font-extrabold">{game.title}</h3>
              <p className="mt-1 text-sm font-semibold text-white/90">{game.tagline}</p>
              <p className="mt-3 text-xs text-white/80 leading-relaxed">{game.description}</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs font-bold text-amber-200">Up to +{game.maxXpPerRun} XP</span>
                <Link to={`/games/${game.id}`}>
                  <Button size="sm" variant="gold">
                    <Play className="h-3.5 w-3.5 fill-current" /> Play Now
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Community & Leaderboard Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="bg-card-mesh p-6 sm:p-8">
            <div className="flex items-center justify-between mb-5">
              <div>
                <Badge variant="rose" className="mb-2">
                  <Trophy className="h-3.5 w-3.5" /> Weekly Legends
                </Badge>
                <h3 className="font-display text-2xl font-extrabold text-brand-900 dark:text-brand-50">
                  Climb the Leaderboard
                </h3>
              </div>
              <Link to="/compete">
                <Button size="sm" variant="secondary">Arena</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {LEADERBOARD_DATA.slice(0, 4).map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl border border-brand-100 bg-white px-4 py-3 dark:border-brand-500/20 dark:bg-[#20173D]/70"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center font-display text-sm font-extrabold text-brand-600 dark:text-brand-300">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </span>
                    <span className="text-2xl">{p.avatar}</span>
                    <div>
                      <p className="text-sm font-bold text-brand-900 dark:text-brand-50">{p.name}</p>
                      <p className="text-[11px] text-muted-foreground">{p.school}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-brand-700 dark:text-brand-300">{p.xp.toLocaleString()} XP</p>
                    <p className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">🔥 {p.streak}d</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-fuchsia-700 p-6 sm:p-8 text-white shadow-glow">
            <div>
              <Badge variant="glass" className="mb-3">How QuestLearn Works</Badge>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                One Product. Learn → Play → Flex → Grow.
              </h3>
              <div className="mt-6 space-y-4">
                {[
                  { n: '01', t: 'Visual Chapters', d: 'Grasp tough formulas & code with hands-on interactive sliders.' },
                  { n: '02', t: 'Phaser Arcade Practice', d: 'Lock concepts into memory inside real 2D space shooters & runners.' },
                  { n: '03', t: 'Compete & Share Wins', d: 'Battle live tournaments and share achievement cards with squads.' },
                ].map((s) => (
                  <div key={s.n} className="flex items-start gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-xs font-extrabold text-brand-900">
                      {s.n}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm">{s.t}</h4>
                      <p className="text-xs text-purple-100/90 mt-0.5">{s.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/learn">
                <Button variant="gold" size="lg">Browse Courses</Button>
              </Link>
              <Link to="/community">
                <Button variant="glass" size="lg">Meet Community</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
