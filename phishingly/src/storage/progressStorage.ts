import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress } from '../types/quiz';

const STORAGE_KEY = 'phishingly_user_progress_v1';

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
};

export async function loadUserProgress(): Promise<UserProgress> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_USER_PROGRESS;
    }
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_USER_PROGRESS,
      ...parsed,
      categoryStats: parsed.categoryStats ?? {},
      unlockedBadges: parsed.unlockedBadges ?? [],
      recentQuizScores: parsed.recentQuizScores ?? [],
    };
  } catch {
    return DEFAULT_USER_PROGRESS;
  }
}

export async function saveUserProgress(progress: UserProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Graceful no-op if storage is unavailable
  }
}

export async function resetUserProgress(
  themeMode: 'dark' | 'light' = 'dark'
): Promise<UserProgress> {
  const fresh: UserProgress = {
    ...DEFAULT_USER_PROGRESS,
    themeMode,
  };
  await saveUserProgress(fresh);
  return fresh;
}
