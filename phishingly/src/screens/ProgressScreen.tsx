import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton, ProgressBar, SectionCard, StatCard } from '../components';
import { UserProgress } from '../models';
import { getAllBadges, getSecurityRank } from '../services';
import { AppTheme } from '../theme/colors';

interface ProgressScreenProps {
  theme: AppTheme;
  progress: UserProgress;
  onStartQuiz: () => void;
  onBackHome: () => void;
}

export function ProgressScreen({
  theme,
  progress,
  onStartQuiz,
  onBackHome,
}: ProgressScreenProps) {
  const rank = getSecurityRank(progress.totalXp);
  const allBadges = getAllBadges();
  const accuracy =
    progress.emailsAnalyzed > 0
      ? Math.round((progress.correctAnswers / progress.emailsAnalyzed) * 100)
      : 0;
  const categoryEntries = Object.entries(progress.categoryStats);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={[
            styles.backButton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          onPress={onBackHome}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={18} color={theme.primary} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Your Progress
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            XP, accuracy breakdown, and quiz history
          </Text>
        </View>
      </View>

      {/* Rank Progress */}
      <SectionCard theme={theme}>
        <View style={styles.rankTop}>
          <View>
            <Text style={[styles.rankLabel, { color: theme.textMuted }]}>
              CURRENT RANK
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
            ? `${rank.nextXp - progress.totalXp} XP needed for ${rank.nextRankTitle}`
            : 'Top rank reached!'}
        </Text>
      </SectionCard>

      {/* Metrics */}
      <View style={styles.statsRow}>
        <StatCard
          value={`${accuracy}%`}
          label="Accuracy"
          valueColor={theme.success}
          theme={theme}
        />
        <StatCard
          value={progress.quizzesCompleted}
          label="Quizzes"
          valueColor={theme.primary}
          theme={theme}
        />
        <StatCard
          value={progress.bestStreak}
          label="Best Streak"
          valueColor={theme.warning}
          theme={theme}
        />
      </View>

      {/* Category Breakdown */}
      <SectionCard theme={theme}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Category Accuracy
        </Text>
        {categoryEntries.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No quiz attempts yet. Complete a quiz to track weak spots.
          </Text>
        ) : (
          categoryEntries.map(([category, stat]) => {
            const pct =
              stat.attempted > 0 ? stat.correct / stat.attempted : 0;
            return (
              <View key={category} style={styles.catRow}>
                <View style={styles.catHeader}>
                  <Text style={[styles.catName, { color: theme.textPrimary }]}>
                    {category}
                  </Text>
                  <Text style={[styles.catStat, { color: theme.textMuted }]}>
                    {stat.correct}/{stat.attempted} ({Math.round(pct * 100)}%)
                  </Text>
                </View>
                <ProgressBar
                  ratio={pct}
                  theme={theme}
                  fillColor={pct >= 0.7 ? theme.success : theme.warning}
                  height={7}
                />
              </View>
            );
          })
        )}
      </SectionCard>

      {/* Recent Quizzes */}
      <SectionCard theme={theme}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Recent Quiz Sessions
        </Text>
        {progress.recentQuizScores.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            Your completed quiz scores will appear here.
          </Text>
        ) : (
          progress.recentQuizScores.map((session) => (
            <View
              key={session.id}
              style={[styles.sessionRow, { borderBottomColor: theme.border }]}
            >
              <View>
                <Text style={[styles.sessionDiff, { color: theme.textPrimary }]}>
                  {session.difficulty.toUpperCase()} QUIZ
                </Text>
                <Text style={[styles.sessionDate, { color: theme.textMuted }]}>
                  {new Date(session.dateIso).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.sessionRight}>
                <Text style={[styles.sessionScore, { color: theme.success }]}>
                  {session.correctCount}/{session.totalCount}
                </Text>
                <Text style={[styles.sessionXp, { color: theme.primary }]}>
                  +{session.xpEarned} XP
                </Text>
              </View>
            </View>
          ))
        )}
      </SectionCard>

      {/* Badges Summary */}
      <SectionCard theme={theme}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Unlocked Badges ({progress.unlockedBadges.length}/{allBadges.length})
        </Text>
        <View style={styles.badgesWrap}>
          {allBadges.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <View
                key={badge.id}
                style={[
                  styles.badgeChip,
                  {
                    backgroundColor: unlocked
                      ? theme.primarySoft
                      : theme.surfaceElevated,
                    borderColor: unlocked ? theme.primary : theme.border,
                    opacity: unlocked ? 1 : 0.5,
                  },
                ]}
              >
                <Ionicons
                  name={badge.icon as keyof typeof Ionicons.glyphMap}
                  size={15}
                  color={unlocked ? theme.primary : theme.textMuted}
                />
                <Text style={[styles.badgeChipText, { color: theme.textPrimary }]}>
                  {badge.title}
                </Text>
              </View>
            );
          })}
        </View>
      </SectionCard>

      <PrimaryButton
        label="Start New Quiz"
        icon="play-circle"
        onPress={onStartQuiz}
        theme={theme}
      />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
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
    fontSize: 16,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
  },
  catRow: {
    gap: 5,
  },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  catName: {
    fontSize: 13,
    fontWeight: '600',
  },
  catStat: {
    fontSize: 12,
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  sessionDiff: {
    fontSize: 13,
    fontWeight: '700',
  },
  sessionDate: {
    fontSize: 11,
  },
  sessionRight: {
    alignItems: 'flex-end',
  },
  sessionScore: {
    fontSize: 14,
    fontWeight: '800',
  },
  sessionXp: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
