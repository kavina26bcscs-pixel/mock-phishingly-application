import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_USER_PROGRESS, localDatabase } from './src/database';
import { AnswerRecord, DifficultyFilter, UserProgress } from './src/models';
import { AppNavigator } from './src/navigation';
import { applyQuizSessionToProgress } from './src/services';
import { DARK_THEME, LIGHT_THEME } from './src/theme/colors';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_USER_PROGRESS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    localDatabase.getUserProgress().then((loaded) => {
      setProgress(loaded);
      setIsLoaded(true);
    });
  }, []);

  const theme = progress.themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const handleCompleteQuiz = (
    difficulty: DifficultyFilter,
    answers: AnswerRecord[]
  ): string[] => {
    const { updated, sessionSummary, newlyUnlockedBadges } =
      applyQuizSessionToProgress(progress, difficulty, answers);
    setProgress(updated);
    void localDatabase.saveUserProgress(updated);
    void localDatabase.insertQuizSession(sessionSummary);
    return newlyUnlockedBadges;
  };

  const handleToggleTheme = () => {
    const nextMode: 'dark' | 'light' =
      progress.themeMode === 'dark' ? 'light' : 'dark';
    const updated: UserProgress = { ...progress, themeMode: nextMode };
    setProgress(updated);
    void localDatabase.saveUserProgress(updated);
  };

  const handleResetProgress = () => {
    void localDatabase.resetAll(progress.themeMode).then((fresh) => {
      setProgress(fresh);
    });
  };

  if (!isLoaded) {
    return (
      <SafeAreaProvider>
        <View
          style={[
            styles.loadingContainer,
            { backgroundColor: DARK_THEME.background },
          ]}
        >
          <ActivityIndicator size="large" color={DARK_THEME.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.background }]}
        edges={['top', 'bottom']}
      >
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        <AppNavigator
          theme={theme}
          progress={progress}
          onCompleteQuiz={handleCompleteQuiz}
          onToggleTheme={handleToggleTheme}
          onResetProgress={handleResetProgress}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
