import { useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Coins,
  Flame,
  Heart,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { GAMES } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { PhaserGameWrapper } from '@/game/PhaserGameWrapper';
import { GameHudState, GameOverPayload } from '@/game/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

export function GamePlayPage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const game = GAMES.find((g) => g.id === gameId) || GAMES[0];

  const highScores = useAppStore((s) => s.gameHighScores);
  const recordGameResult = useAppStore((s) => s.recordGameResult);
  const addPost = useAppStore((s) => s.addPost);

  const [runKey, setRunKey] = useState(0);
  const [hud, setHud] = useState<GameHudState>({
    score: 0,
    lives: 3,
    maxLives: 3,
    combo: 0,
    level: 1,
    feedback: 'Get ready!',
  });
  const [gameOver, setGameOver] = useState<GameOverPayload | null>(null);
  const [shared, setShared] = useState(false);

  const handleHudUpdate = useCallback((next: GameHudState) => {
    setHud(next);
  }, []);

  const handleGameOver = useCallback(
    (payload: GameOverPayload) => {
      setGameOver(payload);
      setShared(false);
      recordGameResult(game.id, payload.score, payload.xpEarned, payload.coinsEarned);
    },
    [game.id, recordGameResult]
  );

  const restart = () => {
    setGameOver(null);
    setShared(false);
    setHud({ score: 0, lives: 3, maxLives: 3, combo: 0, level: 1, feedback: 'Go!' });
    setRunKey((k) => k + 1);
  };

  const shareScore = () => {
    if (!gameOver || shared) return;
    setShared(true);
    addPost({
      category: 'Achievement',
      title: `Scored ${gameOver.score} pts in ${game.title}! ${game.badgeIcon}`,
      content: `${gameOver.summary} Who thinks they can beat my run? Jump into the Arcade and test your skills!`,
      tags: ['ArcadeScore', game.id.replace('-', ''), 'QuestLearn'],
      achievementCard: {
        icon: game.badgeIcon,
        label: game.title,
        metric: `${gameOver.score} PTS • ${gameOver.maxCombo}× Max Combo`,
        gradient: game.gradient,
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/games">
            <Button size="sm" variant="outline">
              <ArrowLeft className="h-4 w-4" /> Arcade
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
              <span>{game.badgeIcon}</span> {game.title}
            </h1>
            <p className="text-xs text-muted-foreground">{game.tagline}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="gold">
            <Trophy className="h-3.5 w-3.5" /> Best: {highScores[game.id] || 0}
          </Badge>
          <Button size="sm" variant="secondary" onClick={restart}>
            <RotateCcw className="h-4 w-4" /> Restart
          </Button>
        </div>
      </div>

      {/* Live React HUD synced from Phaser */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground">Score</span>
          <span className="font-display text-xl font-extrabold text-brand-700 dark:text-brand-300">{hud.score}</span>
        </Card>
        <Card className="px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground">Combo</span>
          <span className="font-display text-xl font-extrabold text-orange-600 flex items-center gap-1">
            <Flame className="h-4 w-4 fill-orange-500" /> {hud.combo}×
          </span>
        </Card>
        <Card className="px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground">
            {game.id === 'memory-lab' ? 'Pairs Left' : 'Shields'}
          </span>
          {game.id === 'memory-lab' ? (
            <span className="font-display text-xl font-extrabold text-emerald-600">
              {hud.pairsLeft ?? 6}
            </span>
          ) : (
            <div className="flex items-center gap-1">
              {Array.from({ length: hud.maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={cn(
                    'h-4.5 w-4.5 transition-all',
                    i < hud.lives ? 'fill-rose-500 text-rose-500' : 'text-slate-200'
                  )}
                />
              ))}
            </div>
          )}
        </Card>
        <Card className="px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground">
            {game.id === 'memory-lab' ? 'Moves' : 'Wave'}
          </span>
          <span className="font-display text-xl font-extrabold text-sky-600">
            {game.id === 'memory-lab' ? hud.moves ?? 0 : hud.level}
          </span>
        </Card>
      </div>

      {/* Phaser Canvas Container */}
      <div className="relative">
        <PhaserGameWrapper
          gameId={game.id}
          runKey={runKey}
          onHudUpdate={handleHudUpdate}
          onGameOver={handleGameOver}
        />
        {hud.feedback && !gameOver && (
          <div className="mt-3 flex items-center justify-between rounded-2xl border border-brand-100 bg-white px-4 py-2.5 text-xs font-semibold text-brand-800 shadow-sm dark:border-brand-500/20 dark:bg-[#17102E] dark:text-brand-200">
            <span>🎮 {hud.feedback}</span>
            <span className="text-muted-foreground hidden sm:inline">
              {game.controls[0]}
            </span>
          </div>
        )}
      </div>

      {/* Game Over / Victory Reward Modal */}
      <Modal open={!!gameOver} onClose={restart} className="text-center">
        {gameOver && (
          <div className="space-y-5">
            <div className={cn('mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br text-4xl text-white shadow-lg', game.gradient)}>
              {gameOver.won ? '🏆' : game.badgeIcon}
            </div>
            <div>
              <Badge variant={gameOver.won ? 'gold' : 'default'} className="mb-2">
                {gameOver.won ? 'Awesome Victory!' : 'Great Run!'}
              </Badge>
              <h2 className="font-display text-3xl font-extrabold text-brand-900 dark:text-brand-50">
                {gameOver.score} Points
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{gameOver.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-brand-50 border border-brand-200 p-3.5 dark:bg-brand-500/15 dark:border-brand-500/30">
                <Sparkles className="mx-auto h-5 w-5 text-brand-600 dark:text-brand-300 mb-1" />
                <p className="font-display text-xl font-extrabold text-brand-800 dark:text-brand-100">
                  +{gameOver.xpEarned} XP
                </p>
                <p className="text-[11px] text-muted-foreground">Added to Level</p>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 dark:bg-amber-500/15 dark:border-amber-500/30">
                <Coins className="mx-auto h-5 w-5 text-amber-600 dark:text-amber-300 mb-1" />
                <p className="font-display text-xl font-extrabold text-amber-800 dark:text-amber-100">
                  +{gameOver.coinsEarned}
                </p>
                <p className="text-[11px] text-muted-foreground">Quest Coins</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
              <Button variant="gold" size="lg" onClick={restart}>
                <RotateCcw className="h-4 w-4" /> Play Again
              </Button>
              <Button
                variant={shared ? 'emerald' : 'default'}
                size="lg"
                onClick={shareScore}
                disabled={shared}
              >
                <Share2 className="h-4 w-4" /> {shared ? 'Shared!' : 'Share to Community'}
              </Button>
            </div>
            {shared && (
              <button
                onClick={() => navigate('/community')}
                className="text-xs font-bold text-brand-600 dark:text-brand-300 hover:underline"
              >
                View your achievement post in Community →
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
