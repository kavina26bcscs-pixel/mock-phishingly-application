import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomTabBar } from '../components';
import {
  AnswerRecord,
  AppTab,
  DifficultyFilter,
  PublicUser,
  UserProgress,
} from '../models';
import {
  EmailExamplesScreen,
  HomeScreen,
  LearnScreen,
  ProfileScreen,
  ProgressScreen,
  QuizScreen,
} from '../screens';
import { AppTheme } from '../theme/colors';

interface AppNavigatorProps {
  theme: AppTheme;
  progress: UserProgress;
  currentUser: PublicUser | null;
  onCompleteQuiz: (
    difficulty: DifficultyFilter,
    answers: AnswerRecord[]
  ) => string[];
  onToggleTheme: () => void;
  onResetProgress: () => void;
  onReplayOnboarding: () => void;
  onOpenRegister: () => void;
  onSignOut: () => void;
  onUpdateProfile: (user: PublicUser) => void;
}

export function AppNavigator({
  theme,
  progress,
  currentUser,
  onCompleteQuiz,
  onToggleTheme,
  onResetProgress,
  onReplayOnboarding,
  onOpenRegister,
  onSignOut,
  onUpdateProfile,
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
            currentUser={currentUser}
            selectedDifficulty={selectedDifficulty}
            onSelectDifficulty={setSelectedDifficulty}
            onStartQuiz={handleStartQuiz}
            onNavigate={setActiveTab}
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

        {activeTab === 'examples' ? (
          <EmailExamplesScreen theme={theme} />
        ) : null}

        {activeTab === 'learn' ? <LearnScreen theme={theme} /> : null}

        {activeTab === 'progress' ? (
          <ProgressScreen
            theme={theme}
            progress={progress}
            onStartQuiz={() => handleStartQuiz(selectedDifficulty)}
            onBackHome={() => setActiveTab('home')}
          />
        ) : null}

        {activeTab === 'profile' ? (
          <ProfileScreen
            theme={theme}
            progress={progress}
            currentUser={currentUser}
            onToggleTheme={onToggleTheme}
            onResetProgress={onResetProgress}
            onReplayOnboarding={onReplayOnboarding}
            onOpenRegister={onOpenRegister}
            onSignOut={onSignOut}
            onUpdateProfile={onUpdateProfile}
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
