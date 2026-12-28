export type GradeTrack = '6-8' | '9-10' | '11-12' | 'pro';

export type SubjectKey = 'math' | 'science' | 'coding' | 'english' | 'world';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xp: number;
}

export interface LessonChapter {
  id: string;
  title: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  visualType: 'quadratic' | 'atom' | 'binary-search' | 'ecosystem' | 'story-arc' | 'circuit' | 'trig' | 'default';
  formulaOrSnippet?: string;
  funFact: string;
  quiz: QuizQuestion;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  subject: SubjectKey;
  gradeTracks: GradeTrack[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  xpReward: number;
  coinsReward: number;
  rating: number;
  learners: number;
  gradient: string;
  icon: string;
  recommendedGameId: string;
  chapters: LessonChapter[];
}

export interface GameMeta {
  id: 'math-blaster' | 'memory-lab' | 'quest-jump';
  title: string;
  tagline: string;
  description: string;
  subject: SubjectKey;
  difficulty: 'Adaptive' | 'Easy → Hard' | 'Fast Paced';
  maxXpPerRun: number;
  coinsPerRun: number;
  controls: string[];
  gradient: string;
  accentColor: string;
  badgeIcon: string;
  playersOnline: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xpBonus: number;
  color: string;
  requirementText: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: 'frame' | 'boost' | 'title' | 'theme';
  price: number;
  icon: string;
  accent: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  avatarImage?: string;
  grade: string;
  xp: number;
  streak: number;
  division: 'Legend' | 'Diamond' | 'Gold' | 'Silver';
  school: string;
  change: number;
  isCurrentUser?: boolean;
}

export interface Tournament {
  id: string;
  title: string;
  subject: SubjectKey;
  status: 'Live Now' | 'Starting Soon' | 'Weekend Cup';
  participants: number;
  prizeCoins: number;
  prizeXp: number;
  endsIn: string;
  gradient: string;
  questions: QuizQuestion[];
}

export interface PostComment {
  id: string;
  author: string;
  avatar: string;
  avatarImage?: string;
  content: string;
  createdAt: number;
}

export interface CommunityPost {
  id: string;
  author: string;
  authorAvatar: string;
  authorAvatarImage?: string;
  authorBadge: string;
  grade: string;
  category: 'Achievement' | 'Q&A' | 'Study Tip' | 'Showcase';
  title: string;
  content: string;
  tags: string[];
  likes: number;
  likedByMe?: boolean;
  bookmarked?: boolean;
  createdAt: number;
  comments: PostComment[];
  achievementCard?: {
    icon: string;
    label: string;
    metric: string;
    gradient: string;
  };
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardXp: number;
  rewardCoins: number;
  icon: string;
  type: 'lessons' | 'games' | 'posts' | 'quizzes';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: number;
  read: boolean;
  icon: string;
  tone: 'xp' | 'badge' | 'social' | 'challenge';
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'xp' | 'info' | 'warning';
}

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  avatarImage?: string;
  avatarFrame: string;
  gradeTrack: GradeTrack;
  activeTitle: string;
  xp: number;
  coins: number;
  streak: number;
  dailyXpGoal: number;
  dailyXpEarned: number;
  streakFreezes: number;
}
