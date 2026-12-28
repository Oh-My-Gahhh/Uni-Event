import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getLevelFromXp(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  const levelSize = 500;
  const level = Math.floor(xp / levelSize) + 1;
  const currentLevelXp = xp % levelSize;
  const progress = Math.min(100, Math.round((currentLevelXp / levelSize) * 100));

  const titles = [
    'Curious Explorer',
    'Spark Apprentice',
    'Quiz Challenger',
    'Concept Builder',
    'Puzzle Tactician',
    'Streak Guardian',
    'Arena Champion',
    'Knowledge Architect',
    'Grandmaster Scholar',
    'QuestLearn Legend',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];

  return { level, title, currentLevelXp, nextLevelXp: levelSize, progress };
}

export function formatNumber(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  }
  return n.toLocaleString();
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Math.max(0, Date.now() - timestamp);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
