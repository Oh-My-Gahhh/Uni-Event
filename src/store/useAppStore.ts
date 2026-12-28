import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BADGES, INITIAL_POSTS } from '@/data/mockData';
import {
  CommunityPost,
  GradeTrack,
  NotificationItem,
  ToastItem,
  UserProfile,
} from '@/types';

interface AppState {
  profile: UserProfile;
  completedChapters: string[];
  bookmarkedCourses: string[];
  gameHighScores: Record<string, number>;
  gamesPlayed: number;
  tournamentsWon: number;
  postsCreated: number;
  unlockedBadges: string[];
  ownedItems: string[];
  claimedQuests: string[];
  posts: CommunityPost[];
  notifications: NotificationItem[];
  toasts: ToastItem[];
  confettiTrigger: number;
  joinedSquads: string[];

  // Actions
  setGradeTrack: (grade: GradeTrack) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addXpAndCoins: (xp: number, coins: number, reason?: string) => void;
  completeChapter: (courseId: string, chapterId: string, xp: number, coins: number) => void;
  toggleBookmarkCourse: (courseId: string) => void;
  recordGameResult: (gameId: string, score: number, xpEarned: number, coinsEarned: number) => void;
  recordTournamentResult: (won: boolean, xpEarned: number, coinsEarned: number) => void;
  unlockBadge: (badgeId: string) => void;
  buyShopItem: (itemId: string, price: number, category: string, name: string) => boolean;
  claimDailyQuest: (questId: string, xp: number, coins: number) => void;
  addPost: (
    post: Omit<CommunityPost, 'id' | 'likes' | 'comments' | 'createdAt' | 'author' | 'authorAvatar' | 'authorBadge' | 'grade'>
  ) => void;
  toggleLikePost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  toggleJoinSquad: (squadId: string) => void;
  markAllNotificationsRead: () => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  fireConfetti: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Kumar',
  handle: '@alex_quests',
  bio: 'Visual learner, speed-math fan, and aspiring game developer 🚀',
  avatar: '🚀',
  avatarFrame: 'default',
  gradeTrack: '9-10',
  activeTitle: 'Quiz Challenger',
  xp: 2340,
  coins: 360,
  streak: 7,
  dailyXpGoal: 300,
  dailyXpEarned: 165,
  streakFreezes: 1,
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: '7-Day Streak Unlocked!',
    message: 'Your flame earned +250 XP bonus. Keep it roaring today!',
    time: Date.now() - 1000 * 60 * 40,
    read: false,
    icon: '🔥',
    tone: 'badge',
  },
  {
    id: 'n2',
    title: 'Speed Math Blitz is Live',
    message: '1,248 learners are competing right now for 150 Quest Coins.',
    time: Date.now() - 1000 * 60 * 120,
    read: false,
    icon: '🏆',
    tone: 'challenge',
  },
  {
    id: 'n3',
    title: 'Diya replied in Community',
    message: 'Your tip on Visual Algebra got 12 new upvotes.',
    time: Date.now() - 1000 * 60 * 240,
    read: true,
    icon: '💬',
    tone: 'social',
  },
];

const uid = () => Math.random().toString(36).slice(2, 10);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: DEFAULT_PROFILE,
      completedChapters: ['quad-1', 'atom-1'],
      bookmarkedCourses: ['visual-quadratics', 'algorithms-unlocked'],
      gameHighScores: {
        'math-blaster': 240,
        'memory-lab': 180,
        'quest-jump': 150,
      },
      gamesPlayed: 4,
      tournamentsWon: 1,
      postsCreated: 0,
      unlockedBadges: ['first-spark', 'arcade-rookie', 'streak-7'],
      ownedItems: ['streak-freeze'],
      claimedQuests: [],
      posts: INITIAL_POSTS,
      notifications: INITIAL_NOTIFICATIONS,
      toasts: [],
      confettiTrigger: 0,
      joinedSquads: ['sq1'],

      setGradeTrack: (gradeTrack) => {
        set((s) => ({ profile: { ...s.profile, gradeTrack } }));
      },

      updateProfile: (patch) => {
        set((s) => ({ profile: { ...s.profile, ...patch } }));
        get().pushToast({ title: 'Profile updated!', tone: 'success' });
      },

      addXpAndCoins: (xp, coins, reason) => {
        const prevLevel = Math.floor(get().profile.xp / 500) + 1;
        set((s) => ({
          profile: {
            ...s.profile,
            xp: s.profile.xp + xp,
            coins: s.profile.coins + coins,
            dailyXpEarned: s.profile.dailyXpEarned + xp,
          },
        }));
        const nextLevel = Math.floor(get().profile.xp / 500) + 1;
        if (nextLevel > prevLevel) {
          get().fireConfetti();
          get().pushToast({
            title: `🎉 Level Up! You're now Level ${nextLevel}!`,
            description: 'Awesome momentum — keep conquering!',
            tone: 'xp',
          });
          set((s) => ({
            notifications: [
              {
                id: uid(),
                title: `Reached Level ${nextLevel}!`,
                message: `Your XP crossed ${nextLevel * 500 - 500}. New prestige unlocked!`,
                time: Date.now(),
                read: false,
                icon: '⬆️',
                tone: 'xp',
              },
              ...s.notifications,
            ],
          }));
        } else if (reason) {
          get().pushToast({
            title: `+${xp} XP • +${coins} Coins`,
            description: reason,
            tone: 'xp',
          });
        }
      },

      completeChapter: (courseId, chapterId, xp, coins) => {
        const state = get();
        if (state.completedChapters.includes(chapterId)) {
          get().pushToast({ title: 'Chapter already completed!', description: 'Great revision session.', tone: 'info' });
          return;
        }
        set((s) => ({ completedChapters: [...s.completedChapters, chapterId] }));
        get().addXpAndCoins(xp, coins, 'Completed interactive chapter!');
        get().fireConfetti();
        if (!get().unlockedBadges.includes('first-spark')) {
          get().unlockBadge('first-spark');
        }
        void courseId;
      },

      toggleBookmarkCourse: (courseId) => {
        const exists = get().bookmarkedCourses.includes(courseId);
        set((s) => ({
          bookmarkedCourses: exists
            ? s.bookmarkedCourses.filter((id) => id !== courseId)
            : [...s.bookmarkedCourses, courseId],
        }));
        get().pushToast({
          title: exists ? 'Removed from bookmarks' : 'Saved to your shelf!',
          tone: 'info',
        });
      },

      recordGameResult: (gameId, score, xpEarned, coinsEarned) => {
        const prevBest = get().gameHighScores[gameId] || 0;
        const isNewBest = score > prevBest;
        set((s) => ({
          gamesPlayed: s.gamesPlayed + 1,
          gameHighScores: {
            ...s.gameHighScores,
            [gameId]: Math.max(prevBest, score),
          },
        }));
        get().addXpAndCoins(
          xpEarned,
          coinsEarned,
          isNewBest ? `New high score: ${score}!` : `Finished run with ${score} pts`
        );
        if (isNewBest && score > 0) {
          get().fireConfetti();
        }
        if (!get().unlockedBadges.includes('arcade-rookie')) get().unlockBadge('arcade-rookie');
        if (gameId === 'math-blaster' && score >= 250) get().unlockBadge('math-ace');
        if (gameId === 'memory-lab' && score >= 120) get().unlockBadge('memory-genius');
        if (gameId === 'quest-jump' && score >= 200) get().unlockBadge('sky-jumper');
      },

      recordTournamentResult: (won, xpEarned, coinsEarned) => {
        set((s) => ({ tournamentsWon: won ? s.tournamentsWon + 1 : s.tournamentsWon }));
        get().addXpAndCoins(xpEarned, coinsEarned, won ? 'Tournament Victory!' : 'Tournament Completed!');
        if (won) {
          get().fireConfetti();
          get().unlockBadge('arena-victor');
        }
      },

      unlockBadge: (badgeId) => {
        if (get().unlockedBadges.includes(badgeId)) return;
        const badge = BADGES.find((b) => b.id === badgeId);
        if (!badge) return;
        set((s) => ({
          unlockedBadges: [...s.unlockedBadges, badgeId],
          profile: { ...s.profile, xp: s.profile.xp + badge.xpBonus },
          notifications: [
            {
              id: uid(),
              title: `Badge Unlocked: ${badge.title}`,
              message: `${badge.icon} ${badge.description} (+${badge.xpBonus} XP)`,
              time: Date.now(),
              read: false,
              icon: badge.icon,
              tone: 'badge',
            },
            ...s.notifications,
          ],
        }));
        get().pushToast({
          title: `Badge Unlocked: ${badge.title} ${badge.icon}`,
          description: `+${badge.xpBonus} bonus XP added!`,
          tone: 'success',
        });
        get().fireConfetti();
      },

      buyShopItem: (itemId, price, category, name) => {
        const state = get();
        if (category !== 'boost' && state.ownedItems.includes(itemId)) {
          // Equip item
          if (category === 'frame') {
            set((s) => ({ profile: { ...s.profile, avatarFrame: itemId } }));
            get().pushToast({ title: `Equipped ${name}!`, tone: 'success' });
          } else if (category === 'title') {
            set((s) => ({ profile: { ...s.profile, activeTitle: name.replace(/["]/g, '').replace(' Title', '') } }));
            get().pushToast({ title: `Title changed to ${name}!`, tone: 'success' });
          }
          return true;
        }
        if (state.profile.coins < price) {
          get().pushToast({
            title: 'Not enough Quest Coins',
            description: 'Complete lessons or play games to earn more!',
            tone: 'warning',
          });
          return false;
        }
        set((s) => ({
          profile: {
            ...s.profile,
            coins: s.profile.coins - price,
            streakFreezes: category === 'boost' ? s.profile.streakFreezes + 1 : s.profile.streakFreezes,
            avatarFrame: category === 'frame' ? itemId : s.profile.avatarFrame,
            activeTitle:
              category === 'title' ? name.replace(/["]/g, '').replace(' Title', '') : s.profile.activeTitle,
          },
          ownedItems: s.ownedItems.includes(itemId) ? s.ownedItems : [...s.ownedItems, itemId],
        }));
        get().fireConfetti();
        get().pushToast({ title: `Unlocked ${name}!`, description: `Spent ${price} Quest Coins`, tone: 'success' });
        return true;
      },

      claimDailyQuest: (questId, xp, coins) => {
        if (get().claimedQuests.includes(questId)) return;
        set((s) => ({ claimedQuests: [...s.claimedQuests, questId] }));
        get().addXpAndCoins(xp, coins, 'Daily quest claimed!');
        get().fireConfetti();
      },

      addPost: (draft) => {
        const { profile } = get();
        const gradeMap: Record<GradeTrack, string> = {
          '6-8': 'Grade 6–8',
          '9-10': 'Grade 9–10',
          '11-12': 'Grade 11–12',
          pro: 'College & Pro',
        };
        const externalAvatarUrl =
          profile.avatarImage && /^https?:\/\//i.test(profile.avatarImage)
            ? profile.avatarImage
            : undefined;
        const newPost: CommunityPost = {
          ...draft,
          id: `post-${uid()}`,
          author: profile.name,
          authorAvatar: profile.avatar,
          authorAvatarImage: externalAvatarUrl,
          authorBadge: profile.activeTitle,
          grade: gradeMap[profile.gradeTrack],
          likes: 1,
          likedByMe: true,
          comments: [],
          createdAt: Date.now(),
        };
        set((s) => ({
          posts: [newPost, ...s.posts],
          postsCreated: s.postsCreated + 1,
        }));
        get().addXpAndCoins(25, 10, 'Shared with the QuestLearn community!');
        if (!get().unlockedBadges.includes('community-voice')) {
          get().unlockBadge('community-voice');
        }
      },

      toggleLikePost: (postId) => {
        set((s) => ({
          posts: s.posts.map((p) => {
            if (p.id !== postId) return p;
            const nextLiked = !p.likedByMe;
            return { ...p, likedByMe: nextLiked, likes: p.likes + (nextLiked ? 1 : -1) };
          }),
        }));
      },

      toggleBookmarkPost: (postId) => {
        set((s) => ({
          posts: s.posts.map((p) => (p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p)),
        }));
      },

      addComment: (postId, content) => {
        const { profile } = get();
        const externalAvatarUrl =
          profile.avatarImage && /^https?:\/\//i.test(profile.avatarImage)
            ? profile.avatarImage
            : undefined;
        set((s) => ({
          posts: s.posts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  comments: [
                    ...p.comments,
                    {
                      id: uid(),
                      author: profile.name,
                      avatar: profile.avatar,
                      avatarImage: externalAvatarUrl,
                      content,
                      createdAt: Date.now(),
                    },
                  ],
                }
              : p
          ),
        }));
        get().pushToast({ title: 'Comment posted!', tone: 'success' });
      },

      toggleJoinSquad: (squadId) => {
        const joined = get().joinedSquads.includes(squadId);
        set((s) => ({
          joinedSquads: joined
            ? s.joinedSquads.filter((id) => id !== squadId)
            : [...s.joinedSquads, squadId],
        }));
        get().pushToast({
          title: joined ? 'Left study squad' : 'Joined study squad!',
          tone: 'info',
        });
      },

      markAllNotificationsRead: () => {
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      pushToast: (toast) => {
        const id = uid();
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3600);
      },

      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },

      fireConfetti: () => {
        set((s) => ({ confettiTrigger: s.confettiTrigger + 1 }));
      },
    }),
    {
      name: 'questlearn-state-v1',
      partialize: (s) => ({
        profile: s.profile,
        completedChapters: s.completedChapters,
        bookmarkedCourses: s.bookmarkedCourses,
        gameHighScores: s.gameHighScores,
        gamesPlayed: s.gamesPlayed,
        tournamentsWon: s.tournamentsWon,
        postsCreated: s.postsCreated,
        unlockedBadges: s.unlockedBadges,
        ownedItems: s.ownedItems,
        claimedQuests: s.claimedQuests,
        posts: s.posts,
        notifications: s.notifications,
        joinedSquads: s.joinedSquads,
      }),
    }
  )
);
