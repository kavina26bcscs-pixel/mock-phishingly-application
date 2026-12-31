import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/colors';
import { DifficultyFilter, UserProgress } from '../types/quiz';
import { getSecurityRank } from '../utils/quizEngine';

interface HomeScreenProps {
  theme: AppTheme;
  progress: UserProgress;
  selectedDifficulty: DifficultyFilter;
  onSelectDifficulty: (difficulty: DifficultyFilter) => void;
  onStartQuiz: (difficulty: DifficultyFilter) => void;
  onOpenLearn: () => void;
}

const DIFFICULTIES: Array<{ key: DifficultyFilter; label: string; subtitle: string }> = [
  { key: 'mixed', label: 'Mixed', subtitle: 'All levels' },
  { key: 'beginner', label: 'Beginner', subtitle: 'Obvious clues' },
  { key: 'intermediate', label: 'Intermediate', subtitle: 'Subtle tricks' },
  { key: 'expert', label: 'Expert', subtitle: 'Targeted attacks' },
];

export function HomeScreen({
  theme,
  progress,
  selectedDifficulty,
  onSelectDifficulty,
  onStartQuiz,
  onOpenLearn,
}: HomeScreenProps) {
  const rank = getSecurityRank(progress.totalXp);
  const accuracy =
    progress.emailsAnalyzed > 0
      ? Math.round((progress.correctAnswers / progress.emailsAnalyzed) * 100)
      : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={[styles.logoIcon, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="shield-checkmark" size={24} color={theme.primary} />
          </View>
          <View>
            <Text style={[styles.appName, { color: theme.textPrimary }]}>phishingly</Text>
            <Text style={[styles.tagline, { color: theme.textMuted }]}>
              Spot Phishing emails using interactive quizzes
            </Text>
          </View>
        </View>
      </View>

      {/* Rank & XP Card */}
      <View
        style={[
          styles.rankCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.rankTop}>
          <View>
            <Text style={[styles.rankLabel, { color: theme.textMuted }]}>
              SECURITY RANK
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

        <View style={[styles.progressTrack, { backgroundColor: theme.surfaceElevated }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.primary,
                width: `${Math.round(rank.progressRatio * 100)}%`,
              },
            ]}
          />
        </View>
        <Text style={[styles.rankHint, { color: theme.textMuted }]}>
          {rank.nextRankTitle
            ? `${rank.nextXp - progress.totalXp} XP to ${rank.nextRankTitle}`
            : 'Maximum rank achieved!'}
        </Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.statValue, { color: theme.success }]}>{accuracy}%</Text>
          <Text style={[styles.statLabel, { color: theme.textMuted }]}>Accuracy</Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.statValue, { color: theme.warning }]}>
            {progress.bestStreak}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textMuted }]}>Best Streak</Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.statValue, { color: theme.primary }]}>
            {progress.emailsAnalyzed}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textMuted }]}>Analyzed</Text>
        </View>
      </View>

      {/* Difficulty Selector */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Choose Quiz Difficulty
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
                    backgroundColor: active ? theme.primarySoft : theme.surfaceElevated,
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

        <TouchableOpacity
          style={[styles.startButton, { backgroundColor: theme.primary }]}
          onPress={() => onStartQuiz(selectedDifficulty)}
          activeOpacity={0.85}
        >
          <Ionicons name="play-circle" size={20} color="#FFFFFF" />
          <Text style={styles.startButtonText}>Start 5-Email Quiz</Text>
        </TouchableOpacity>
      </View>

      {/* Field Guide Shortcut */}
      <TouchableOpacity
        style={[
          styles.guideBanner,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
        onPress={onOpenLearn}
        activeOpacity={0.8}
      >
        <View style={[styles.guideIcon, { backgroundColor: theme.warningSoft }]}>
          <Ionicons name="bulb" size={22} color={theme.warning} />
        </View>
        <View style={styles.guideContent}>
          <Text style={[styles.guideTitle, { color: theme.textPrimary }]}>
            Phishing Field Guide
          </Text>
          <Text style={[styles.guideSub, { color: theme.textMuted }]}>
            Learn how spoofed domains, BEC, and MFA fatigue work.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
      </TouchableOpacity>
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
  header: {
    paddingTop: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
  rankCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  rankTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankLabel: {
    fontSize: 11,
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
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  rankHint: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  difficultyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  difficultyTile: {
    width: '48%',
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
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  guideBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  guideIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideContent: {
    flex: 1,
    gap: 2,
  },
  guideTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  guideSub: {
    fontSize: 12,
  },
});
