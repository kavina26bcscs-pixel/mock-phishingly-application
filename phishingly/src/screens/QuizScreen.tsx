import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmailInspectorCard } from '../components';
import { AnswerRecord, DifficultyFilter, QuizEmail, QuizOption } from '../models';
import {
  calculateQuizResults,
  calculateXpForAnswer,
  getBadgeById,
  getQuizOptionsForEmail,
  selectQuizEmails,
} from '../services';
import { AppTheme } from '../theme/colors';

interface QuizScreenProps {
  theme: AppTheme;
  difficulty: DifficultyFilter;
  sessionTrigger: number;
  onCompleteQuiz: (
    difficulty: DifficultyFilter,
    answers: AnswerRecord[]
  ) => string[];
  onBackHome: () => void;
}

export function QuizScreen({
  theme,
  difficulty,
  sessionTrigger,
  onCompleteQuiz,
  onBackHome,
}: QuizScreenProps) {
  const [emails, setEmails] = useState<QuizEmail[]>(() =>
    selectQuizEmails(difficulty, 5)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inspectedAreas, setInspectedAreas] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<AnswerRecord | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const startNewSession = (diff: DifficultyFilter) => {
    setEmails(selectQuizEmails(diff, 5));
    setCurrentIndex(0);
    setInspectedAreas([]);
    setCurrentAnswer(null);
    setSelectedOptionId(null);
    setAnswers([]);
    setNewlyUnlockedBadges([]);
    setIsFinished(false);
  };

  useEffect(() => {
    startNewSession(difficulty);
  }, [difficulty, sessionTrigger]);

  const currentEmail = emails[currentIndex];
  const currentOptions = useMemo(
    () => (currentEmail ? getQuizOptionsForEmail(currentEmail) : []),
    [currentEmail]
  );

  const handleInspectArea = (area: 'sender' | 'link' | 'attachment') => {
    if (currentAnswer) {
      return;
    }
    setInspectedAreas((prev) => (prev.includes(area) ? prev : [...prev, area]));
  };

  const handleSelectOption = (option: QuizOption) => {
    if (!currentEmail || currentAnswer) {
      return;
    }
    const isCorrect = option.isCorrect;
    const xpEarned = calculateXpForAnswer(
      currentEmail.difficulty,
      isCorrect,
      inspectedAreas.length
    );

    const correctOption = currentOptions.find((o) => o.isCorrect);
    const record: AnswerRecord = {
      emailId: currentEmail.id,
      subject: currentEmail.subject,
      selectedOptionLabel: option.label,
      correctOptionLabel:
        correctOption?.label ??
        (currentEmail.isPhishing
          ? `Phishing — ${currentEmail.category}`
          : 'Legitimate — Verified Official Email'),
      explanation: currentEmail.explanation,
      category: currentEmail.category,
      difficulty: currentEmail.difficulty,
      isPhishing: currentEmail.isPhishing,
      userGuessedPhishing: option.label.startsWith('Phishing'),
      isCorrect,
      inspectedClueCount: inspectedAreas.length,
      xpEarned,
    };

    setSelectedOptionId(option.id);
    setCurrentAnswer(record);
    setAnswers((prev) => [...prev, record]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < emails.length) {
      setCurrentIndex((prev) => prev + 1);
      setInspectedAreas([]);
      setCurrentAnswer(null);
      setSelectedOptionId(null);
    } else {
      const unlocked = onCompleteQuiz(difficulty, answers);
      setNewlyUnlockedBadges(unlocked);
      setIsFinished(true);
    }
  };

  if (isFinished) {
    const {
      correctCount,
      incorrectCount,
      totalCount,
      percentage,
      totalXp,
      performanceTier,
    } = calculateQuizResults(answers);

    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.summaryIconWrap,
              {
                backgroundColor:
                  percentage >= 80 ? theme.successSoft : theme.primarySoft,
              },
            ]}
          >
            <Ionicons
              name={percentage >= 80 ? 'trophy' : 'shield-checkmark'}
              size={36}
              color={percentage >= 80 ? theme.success : theme.primary}
            />
          </View>

          <Text style={[styles.summaryTitle, { color: theme.textPrimary }]}>
            {performanceTier}
          </Text>
          <Text style={[styles.summarySubtitle, { color: theme.textMuted }]}>
            {correctCount} Correct • {incorrectCount} Incorrect • {percentage}% Accuracy ({totalCount} Questions)
          </Text>

          <View style={[styles.xpBadge, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="flash" size={16} color={theme.primary} />
            <Text style={[styles.xpBadgeText, { color: theme.primary }]}>
              +{totalXp} XP Earned
            </Text>
          </View>
        </View>

        {newlyUnlockedBadges.length > 0 ? (
          <View
            style={[
              styles.badgeSection,
              { backgroundColor: theme.surface, borderColor: theme.warning },
            ]}
          >
            <Text style={[styles.badgeSectionTitle, { color: theme.warning }]}>
              New Badges Unlocked!
            </Text>
            {newlyUnlockedBadges.map((badgeId) => {
              const def = getBadgeById(badgeId);
              if (!def) {
                return null;
              }
              return (
                <View key={badgeId} style={styles.unlockedRow}>
                  <Ionicons name="ribbon" size={20} color={theme.warning} />
                  <View style={styles.unlockedMeta}>
                    <Text style={[styles.unlockedTitle, { color: theme.textPrimary }]}>
                      {def.title}
                    </Text>
                    <Text style={[styles.unlockedDesc, { color: theme.textMuted }]}>
                      {def.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        <View
          style={[
            styles.reviewCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.reviewTitle, { color: theme.textPrimary }]}>
            Quiz Review
          </Text>
          {answers.map((ans, idx) => (
            <View
              key={`${ans.emailId}-${idx}`}
              style={[styles.reviewRow, { borderBottomColor: theme.border }]}
            >
              <View style={styles.reviewHeaderRow}>
                <Ionicons
                  name={ans.isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={ans.isCorrect ? theme.success : theme.danger}
                />
                <Text style={[styles.reviewCategory, { color: theme.textPrimary }]}>
                  Q{idx + 1}: {ans.subject ?? ans.category}
                </Text>
              </View>
              <Text
                style={[
                  styles.reviewDetail,
                  { color: ans.isCorrect ? theme.success : theme.danger },
                ]}
              >
                Your Answer: {ans.selectedOptionLabel ?? (ans.userGuessedPhishing ? 'Phishing' : 'Legitimate')}
              </Text>
              {!ans.isCorrect && ans.correctOptionLabel ? (
                <Text style={[styles.reviewDetail, { color: theme.success }]}>
                  Correct Answer: {ans.correctOptionLabel}
                </Text>
              ) : null}
              {ans.explanation ? (
                <Text style={[styles.reviewExplanation, { color: theme.textMuted }]}>
                  {ans.explanation}
                </Text>
              ) : null}
            </View>
          ))}
        </View>

        <View style={styles.summaryActions}>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => startNewSession(difficulty)}
            activeOpacity={0.85}
          >
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Play Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.secondaryBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={onBackHome}
            activeOpacity={0.85}
          >
            <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>
              Back to Home
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (!currentEmail) {
    return null;
  }

  const progressPct = Math.round(((currentIndex + 1) / emails.length) * 100);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Progress Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLabels}>
          <Text style={[styles.stepText, { color: theme.textPrimary }]}>
            Email {currentIndex + 1} of {emails.length}
          </Text>
          <View style={[styles.diffPill, { backgroundColor: theme.primarySoft }]}>
            <Text style={[styles.diffPillText, { color: theme.primary }]}>
              {currentEmail.difficulty.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: theme.surfaceElevated }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: theme.primary, width: `${progressPct}%` },
            ]}
          />
        </View>
      </View>

      {/* Interactive Inspection Checklist */}
      {!currentAnswer ? (
        <View style={styles.checklistRow}>
          <View
            style={[
              styles.checkPill,
              {
                backgroundColor: inspectedAreas.includes('sender')
                  ? theme.successSoft
                  : theme.surface,
                borderColor: inspectedAreas.includes('sender')
                  ? theme.success
                  : theme.border,
              },
            ]}
          >
            <Ionicons
              name={
                inspectedAreas.includes('sender')
                  ? 'checkmark-circle'
                  : 'ellipse-outline'
              }
              size={14}
              color={
                inspectedAreas.includes('sender')
                  ? theme.success
                  : theme.textMuted
              }
            />
            <Text
              style={[
                styles.checkPillText,
                {
                  color: inspectedAreas.includes('sender')
                    ? theme.success
                    : theme.textMuted,
                },
              ]}
            >
              Sender Header
            </Text>
          </View>

          {currentEmail.ctaButton ? (
            <View
              style={[
                styles.checkPill,
                {
                  backgroundColor: inspectedAreas.includes('link')
                    ? theme.successSoft
                    : theme.surface,
                  borderColor: inspectedAreas.includes('link')
                    ? theme.success
                    : theme.border,
                },
              ]}
            >
              <Ionicons
                name={
                  inspectedAreas.includes('link')
                    ? 'checkmark-circle'
                    : 'ellipse-outline'
                }
                size={14}
                color={
                  inspectedAreas.includes('link')
                    ? theme.success
                    : theme.textMuted
                }
              />
              <Text
                style={[
                  styles.checkPillText,
                  {
                    color: inspectedAreas.includes('link')
                      ? theme.success
                      : theme.textMuted,
                  },
                ]}
              >
                Link URL
              </Text>
            </View>
          ) : null}

          {currentEmail.attachment ? (
            <View
              style={[
                styles.checkPill,
                {
                  backgroundColor: inspectedAreas.includes('attachment')
                    ? theme.successSoft
                    : theme.surface,
                  borderColor: inspectedAreas.includes('attachment')
                    ? theme.success
                    : theme.border,
                },
              ]}
            >
              <Ionicons
                name={
                  inspectedAreas.includes('attachment')
                    ? 'checkmark-circle'
                    : 'ellipse-outline'
                }
                size={14}
                color={
                  inspectedAreas.includes('attachment')
                    ? theme.success
                    : theme.textMuted
                }
              />
              <Text
                style={[
                  styles.checkPillText,
                  {
                    color: inspectedAreas.includes('attachment')
                      ? theme.success
                      : theme.textMuted,
                  },
                ]}
              >
                Attachment
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Interactive Email Card */}
      <EmailInspectorCard
        email={currentEmail}
        theme={theme}
        inspectedAreas={inspectedAreas}
        onInspectArea={handleInspectArea}
        showFeedback={Boolean(currentAnswer)}
      />

      {/* 4-Option Multiple Choice with Instant Validation */}
      <View style={styles.verdictSection}>
        <Text style={[styles.promptText, { color: theme.textMuted }]}>
          {currentAnswer
            ? 'Instant Answer Validation:'
            : 'Choose the best classification (tap headers/links above for bonus XP):'}
        </Text>
        <View style={styles.optionsList}>
          {currentOptions.map((option, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx] ?? '?';
            const isSelected = selectedOptionId === option.id;
            const isRevealed = Boolean(currentAnswer);

            let cardBg = theme.surface;
            let cardBorder = theme.border;
            let badgeBg = theme.primarySoft;
            let badgeColor = theme.primary;
            let statusIcon: keyof typeof Ionicons.glyphMap | null = null;
            let statusColor = theme.textMuted;

            if (isRevealed) {
              if (option.isCorrect) {
                cardBg = theme.successSoft;
                cardBorder = theme.success;
                badgeBg = theme.success;
                badgeColor = '#FFFFFF';
                statusIcon = 'checkmark-circle';
                statusColor = theme.success;
              } else if (isSelected) {
                cardBg = theme.dangerSoft;
                cardBorder = theme.danger;
                badgeBg = theme.danger;
                badgeColor = '#FFFFFF';
                statusIcon = 'close-circle';
                statusColor = theme.danger;
              }
            }

            return (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: cardBg,
                    borderColor: cardBorder,
                  },
                ]}
                onPress={() => handleSelectOption(option)}
                disabled={isRevealed}
                activeOpacity={0.82}
              >
                <View
                  style={[
                    styles.optionLetterBadge,
                    { backgroundColor: badgeBg },
                  ]}
                >
                  <Text style={[styles.optionLetter, { color: badgeColor }]}>
                    {letter}
                  </Text>
                </View>
                <Text
                  style={[styles.optionLabel, { color: theme.textPrimary }]}
                >
                  {option.label}
                </Text>
                {statusIcon ? (
                  <Ionicons name={statusIcon} size={20} color={statusColor} />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {currentAnswer ? (
        <View
          style={[
            styles.feedbackCard,
            {
              backgroundColor: theme.surface,
              borderColor: currentAnswer.isCorrect ? theme.success : theme.danger,
            },
          ]}
        >
          <View style={styles.feedbackHeader}>
            <Ionicons
              name={currentAnswer.isCorrect ? 'checkmark-circle' : 'close-circle'}
              size={24}
              color={currentAnswer.isCorrect ? theme.success : theme.danger}
            />
            <View style={styles.feedbackTitleWrap}>
              <Text
                style={[
                  styles.feedbackTitle,
                  { color: currentAnswer.isCorrect ? theme.success : theme.danger },
                ]}
              >
                {currentAnswer.isCorrect ? 'Correct Verdict!' : 'Missed That One'}
              </Text>
              <Text style={[styles.feedbackSub, { color: theme.textMuted }]}>
                {currentEmail.isPhishing
                  ? `Phishing (${currentEmail.category})`
                  : 'Legitimate Email'}{' '}
                • +{currentAnswer.xpEarned} XP
              </Text>
            </View>
          </View>

          <Text style={[styles.explanationText, { color: theme.textSecondary }]}>
            {currentEmail.explanation}
          </Text>

          <View style={styles.cluesList}>
            <Text style={[styles.cluesHeading, { color: theme.textPrimary }]}>
              Key Signals:
            </Text>
            {currentEmail.clues.map((clue) => (
              <View
                key={clue.id}
                style={[
                  styles.clueItem,
                  { backgroundColor: theme.surfaceElevated },
                ]}
              >
                <Ionicons
                  name={clue.isRedFlag ? 'flag' : 'checkmark-done'}
                  size={15}
                  color={clue.isRedFlag ? theme.danger : theme.success}
                />
                <View style={styles.clueMeta}>
                  <Text style={[styles.clueTitle, { color: theme.textPrimary }]}>
                    {clue.title}
                  </Text>
                  <Text style={[styles.clueDetail, { color: theme.textMuted }]}>
                    {clue.detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.proTipBox, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="bulb" size={16} color={theme.primary} />
            <Text style={[styles.proTipText, { color: theme.textPrimary }]}>
              {currentEmail.proTip}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={handleNext}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>
              {currentIndex + 1 < emails.length ? 'Next Email' : 'View Quiz Results'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ) : null}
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
  topBar: {
    gap: 8,
  },
  topBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepText: {
    fontSize: 15,
    fontWeight: '700',
  },
  diffPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  diffPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  checklistRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  checkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  checkPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  verdictSection: {
    gap: 10,
  },
  promptText: {
    fontSize: 12,
    textAlign: 'center',
  },
  optionsList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  optionLetterBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetter: {
    fontSize: 13,
    fontWeight: '800',
  },
  optionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  feedbackCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    gap: 12,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  feedbackTitleWrap: {
    flex: 1,
  },
  feedbackTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  feedbackSub: {
    fontSize: 12,
    marginTop: 2,
  },
  explanationText: {
    fontSize: 14,
    lineHeight: 20,
  },
  cluesList: {
    gap: 8,
  },
  cluesHeading: {
    fontSize: 13,
    fontWeight: '700',
  },
  clueItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  clueMeta: {
    flex: 1,
    gap: 2,
  },
  clueTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  clueDetail: {
    fontSize: 12,
    lineHeight: 17,
  },
  proTipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
  },
  proTipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  summaryIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  summarySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 4,
  },
  xpBadgeText: {
    fontSize: 14,
    fontWeight: '800',
  },
  badgeSection: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  badgeSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  unlockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  unlockedMeta: {
    flex: 1,
  },
  unlockedTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  unlockedDesc: {
    fontSize: 12,
  },
  reviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  reviewRow: {
    gap: 5,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewCategory: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  reviewDetail: {
    fontSize: 12,
    fontWeight: '600',
  },
  reviewExplanation: {
    fontSize: 12,
    lineHeight: 17,
  },
  summaryActions: {
    gap: 10,
  },
});
