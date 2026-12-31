import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import {
  LocalSession,
  LocalUserAccount,
  PublicUser,
  QuizSessionSummary,
  UserProgress,
} from '../models';
import {
  DATABASE_NAME,
  DB_KEYS,
  DEFAULT_USER_PROGRESS,
  SECURE_STORE_KEYS,
  SQLITE_CREATE_TABLES_SQL,
} from './schema';

interface SqliteUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  recovery_question: string | null;
  recovery_answer_hash: string | null;
  created_at_iso: string;
}

interface SqliteProgressRow {
  id: number;
  total_xp: number;
  quizzes_completed: number;
  emails_analyzed: number;
  correct_answers: number;
  current_streak: number;
  best_streak: number;
  unlocked_badges_json: string;
  category_stats_json: string;
  theme_mode: string;
  has_completed_onboarding: number;
}

interface SqliteQuizAttemptRow {
  id: string;
  date_iso: string;
  difficulty: string;
  correct_count: number;
  total_count: number;
  xp_earned: number;
}

/**
 * LocalDatabase manages offline persistence using SQLite (expo-sqlite)
 * for user accounts, quiz attempts, scores, achievements, and learning progress,
 * paired with SecureStore (expo-secure-store) for encrypted active session tokens.
 */
class LocalDatabase {
  private initialized = false;
  private db: SQLite.SQLiteDatabase | null = null;
  private cachedProgress: UserProgress = { ...DEFAULT_USER_PROGRESS };
  private cachedHistory: QuizSessionSummary[] = [];
  private cachedUsers: LocalUserAccount[] = [];
  private cachedCurrentUser: PublicUser | null = null;
  private cachedSession: LocalSession | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      this.db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await this.db.execAsync(SQLITE_CREATE_TABLES_SQL);

      const [userRows, progressRow, attemptRows, secureSessionRaw] =
        await Promise.all([
          this.db.getAllAsync<SqliteUserRow>(
            'SELECT id, name, email, password_hash, recovery_question, recovery_answer_hash, created_at_iso FROM users ORDER BY created_at_iso DESC'
          ),
          this.db.getFirstAsync<SqliteProgressRow>(
            'SELECT * FROM user_progress WHERE id = 1'
          ),
          this.db.getAllAsync<SqliteQuizAttemptRow>(
            'SELECT id, date_iso, difficulty, correct_count, total_count, xp_earned FROM quiz_attempts ORDER BY date_iso DESC LIMIT 50'
          ),
          this.readSecureSession(),
        ]);

      this.cachedUsers = userRows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        passwordHash: row.password_hash,
        recoveryQuestion: row.recovery_question ?? undefined,
        recoveryAnswerHash: row.recovery_answer_hash ?? undefined,
        createdAtIso: row.created_at_iso,
      }));

      this.cachedHistory = attemptRows.map((row) => ({
        id: row.id,
        dateIso: row.date_iso,
        difficulty: row.difficulty as QuizSessionSummary['difficulty'],
        correctCount: row.correct_count,
        totalCount: row.total_count,
        xpEarned: row.xp_earned,
      }));

      if (progressRow) {
        this.cachedProgress = {
          totalXp: progressRow.total_xp,
          quizzesCompleted: progressRow.quizzes_completed,
          emailsAnalyzed: progressRow.emails_analyzed,
          correctAnswers: progressRow.correct_answers,
          currentStreak: progressRow.current_streak,
          bestStreak: progressRow.best_streak,
          unlockedBadges: JSON.parse(progressRow.unlocked_badges_json) as string[],
          categoryStats: JSON.parse(
            progressRow.category_stats_json
          ) as UserProgress['categoryStats'],
          recentQuizScores: this.cachedHistory.slice(0, 8),
          themeMode: progressRow.theme_mode === 'light' ? 'light' : 'dark',
          hasCompletedOnboarding: progressRow.has_completed_onboarding === 1,
        };
      } else {
        await this.persistProgressToSqlite(DEFAULT_USER_PROGRESS);
      }

      if (secureSessionRaw) {
        this.cachedSession = JSON.parse(secureSessionRaw) as LocalSession;
        this.cachedCurrentUser = this.cachedSession.user;
      }
    } catch {
      this.cachedProgress = { ...DEFAULT_USER_PROGRESS };
      this.cachedHistory = [];
    } finally {
      this.initialized = true;
    }
  }

  private async readSecureSession(): Promise<string | null> {
    try {
      const value = await SecureStore.getItemAsync(SECURE_STORE_KEYS.AUTH_SESSION);
      if (value) {
        return value;
      }
    } catch {
      // Fallback to AsyncStorage if SecureStore is unavailable on platform
    }
    return AsyncStorage.getItem(DB_KEYS.AUTH_SESSION);
  }

  private async writeSecureSession(sessionJson: string | null): Promise<void> {
    try {
      if (sessionJson) {
        await SecureStore.setItemAsync(
          SECURE_STORE_KEYS.AUTH_SESSION,
          sessionJson
        );
      } else {
        await SecureStore.deleteItemAsync(SECURE_STORE_KEYS.AUTH_SESSION);
      }
    } catch {
      // Fallback handled below
    }

    try {
      if (sessionJson) {
        await AsyncStorage.setItem(DB_KEYS.AUTH_SESSION, sessionJson);
      } else {
        await AsyncStorage.removeItem(DB_KEYS.AUTH_SESSION);
      }
    } catch {
      // Graceful no-op
    }
  }

  private async persistProgressToSqlite(progress: UserProgress): Promise<void> {
    if (!this.db) {
      return;
    }
    await this.db.runAsync(
      `INSERT OR REPLACE INTO user_progress (
        id, total_xp, quizzes_completed, emails_analyzed, correct_answers,
        current_streak, best_streak, unlocked_badges_json, category_stats_json,
        theme_mode, has_completed_onboarding
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        progress.totalXp,
        progress.quizzesCompleted,
        progress.emailsAnalyzed,
        progress.correctAnswers,
        progress.currentStreak,
        progress.bestStreak,
        JSON.stringify(progress.unlockedBadges),
        JSON.stringify(progress.categoryStats),
        progress.themeMode,
        progress.hasCompletedOnboarding ? 1 : 0,
      ]
    );
  }

  async getUserProgress(): Promise<UserProgress> {
    await this.initialize();
    return this.cachedProgress;
  }

  async saveUserProgress(progress: UserProgress): Promise<void> {
    await this.initialize();
    this.cachedProgress = progress;
    try {
      await this.persistProgressToSqlite(progress);
    } catch {
      // Graceful fallback
    }
  }

  async getQuizHistory(limit = 20): Promise<QuizSessionSummary[]> {
    await this.initialize();
    return this.cachedHistory.slice(0, limit);
  }

  async insertQuizSession(session: QuizSessionSummary): Promise<void> {
    await this.initialize();
    this.cachedHistory = [session, ...this.cachedHistory].slice(0, 50);
    try {
      if (this.db) {
        await this.db.runAsync(
          `INSERT OR REPLACE INTO quiz_attempts (
            id, date_iso, difficulty, correct_count, total_count, xp_earned
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            session.id,
            session.dateIso,
            session.difficulty,
            session.correctCount,
            session.totalCount,
            session.xpEarned,
          ]
        );
      }
    } catch {
      // Graceful fallback
    }
  }

  async getUsers(): Promise<LocalUserAccount[]> {
    await this.initialize();
    return this.cachedUsers;
  }

  async findUserByEmail(email: string): Promise<LocalUserAccount | undefined> {
    await this.initialize();
    const normalized = email.trim().toLowerCase();
    return this.cachedUsers.find((u) => u.email.toLowerCase() === normalized);
  }

  async insertUser(account: LocalUserAccount): Promise<void> {
    await this.initialize();
    this.cachedUsers = [account, ...this.cachedUsers];
    try {
      if (this.db) {
        await this.db.runAsync(
          `INSERT INTO users (
            id, name, email, password_hash, recovery_question, recovery_answer_hash, created_at_iso
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            account.id,
            account.name,
            account.email,
            account.passwordHash,
            account.recoveryQuestion ?? null,
            account.recoveryAnswerHash ?? null,
            account.createdAtIso,
          ]
        );
      }
    } catch {
      // Graceful fallback
    }
  }

  async updateUserPassword(
    email: string,
    newPasswordHash: string
  ): Promise<boolean> {
    await this.initialize();
    const normalized = email.trim().toLowerCase();
    const index = this.cachedUsers.findIndex(
      (u) => u.email.toLowerCase() === normalized
    );
    if (index === -1) {
      return false;
    }

    const updatedUsers = [...this.cachedUsers];
    updatedUsers[index] = {
      ...updatedUsers[index],
      passwordHash: newPasswordHash,
    };
    this.cachedUsers = updatedUsers;

    try {
      if (this.db) {
        await this.db.runAsync(
          'UPDATE users SET password_hash = ? WHERE LOWER(email) = ?',
          [newPasswordHash, normalized]
        );
      }
      return true;
    } catch {
      return false;
    }
  }

  async getCurrentUser(): Promise<PublicUser | null> {
    await this.initialize();
    return this.cachedCurrentUser;
  }

  async setCurrentUser(user: PublicUser | null): Promise<void> {
    await this.initialize();
    this.cachedCurrentUser = user;
    if (!user) {
      await this.setSession(null);
    }
  }

  async getSession(): Promise<LocalSession | null> {
    await this.initialize();
    return this.cachedSession;
  }

  async setSession(session: LocalSession | null): Promise<void> {
    await this.initialize();
    this.cachedSession = session;
    this.cachedCurrentUser = session?.user ?? null;
    await this.writeSecureSession(session ? JSON.stringify(session) : null);
  }

  async updateUserProfile(
    currentEmail: string,
    newName: string,
    newEmail: string
  ): Promise<PublicUser | null> {
    await this.initialize();
    const normalizedCurrent = currentEmail.trim().toLowerCase();
    const normalizedNew = newEmail.trim().toLowerCase();
    const index = this.cachedUsers.findIndex(
      (u) => u.email.toLowerCase() === normalizedCurrent
    );
    if (index === -1) {
      return null;
    }

    const updatedAccount: LocalUserAccount = {
      ...this.cachedUsers[index],
      name: newName.trim(),
      email: normalizedNew,
    };
    const updatedUsers = [...this.cachedUsers];
    updatedUsers[index] = updatedAccount;
    this.cachedUsers = updatedUsers;

    const publicUser: PublicUser = {
      id: updatedAccount.id,
      name: updatedAccount.name,
      email: updatedAccount.email,
      recoveryQuestion: updatedAccount.recoveryQuestion,
      createdAtIso: updatedAccount.createdAtIso,
    };

    try {
      if (this.db) {
        await this.db.runAsync(
          'UPDATE users SET name = ?, email = ? WHERE LOWER(email) = ?',
          [publicUser.name, publicUser.email, normalizedCurrent]
        );
      }
      if (this.cachedSession) {
        await this.setSession({
          ...this.cachedSession,
          user: publicUser,
          lastActiveAtIso: new Date().toISOString(),
        });
      }
      return publicUser;
    } catch {
      return null;
    }
  }

  async resetAll(preserveThemeMode: 'dark' | 'light' = 'dark'): Promise<UserProgress> {
    const fresh: UserProgress = {
      ...DEFAULT_USER_PROGRESS,
      themeMode: preserveThemeMode,
      hasCompletedOnboarding: true,
    };
    this.cachedProgress = fresh;
    this.cachedHistory = [];
    this.initialized = true;

    try {
      if (this.db) {
        await this.db.execAsync('DELETE FROM quiz_attempts;');
        await this.persistProgressToSqlite(fresh);
      }
    } catch {
      // Graceful fallback
    }

    return fresh;
  }
}

export const localDatabase = new LocalDatabase();
