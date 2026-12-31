import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_USER_PROGRESS, localDatabase } from './src/database';
import {
  AnswerRecord,
  DifficultyFilter,
  PublicUser,
  UserProgress,
} from './src/models';
import { AppNavigator } from './src/navigation';
import {
  ForgotPasswordScreen,
  LoginScreen,
  OnboardingScreen,
  RegisterScreen,
  SplashScreen,
} from './src/screens';
import {
  applyQuizSessionToProgress,
  restoreLocalSession,
  signOutLocalUser,
} from './src/services';
import { DARK_THEME, LIGHT_THEME } from './src/theme/colors';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_USER_PROGRESS);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>(
    'register'
  );
  const [authSkipped, setAuthSkipped] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    Promise.all([
      localDatabase.getUserProgress(),
      restoreLocalSession(),
      localDatabase.getUsers(),
    ]).then(([loadedProgress, restoredUser, existingUsers]) => {
      setProgress(loadedProgress);
      setCurrentUser(restoredUser);
      setAuthMode(existingUsers.length > 0 ? 'login' : 'register');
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

  const handleAuthenticated = (user: PublicUser) => {
    setCurrentUser(user);
    setAuthSkipped(false);
  };

  const handleSignOut = () => {
    void signOutLocalUser().then(() => {
      setCurrentUser(null);
      setAuthMode('login');
      setAuthSkipped(false);
    });
  };

  const handleOpenRegister = () => {
    setAuthMode('register');
    setAuthSkipped(false);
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

  const shouldShowOnboarding =
    isDataReady && !progress.hasCompletedOnboarding;
  const shouldShowAuth =
    isDataReady &&
    progress.hasCompletedOnboarding &&
    !currentUser &&
    !authSkipped;
  const shouldShowApp =
    isDataReady &&
    progress.hasCompletedOnboarding &&
    (Boolean(currentUser) || authSkipped);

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

        {shouldShowOnboarding ? (
          <OnboardingScreen
            theme={theme}
            onComplete={handleCompleteOnboarding}
          />
        ) : null}

        {shouldShowAuth && authMode === 'login' ? (
          <LoginScreen
            theme={theme}
            onLoggedIn={handleAuthenticated}
            onSwitchToRegister={() => setAuthMode('register')}
            onForgotPassword={() => setAuthMode('forgot')}
            onContinueAsGuest={() => setAuthSkipped(true)}
          />
        ) : null}

        {shouldShowAuth && authMode === 'forgot' ? (
          <ForgotPasswordScreen
            theme={theme}
            onBackToLogin={() => setAuthMode('login')}
          />
        ) : null}

        {shouldShowAuth && authMode === 'register' ? (
          <RegisterScreen
            theme={theme}
            onRegistered={handleAuthenticated}
            onSwitchToLogin={() => setAuthMode('login')}
            onContinueAsGuest={() => setAuthSkipped(true)}
          />
        ) : null}

        {shouldShowApp ? (
          <AppNavigator
            theme={theme}
            progress={progress}
            currentUser={currentUser}
            onCompleteQuiz={handleCompleteQuiz}
            onToggleTheme={handleToggleTheme}
            onResetProgress={handleResetProgress}
            onReplayOnboarding={handleReplayOnboarding}
            onOpenRegister={handleOpenRegister}
            onSignOut={handleSignOut}
            onUpdateProfile={(updatedUser) => setCurrentUser(updatedUser)}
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
