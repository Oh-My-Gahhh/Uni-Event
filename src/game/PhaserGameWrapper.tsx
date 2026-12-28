import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { MathBlasterScene } from './MathBlasterScene';
import { MemoryLabScene } from './MemoryLabScene';
import { QuestJumpScene } from './QuestJumpScene';
import { GameHudState, GameOverPayload } from './types';

interface PhaserGameWrapperProps {
  gameId: 'math-blaster' | 'memory-lab' | 'quest-jump';
  runKey: number;
  onHudUpdate: (hud: GameHudState) => void;
  onGameOver: (payload: GameOverPayload) => void;
}

export function PhaserGameWrapper({
  gameId,
  runKey,
  onHudUpdate,
  onGameOver,
}: PhaserGameWrapperProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef(onHudUpdate);
  const overRef = useRef(onGameOver);

  hudRef.current = onHudUpdate;
  overRef.current = onGameOver;

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    const callbacks = {
      onHudUpdate: (hud: GameHudState) => hudRef.current(hud),
      onGameOver: (payload: GameOverPayload) => overRef.current(payload),
    };

    const scene =
      gameId === 'math-blaster'
        ? new MathBlasterScene(callbacks)
        : gameId === 'memory-lab'
          ? new MemoryLabScene(callbacks)
          : new QuestJumpScene(callbacks);

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 800,
      height: 500,
      backgroundColor: '#13082E',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });

    return () => {
      game.destroy(true);
    };
  }, [gameId, runKey]);

  return (
    <div
      ref={containerRef}
      className="phaser-container w-full aspect-[16/10] overflow-hidden rounded-2xl border-2 border-brand-200 bg-[#13082E] shadow-2xl"
    />
  );
}
