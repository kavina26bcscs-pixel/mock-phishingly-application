import { QuizSessionSummary, UserProgress } from '../models';

export const DATABASE_NAME = 'phishingly.db';
export const DATABASE_SCHEMA_VERSION = 2;

export const DB_KEYS = {
  SCHEMA_VERSION: 'phishingly_db_schema_version',
  USER_PROGRESS: 'phishingly_user_progress_v1',
  QUIZ_HISTORY: 'phishingly_quiz_history_v1',
  AUTH_USERS: 'phishingly_auth_users_v1',
  CURRENT_USER: 'phishingly_current_user_v1',
  AUTH_SESSION: 'phishingly_auth_session_v1',
} as const;

export const SECURE_STORE_KEYS = {
  AUTH_SESSION: 'phishingly_secure_session_v1',
} as const;

export const SQLITE_CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    recovery_question TEXT,
    recovery_answer_hash TEXT,
    created_at_iso TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_progress (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    total_xp INTEGER NOT NULL DEFAULT 0,
    quizzes_completed INTEGER NOT NULL DEFAULT 0,
    emails_analyzed INTEGER NOT NULL DEFAULT 0,
    correct_answers INTEGER NOT NULL DEFAULT 0,
    current_streak INTEGER NOT NULL DEFAULT 0,
    best_streak INTEGER NOT NULL DEFAULT 0,
    unlocked_badges_json TEXT NOT NULL DEFAULT '[]',
    category_stats_json TEXT NOT NULL DEFAULT '{}',
    theme_mode TEXT NOT NULL DEFAULT 'dark',
    has_completed_onboarding INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS quiz_attempts (
    id TEXT PRIMARY KEY NOT NULL,
    date_iso TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    correct_count INTEGER NOT NULL,
    total_count INTEGER NOT NULL,
    xp_earned INTEGER NOT NULL
  );
`;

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
