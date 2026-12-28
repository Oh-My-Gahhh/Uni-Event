export interface GameHudState {
  score: number;
  lives: number;
  maxLives: number;
  combo: number;
  level: number;
  prompt?: string;
  feedback?: string;
  moves?: number;
  pairsLeft?: number;
}

export interface GameOverPayload {
  score: number;
  maxCombo: number;
  won: boolean;
  xpEarned: number;
  coinsEarned: number;
  summary: string;
}

export interface GameCallbacks {
  onHudUpdate: (hud: GameHudState) => void;
  onGameOver: (payload: GameOverPayload) => void;
}
