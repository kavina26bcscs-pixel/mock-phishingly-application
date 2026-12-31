import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabBar } from './src/components/BottomTabBar';
import { HomeScreen } from './src/screens/HomeScreen';
import { LearnScreen } from './src/screens/LearnScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import {
  DEFAULT_USER_PROGRESS,
  loadUserProgress,
  resetUserProgress,
  saveUserProgress,
} from './src/storage/progressStorage';
import { DARK_THEME, LIGHT_THEME } from './src/theme/colors';
import { AnswerRecord, AppTab, DifficultyFilter, UserProgress } from './src/types/quiz';
import { applyQuizSessionToProgress } from './src/utils/quizEngine';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_USER_PROGRESS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyFilter>('mixed');
  const [quizTrigger, setQuizTrigger] = useState(0);

  useEffect(() => {
    loadUserProgress().then((loaded) => {
      setProgress(loaded);
      setIsLoaded(true);
    });
  }, []);

  const theme = progress.themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const handleStartQuiz = (difficulty: DifficultyFilter) => {
    setSelectedDifficulty(difficulty);
    setQuizTrigger((prev) => prev + 1);
    setActiveTab('quiz');
  };

  const handleCompleteQuiz = (
    difficulty: DifficultyFilter,
    answers: AnswerRecord[]
  ): string[] => {
    const { updated, newlyUnlockedBadges } = applyQuizSessionToProgress(
      progress,
      difficulty,
      answers
    );
    setProgress(updated);
    void saveUserProgress(updated);
    return newlyUnlockedBadges;
  };

  const handleToggleTheme = () => {
    const nextMode: 'dark' | 'light' =
      progress.themeMode === 'dark' ? 'light' : 'dark';
    const updated: UserProgress = { ...progress, themeMode: nextMode };
    setProgress(updated);
    void saveUserProgress(updated);
  };

  const handleResetProgress = () => {
    void resetUserProgress(progress.themeMode).then((fresh) => {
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
        <View style={styles.screenArea}>
          {activeTab === 'home' ? (
            <HomeScreen
              theme={theme}
              progress={progress}
              selectedDifficulty={selectedDifficulty}
              onSelectDifficulty={setSelectedDifficulty}
              onStartQuiz={handleStartQuiz}
              onOpenLearn={() => setActiveTab('learn')}
            />
          ) : null}

          {activeTab === 'quiz' ? (
            <QuizScreen
              theme={theme}
              difficulty={selectedDifficulty}
              sessionTrigger={quizTrigger}
              onCompleteQuiz={handleCompleteQuiz}
              onBackHome={() => setActiveTab('home')}
            />
          ) : null}

          {activeTab === 'learn' ? <LearnScreen theme={theme} /> : null}

          {activeTab === 'profile' ? (
            <ProfileScreen
              theme={theme}
              progress={progress}
              onToggleTheme={handleToggleTheme}
              onResetProgress={handleResetProgress}
            />
          ) : null}
        </View>

        <BottomTabBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          theme={theme}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
