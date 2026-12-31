import AsyncStorage from '@react-native-async-storage/async-storage';
import { QuizSessionSummary, UserProgress } from '../models';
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

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      const [rawVersion, rawProgress, rawHistory] = await Promise.all([
        AsyncStorage.getItem(DB_KEYS.SCHEMA_VERSION),
        AsyncStorage.getItem(DB_KEYS.USER_PROGRESS),
        AsyncStorage.getItem(DB_KEYS.QUIZ_HISTORY),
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
