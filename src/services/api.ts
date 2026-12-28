import { COURSES, GAMES, LEADERBOARD_DATA, TOURNAMENTS } from '@/data/mockData';
import { Course, GameMeta, LeaderboardEntry, Tournament } from '@/types';

/**
 * Simulated async API service backing TanStack Query.
 * Ready to swap directly with Node.js + Express + Prisma + MySQL endpoints later.
 */
const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  async fetchCourses(): Promise<Course[]> {
    await delay(100);
    return COURSES;
  },

  async fetchCourseById(id: string): Promise<Course | undefined> {
    await delay(80);
    return COURSES.find((c) => c.id === id);
  },

  async fetchGames(): Promise<GameMeta[]> {
    await delay(80);
    return GAMES;
  },

  async fetchLeaderboard(): Promise<LeaderboardEntry[]> {
    await delay(120);
    return LEADERBOARD_DATA;
  },

  async fetchTournaments(): Promise<Tournament[]> {
    await delay(100);
    return TOURNAMENTS;
  },
};
