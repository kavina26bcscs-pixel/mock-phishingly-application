import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  PhishinglyLogo,
  PrimaryButton,
  ProgressBar,
  SectionCard,
  StatCard,
} from '../components';
import { AppTab, DifficultyFilter, PublicUser, UserProgress } from '../models';
import { getSecurityRank } from '../services';
import { AppTheme } from '../theme/colors';

interface HomeScreenProps {
  theme: AppTheme;
  progress: UserProgress;
  currentUser: PublicUser | null;
  selectedDifficulty: DifficultyFilter;
  onSelectDifficulty: (difficulty: DifficultyFilter) => void;
  onStartQuiz: (difficulty: DifficultyFilter) => void;
  onNavigate: (tab: AppTab) => void;
}

const DIFFICULTIES: Array<{ key: DifficultyFilter; label: string; subtitle: string }> = [
  { key: 'mixed', label: 'Mixed', subtitle: 'All 52 emails' },
  { key: 'beginner', label: 'Beginner', subtitle: 'Obvious clues' },
  { key: 'intermediate', label: 'Intermediate', subtitle: 'Subtle tricks' },
  { key: 'advanced', label: 'Advanced', subtitle: 'Targeted attacks' },
];

export function HomeScreen({
  theme,
  progress,
  currentUser,
  selectedDifficulty,
  onSelectDifficulty,
  onStartQuiz,
  onNavigate,
}: HomeScreenProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 640;
  const tileWidth = isWide ? '31.5%' : '48%';
  const difficultyWidth = isWide ? '23.5%' : '48%';

  const rank = getSecurityRank(progress.totalXp);
  const accuracy =
    progress.emailsAnalyzed > 0
      ? Math.round((progress.correctAnswers / progress.emailsAnalyzed) * 100)
      : 0;

  const quickDestinations: Array<{
    tab: AppTab;
    title: string;
    subtitle: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    bg: string;
  }> = [
    {
      tab: 'quiz',
      title: 'Quizzes',
      subtitle: 'Interactive inbox tests',
      icon: 'mail-unread',
      color: theme.primary,
      bg: theme.primarySoft,
    },
    {
      tab: 'examples',
      title: 'Email Examples',
      subtitle: 'Browse real lures',
      icon: 'albums',
      color: theme.danger,
      bg: theme.dangerSoft,
    },
    {
      tab: 'learn',
      title: 'Learn',
      subtitle: 'Phishing field guide',
      icon: 'book',
      color: theme.warning,
      bg: theme.warningSoft,
    },
    {
      tab: 'progress',
      title: 'Progress',
      subtitle: 'XP, history & badges',
      icon: 'stats-chart',
      color: theme.success,
      bg: theme.successSoft,
    },
    {
      tab: 'profile',
      title: 'Profile',
      subtitle: 'Settings & rank',
      icon: 'person',
      color: theme.primary,
      bg: theme.primarySoft,
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        isWide && styles.contentWide,
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <PhishinglyLogo size={48} />
          <View style={styles.brandTextWrap}>
            <Text style={[styles.appName, { color: theme.textPrimary }]}>
              phishingly
            </Text>
            <Text style={[styles.tagline, { color: theme.textMuted }]}>
              {currentUser
                ? `Welcome, ${currentUser.name} • Spot Phishing emails`
                : 'Spot Phishing emails using interactive quizzes'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.profileBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          onPress={() => onNavigate('profile')}
          activeOpacity={0.8}
          accessibilityLabel="Open Profile"
        >
          <Ionicons name="person-circle-outline" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Rank & XP Card (tappable -> Progress) */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onNavigate('progress')}
      >
        <SectionCard theme={theme}>
          <View style={styles.rankTop}>
            <View>
              <Text style={[styles.rankLabel, { color: theme.textMuted }]}>
                SECURITY RANK • TAP FOR PROGRESS
              </Text>
              <Text style={[styles.rankTitle, { color: theme.textPrimary }]}>
                {rank.title}
              </Text>
            </View>
            <View style={[styles.xpPill, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="flash" size={14} color={theme.primary} />
              <Text style={[styles.xpText, { color: theme.primary }]}>
                {progress.totalXp} XP
              </Text>
            </View>
          </View>

          <ProgressBar ratio={rank.progressRatio} theme={theme} />
          <Text style={[styles.rankHint, { color: theme.textMuted }]}>
            {rank.nextRankTitle
              ? `${rank.nextXp - progress.totalXp} XP to ${rank.nextRankTitle}`
              : 'Maximum rank achieved!'}
          </Text>
        </SectionCard>
      </TouchableOpacity>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <StatCard
          value={`${accuracy}%`}
          label="Accuracy"
          valueColor={theme.success}
          theme={theme}
        />
        <StatCard
          value={progress.bestStreak}
          label="Best Streak"
          valueColor={theme.warning}
          theme={theme}
        />
        <StatCard
          value={progress.emailsAnalyzed}
          label="Analyzed"
          valueColor={theme.primary}
          theme={theme}
        />
      </View>

      {/* Responsive Quick Navigation Hub */}
      <SectionCard theme={theme}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Explore Phishingly
        </Text>
        <View style={styles.hubGrid}>
          {quickDestinations.map((dest) => (
            <TouchableOpacity
              key={dest.tab}
              style={[
                styles.hubTile,
                {
                  width: tileWidth,
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.border,
                },
              ]}
              onPress={() =>
                dest.tab === 'quiz'
                  ? onStartQuiz(selectedDifficulty)
                  : onNavigate(dest.tab)
              }
              activeOpacity={0.82}
            >
              <View style={[styles.hubIcon, { backgroundColor: dest.bg }]}>
                <Ionicons name={dest.icon} size={20} color={dest.color} />
              </View>
              <Text style={[styles.hubTitle, { color: theme.textPrimary }]}>
                {dest.title}
              </Text>
              <Text style={[styles.hubSub, { color: theme.textMuted }]}>
                {dest.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </SectionCard>

      {/* Difficulty Selector */}
      <SectionCard theme={theme}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Start Interactive Quiz
        </Text>
        <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
          Inspect sender headers, URLs, and attachments before making your verdict.
        </Text>

        <View style={styles.difficultyGrid}>
          {DIFFICULTIES.map((item) => {
            const active = selectedDifficulty === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.difficultyTile,
                  {
                    width: difficultyWidth,
                    backgroundColor: active
                      ? theme.primarySoft
                      : theme.surfaceElevated,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
                onPress={() => onSelectDifficulty(item.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.difficultyLabel,
                    { color: active ? theme.primary : theme.textPrimary },
                  ]}
                >
                  {item.label}
                </Text>
                <Text style={[styles.difficultySub, { color: theme.textMuted }]}>
                  {item.subtitle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <PrimaryButton
          label="Start 5-Email Quiz"
          icon="play-circle"
          onPress={() => onStartQuiz(selectedDifficulty)}
          theme={theme}
        />
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  contentWide: {
    maxWidth: 820,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  brandTextWrap: {
    flex: 1,
  },
  appName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 12,
    marginTop: 2,
  },
  profileBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  rankTitle: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  xpText: {
    fontSize: 13,
    fontWeight: '700',
  },
  rankHint: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  hubGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  hubTile: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  hubIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  hubSub: {
    fontSize: 11,
  },
  difficultyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  difficultyTile: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 3,
  },
  difficultyLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  difficultySub: {
    fontSize: 11,
  },
});
