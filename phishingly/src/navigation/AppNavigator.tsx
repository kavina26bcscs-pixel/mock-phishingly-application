import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomTabBar } from '../components';
import { AnswerRecord, AppTab, DifficultyFilter, UserProgress } from '../models';
import {
  HomeScreen,
  LearnScreen,
  ProfileScreen,
  QuizScreen,
} from '../screens';
import { AppTheme } from '../theme/colors';

interface AppNavigatorProps {
  theme: AppTheme;
  progress: UserProgress;
  onCompleteQuiz: (
    difficulty: DifficultyFilter,
    answers: AnswerRecord[]
  ) => string[];
  onToggleTheme: () => void;
  onResetProgress: () => void;
  onReplayOnboarding: () => void;
}

export function AppNavigator({
  theme,
  progress,
  onCompleteQuiz,
  onToggleTheme,
  onResetProgress,
  onReplayOnboarding,
}: AppNavigatorProps) {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyFilter>('mixed');
  const [quizTrigger, setQuizTrigger] = useState(0);

  const handleStartQuiz = (difficulty: DifficultyFilter) => {
    setSelectedDifficulty(difficulty);
    setQuizTrigger((prev) => prev + 1);
    setActiveTab('quiz');
  };

  return (
    <View style={styles.root}>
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
            onCompleteQuiz={onCompleteQuiz}
            onBackHome={() => setActiveTab('home')}
          />
        ) : null}

        {activeTab === 'learn' ? <LearnScreen theme={theme} /> : null}

        {activeTab === 'profile' ? (
          <ProfileScreen
            theme={theme}
            progress={progress}
            onToggleTheme={onToggleTheme}
            onResetProgress={onResetProgress}
            onReplayOnboarding={onReplayOnboarding}
          />
        ) : null}
      </View>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
});
