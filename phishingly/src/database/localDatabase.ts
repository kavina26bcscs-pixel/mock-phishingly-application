import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LocalSession,
  LocalUserAccount,
  PublicUser,
  RegistrationFieldErrors,
  QuizSessionSummary,
  UserProgress,
} from '../models';
import {
  DATABASE_SCHEMA_VERSION,
  DB_KEYS,
  DEFAULT_USER_PROGRESS,
} from './schema';

const LEGACY_PROGRESS_KEY = 'phishingly_user_progress_v1';

/**
 * LocalDatabase manages typed offline persistence for user progress
 * and quiz session history with schema versioning and in-memory caching.
 */
class LocalDatabase {
  private initialized = false;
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
      const [
        rawVersion,
        rawProgress,
        rawHistory,
        rawUsers,
        rawCurrentUser,
        rawSession,
      ] = await Promise.all([
        AsyncStorage.getItem(DB_KEYS.SCHEMA_VERSION),
        AsyncStorage.getItem(DB_KEYS.USER_PROGRESS),
        AsyncStorage.getItem(DB_KEYS.QUIZ_HISTORY),
        AsyncStorage.getItem(DB_KEYS.AUTH_USERS),
        AsyncStorage.getItem(DB_KEYS.CURRENT_USER),
        AsyncStorage.getItem(DB_KEYS.AUTH_SESSION),
      ]);

      const currentVersion = rawVersion ? Number(rawVersion) : 0;

      if (rawProgress) {
        const parsed = JSON.parse(rawProgress) as Partial<UserProgress>;
        this.cachedProgress = {
          ...DEFAULT_USER_PROGRESS,
          ...parsed,
          categoryStats: parsed.categoryStats ?? {},
          unlockedBadges: parsed.unlockedBadges ?? [],
          recentQuizScores: parsed.recentQuizScores ?? [],
        };
      } else {
        const legacyRaw = await AsyncStorage.getItem(LEGACY_PROGRESS_KEY);
        if (legacyRaw) {
          const parsed = JSON.parse(legacyRaw) as Partial<UserProgress>;
          this.cachedProgress = { ...DEFAULT_USER_PROGRESS, ...parsed };
        }
      }

      if (rawHistory) {
        this.cachedHistory = JSON.parse(rawHistory) as QuizSessionSummary[];
      } else if (this.cachedProgress.recentQuizScores.length > 0) {
        this.cachedHistory = [...this.cachedProgress.recentQuizScores];
      }

      if (rawUsers) {
        this.cachedUsers = JSON.parse(rawUsers) as LocalUserAccount[];
      }

      if (rawCurrentUser) {
        this.cachedCurrentUser = JSON.parse(rawCurrentUser) as PublicUser;
      }

      if (rawSession) {
        this.cachedSession = JSON.parse(rawSession) as LocalSession;
      }

      if (currentVersion < DATABASE_SCHEMA_VERSION) {
        await AsyncStorage.setItem(
          DB_KEYS.SCHEMA_VERSION,
          String(DATABASE_SCHEMA_VERSION)
        );
      }
    } catch {
      this.cachedProgress = { ...DEFAULT_USER_PROGRESS };
      this.cachedHistory = [];
    } finally {
      this.initialized = true;
    }
  }

  async getUserProgress(): Promise<UserProgress> {
    await this.initialize();
    return this.cachedProgress;
  }

  async saveUserProgress(progress: UserProgress): Promise<void> {
    await this.initialize();
    this.cachedProgress = progress;
    try {
      await AsyncStorage.setItem(
        DB_KEYS.USER_PROGRESS,
        JSON.stringify(progress)
      );
    } catch {
      // Graceful fallback when storage is unavailable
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
      await AsyncStorage.setItem(
        DB_KEYS.QUIZ_HISTORY,
        JSON.stringify(this.cachedHistory)
      );
    } catch {
      // Graceful fallback when storage is unavailable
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
      await AsyncStorage.setItem(
        DB_KEYS.AUTH_USERS,
        JSON.stringify(this.cachedUsers)
      );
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
      await AsyncStorage.setItem(
        DB_KEYS.AUTH_USERS,
        JSON.stringify(this.cachedUsers)
      );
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
    try {
      if (user) {
        await AsyncStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(user));
      } else {
        await AsyncStorage.removeItem(DB_KEYS.CURRENT_USER);
      }
    } catch {
      // Graceful fallback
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
    try {
      if (session) {
        await Promise.all([
          AsyncStorage.setItem(DB_KEYS.AUTH_SESSION, JSON.stringify(session)),
          AsyncStorage.setItem(
            DB_KEYS.CURRENT_USER,
            JSON.stringify(session.user)
          ),
        ]);
      } else {
        await Promise.all([
          AsyncStorage.removeItem(DB_KEYS.AUTH_SESSION),
          AsyncStorage.removeItem(DB_KEYS.CURRENT_USER),
        ]);
      }
    } catch {
      // Graceful fallback
    }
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
      await AsyncStorage.setItem(
        DB_KEYS.AUTH_USERS,
        JSON.stringify(this.cachedUsers)
      );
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
      await Promise.all([
        AsyncStorage.setItem(DB_KEYS.USER_PROGRESS, JSON.stringify(fresh)),
        AsyncStorage.setItem(DB_KEYS.QUIZ_HISTORY, JSON.stringify([])),
        AsyncStorage.setItem(
          DB_KEYS.SCHEMA_VERSION,
          String(DATABASE_SCHEMA_VERSION)
        ),
      ]);
    } catch {
      // Graceful fallback when storage is unavailable
    }

    return fresh;
  }
}

export const localDatabase = new LocalDatabase();
