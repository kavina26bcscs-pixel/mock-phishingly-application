import { Difficulty, DifficultyFilter, PhishingCategory } from './email';

export interface AnswerRecord {
  emailId: string;
  subject?: string;
  selectedOptionLabel?: string;
  correctOptionLabel?: string;
  explanation?: string;
  category: PhishingCategory;
  difficulty: Difficulty;
  isPhishing: boolean;
  userGuessedPhishing: boolean;
  isCorrect: boolean;
  inspectedClueCount: number;
  xpEarned: number;
}

export interface CategoryStat {
  attempted: number;
  correct: number;
}

export interface QuizSessionSummary {
  id: string;
  dateIso: string;
  difficulty: DifficultyFilter;
  correctCount: number;
  totalCount: number;
  xpEarned: number;
}

export interface UserProgress {
  totalXp: number;
  quizzesCompleted: number;
  emailsAnalyzed: number;
  correctAnswers: number;
  currentStreak: number;
  bestStreak: number;
  unlockedBadges: string[];
  categoryStats: Record<string, CategoryStat>;
  recentQuizScores: QuizSessionSummary[];
  themeMode: 'dark' | 'light';
  hasCompletedOnboarding: boolean;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface TacticsGuideItem {
  id: string;
  category: PhishingCategory;
  severity: 'High' | 'Critical' | 'Moderate';
  summary: string;
  howAttackersDoIt: string;
  realExample: string;
  howToSpotIt: string[];
}

export interface CyberTipItem {
  id: string;
  title: string;
  category: string;
  guidance: string;
  actionStep: string;
  icon: string;
}

export interface SecurityRank {
  title: string;
  nextRankTitle: string | null;
  minXp: number;
  nextXp: number;
  progressRatio: number;
}
