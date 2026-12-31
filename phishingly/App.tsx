import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_USER_PROGRESS, localDatabase } from './src/database';
import { AnswerRecord, DifficultyFilter, UserProgress } from './src/models';
import { AppNavigator } from './src/navigation';
import { OnboardingScreen, SplashScreen } from './src/screens';
import { applyQuizSessionToProgress } from './src/services';
import { DARK_THEME, LIGHT_THEME } from './src/theme/colors';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_USER_PROGRESS);
  const [isDataReady, setIsDataReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    localDatabase.getUserProgress().then((loaded) => {
      setProgress(loaded);
      setIsDataReady(true);
    });
  }, []);

  const theme = progress.themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const handleCompleteOnboarding = () => {
    const updated: UserProgress = {
      ...progress,
      hasCompletedOnboarding: true,
    };
    setProgress(updated);
    void localDatabase.saveUserProgress(updated);
  };

  const handleReplayOnboarding = () => {
    setProgress((prev) => ({
      ...prev,
      hasCompletedOnboarding: false,
    }));
  };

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

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: showSplash ? '#070D19' : theme.background },
        ]}
        edges={['top', 'bottom']}
      >
        <StatusBar
          style={showSplash || theme.mode === 'dark' ? 'light' : 'dark'}
        />

        {isDataReady && !progress.hasCompletedOnboarding ? (
          <OnboardingScreen
            theme={theme}
            onComplete={handleCompleteOnboarding}
          />
        ) : null}

        {isDataReady && progress.hasCompletedOnboarding ? (
          <AppNavigator
            theme={theme}
            progress={progress}
            onCompleteQuiz={handleCompleteQuiz}
            onToggleTheme={handleToggleTheme}
            onResetProgress={handleResetProgress}
            onReplayOnboarding={handleReplayOnboarding}
          />
        ) : null}

        {showSplash ? (
          <SplashScreen
            isDataReady={isDataReady}
            onFinish={() => setShowSplash(false)}
          />
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
});
