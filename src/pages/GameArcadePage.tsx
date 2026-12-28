import { Link } from 'react-router-dom';
import { Gamepad2, Lock, Play, Sparkles, Trophy, Users } from 'lucide-react';
import { GAMES, SUBJECT_META } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const UPCOMING_GAMES = [
  { title: 'Circuit Builder Tycoon', icon: '⚡', tag: 'Physics Sandbox', color: 'from-slate-700 to-indigo-900' },
  { title: 'Word Ninja Duel', icon: '⚔️', tag: 'Real-time Vocab PvP', color: 'from-rose-800 to-purple-900' },
  { title: 'Algo Dungeon Escape', icon: '🏰', tag: 'Graph Pathfinding RPG', color: 'from-emerald-800 to-slate-900' },
];

export function GameArcadePage() {
  const highScores = useAppStore((s) => s.gameHighScores);
  const gamesPlayed = useAppStore((s) => s.gamesPlayed);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* Arcade Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2E1065] via-[#6D28D9] to-[#BE185D] p-6 sm:p-10 text-white shadow-glow">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge variant="glass" className="mb-3">
              <Gamepad2 className="h-3.5 w-3.5 text-amber-300" /> Phaser 3 HTML5 Game Engine
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
              QuestLearn Arcade
            </h1>
            <p className="mt-2 max-w-xl text-sm sm:text-base text-purple-100/95">
              Three real playable 2D educational games embedded directly inside React! Earn XP,
              stack combos, unlock badges, and share your high scores with the community.
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-200">
                Runs Completed
              </p>
              <p className="font-display text-2xl font-extrabold text-amber-300">{gamesPlayed}</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-200">
                Total Best Score
              </p>
              <p className="font-display text-2xl font-extrabold text-emerald-300">
                {Object.values(highScores).reduce((a, b) => a + b, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Playable Games */}
      <div className="grid gap-6 lg:grid-cols-3">
        {GAMES.map((game) => {
          const best = highScores[game.id] || 0;
          return (
            <Card
              key={game.id}
              className="group flex flex-col overflow-hidden border-brand-200 dark:border-brand-500/25 hover:-translate-y-1.5 hover:shadow-2xl"
            >
              <div className={cn('relative bg-gradient-to-br p-6 text-white', game.gradient)}>
                <div className="flex items-center justify-between mb-6">
                  <Badge variant="glass">
                    <Users className="h-3 w-3 text-emerald-300" /> {game.playersOnline} online
                  </Badge>
                  <Badge variant="gold">
                    <Sparkles className="h-3 w-3" /> +{game.maxXpPerRun} XP
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-4xl backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:-rotate-3">
                    {game.badgeIcon}
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                      {SUBJECT_META[game.subject].label} • {game.difficulty}
                    </p>
                    <h2 className="font-display text-xl font-extrabold leading-tight">
                      {game.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">{game.description}</p>

                <div className="rounded-xl bg-brand-50/70 p-3 space-y-1 dark:bg-[#20173D]">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-600 dark:text-brand-300">
                    Controls
                  </p>
                  {game.controls.map((ctrl) => (
                    <p key={ctrl} className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      • {ctrl}
                    </p>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-amber-600 dark:text-amber-400">
                    <Trophy className="h-4 w-4" /> Best: {best}
                  </div>
                  <Link to={`/games/${game.id}`}>
                    <Button variant="default" size="lg">
                      <Play className="h-4 w-4 fill-current" /> Play Game
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Coming Soon Roadmap */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-brand-900 dark:text-brand-50">
          Coming Soon to the Arcade
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {UPCOMING_GAMES.map((ug) => (
            <div
              key={ug.title}
              className={cn(
                'relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white/90 opacity-85',
                ug.color
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{ug.icon}</span>
                <Badge variant="glass">
                  <Lock className="h-3 w-3" /> In Dev
                </Badge>
              </div>
              <h3 className="font-display text-lg font-bold mt-3">{ug.title}</h3>
              <p className="text-xs text-white/75">{ug.tag}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
