import { QuizSessionSummary, UserProgress } from '../models';

export const DATABASE_SCHEMA_VERSION = 1;

export const DB_KEYS = {
  SCHEMA_VERSION: 'phishingly_db_schema_version',
  USER_PROGRESS: 'phishingly_user_progress_v1',
  QUIZ_HISTORY: 'phishingly_quiz_history_v1',
  AUTH_USERS: 'phishingly_auth_users_v1',
  CURRENT_USER: 'phishingly_current_user_v1',
  AUTH_SESSION: 'phishingly_auth_session_v1',
} as const;

export const DEFAULT_USER_PROGRESS: UserProgress = {
  totalXp: 0,
  quizzesCompleted: 0,
  emailsAnalyzed: 0,
  correctAnswers: 0,
  currentStreak: 0,
  bestStreak: 0,
  unlockedBadges: [],
  categoryStats: {},
  recentQuizScores: [],
  themeMode: 'dark',
  hasCompletedOnboarding: false,
};

export interface LocalDatabaseSnapshot {
  schemaVersion: number;
  progress: UserProgress;
  quizHistory: QuizSessionSummary[];
}
