import { QUIZ_EMAILS } from '../data/emails';
import { localDatabase } from '../database';
import {
  AnswerRecord,
  Difficulty,
  DifficultyFilter,
  QuizEmail,
  QuizOption,
  QuizSessionSummary,
  SecurityRank,
  UserProgress,
} from '../models';

const RANKS: Array<{ title: string; minXp: number }> = [
  { title: 'Rookie Analyst', minXp: 0 },
  { title: 'Phish Hunter', minXp: 150 },
  { title: 'Threat Scout', minXp: 350 },
  { title: 'Cyber Sentinel', minXp: 650 },
  { title: 'SOC Lead', minXp: 1000 },
];

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

const PHISHING_DISTRACTOR_CATEGORIES = [
  'Spoofed Domain',
  'Urgency & Fear',
  'Credential Harvesting',
  'CEO Fraud / BEC',
  'Malicious Attachment',
  'OAuth & MFA Fatigue',
] as const;

export function getQuizOptionsForEmail(email: QuizEmail): QuizOption[] {
  if (email.isPhishing) {
    const distractors = PHISHING_DISTRACTOR_CATEGORIES.filter(
      (cat) => cat !== email.category
    ).slice(0, 2);

    const options: QuizOption[] = [
      {
        id: `${email.id}-opt-correct`,
        label: `Phishing — ${email.category}`,
        isCorrect: true,
      },
      {
        id: `${email.id}-opt-legit`,
        label: 'Legitimate — Verified Official Email',
        isCorrect: false,
      },
      {
        id: `${email.id}-opt-d1`,
        label: `Phishing — ${distractors[0]}`,
        isCorrect: false,
      },
      {
        id: `${email.id}-opt-d2`,
        label: `Phishing — ${distractors[1]}`,
        isCorrect: false,
      },
    ];
    return shuffleArray(options);
  }

  const options: QuizOption[] = [
    {
      id: `${email.id}-opt-correct`,
      label: 'Legitimate — Verified Official Email',
      isCorrect: true,
    },
    {
      id: `${email.id}-opt-d1`,
      label: 'Phishing — Spoofed Domain',
      isCorrect: false,
    },
    {
      id: `${email.id}-opt-d2`,
      label: 'Phishing — Credential Harvesting',
      isCorrect: false,
    },
    {
      id: `${email.id}-opt-d3`,
      label: 'Phishing — Urgency & Fear',
      isCorrect: false,
    },
  ];
  return shuffleArray(options);
}

export function selectQuizEmails(
  difficulty: DifficultyFilter,
  count = 5,
  sourceEmails: QuizEmail[] = QUIZ_EMAILS
): QuizEmail[] {
  const pool =
    difficulty === 'mixed'
      ? sourceEmails
      : sourceEmails.filter((email) => email.difficulty === difficulty);

  const selectedPool = pool.length >= count ? pool : sourceEmails;
  return shuffleArray(selectedPool).slice(0, Math.min(count, selectedPool.length));
}

export function calculateXpForAnswer(
  difficulty: Difficulty,
  isCorrect: boolean,
  inspectedClueCount: number
): number {
  if (!isCorrect) {
    return 5;
  }
  const baseByDifficulty: Record<Difficulty, number> = {
    beginner: 30,
    intermediate: 45,
    expert: 65,
  };
  const inspectionBonus = Math.min(inspectedClueCount, 3) * 5;
  return baseByDifficulty[difficulty] + inspectionBonus;
}

export function getSecurityRank(totalXp: number): SecurityRank {
  let currentIndex = 0;
  for (let i = 0; i < RANKS.length; i += 1) {
    if (totalXp >= RANKS[i].minXp) {
      currentIndex = i;
    }
  }
  const current = RANKS[currentIndex];
  const next = RANKS[currentIndex + 1] ?? null;
  if (!next) {
    return {
      title: current.title,
      nextRankTitle: null,
      minXp: current.minXp,
      nextXp: current.minXp,
      progressRatio: 1,
    };
  }
  const span = next.minXp - current.minXp;
  const progressRatio = Math.max(0, Math.min(1, (totalXp - current.minXp) / span));
  return {
    title: current.title,
    nextRankTitle: next.title,
    minXp: current.minXp,
    nextXp: next.minXp,
    progressRatio,
  };
}

export interface QuizResultMetrics {
  correctCount: number;
  incorrectCount: number;
  totalCount: number;
  percentage: number;
  totalXp: number;
  performanceTier: string;
}

export function calculateQuizResults(
  answers: AnswerRecord[]
): QuizResultMetrics {
  const totalCount = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const incorrectCount = totalCount - correctCount;
  const percentage =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const totalXp = answers.reduce((sum, a) => sum + a.xpEarned, 0);

  let performanceTier = 'Needs Review';
  if (percentage === 100) {
    performanceTier = 'Perfect Score';
  } else if (percentage >= 80) {
    performanceTier = 'Expert Defender';
  } else if (percentage >= 60) {
    performanceTier = 'Sharp Analyst';
  } else if (percentage >= 40) {
    performanceTier = 'Developing Instincts';
  }

  return {
    correctCount,
    incorrectCount,
    totalCount,
    percentage,
    totalXp,
    performanceTier,
  };
}

export function applyQuizSessionToProgress(
  previous: UserProgress,
  difficulty: DifficultyFilter,
  answers: AnswerRecord[]
): {
  updated: UserProgress;
  sessionSummary: QuizSessionSummary;
  newlyUnlockedBadges: string[];
} {
  let streak = previous.currentStreak;
  let bestStreak = previous.bestStreak;
  let sessionXp = 0;
  let sessionCorrect = 0;
  let totalInspected = 0;

  const categoryStats = { ...previous.categoryStats };

  for (const answer of answers) {
    sessionXp += answer.xpEarned;
    totalInspected += answer.inspectedClueCount;

    const existingStat = categoryStats[answer.category] ?? { attempted: 0, correct: 0 };
    categoryStats[answer.category] = {
      attempted: existingStat.attempted + 1,
      correct: existingStat.correct + (answer.isCorrect ? 1 : 0),
    };

    if (answer.isCorrect) {
      sessionCorrect += 1;
      streak += 1;
      if (streak > bestStreak) {
        bestStreak = streak;
      }
    } else {
      streak = 0;
    }
  }

  const sessionSummary: QuizSessionSummary = {
    id: `quiz-${Date.now()}`,
    dateIso: new Date().toISOString(),
    difficulty,
    correctCount: sessionCorrect,
    totalCount: answers.length,
    xpEarned: sessionXp,
  };

  const updated: UserProgress = {
    ...previous,
    totalXp: previous.totalXp + sessionXp,
    quizzesCompleted: previous.quizzesCompleted + 1,
    emailsAnalyzed: previous.emailsAnalyzed + answers.length,
    correctAnswers: previous.correctAnswers + sessionCorrect,
    currentStreak: streak,
    bestStreak,
    categoryStats,
    recentQuizScores: [sessionSummary, ...previous.recentQuizScores].slice(0, 8),
  };

  const badgeSet = new Set(previous.unlockedBadges);
  const newlyUnlockedBadges: string[] = [];

  const unlock = (badgeId: string) => {
    if (!badgeSet.has(badgeId)) {
      badgeSet.add(badgeId);
      newlyUnlockedBadges.push(badgeId);
    }
  };

  if (updated.quizzesCompleted >= 1) {
    unlock('first-catch');
  }
  if (answers.length > 0 && sessionCorrect === answers.length) {
    unlock('eagle-eye');
  }
  if (updated.bestStreak >= 5) {
    unlock('streak-5');
  }
  if (totalInspected >= 5) {
    unlock('clue-hunter');
  }
  if (updated.totalXp >= 500) {
    unlock('cyber-sentinel');
  }
  if (updated.emailsAnalyzed >= 25) {
    unlock('veteran-analyst');
  }

  updated.unlockedBadges = Array.from(badgeSet);

  return { updated, sessionSummary, newlyUnlockedBadges };
}

export async function recordQuizCompletion(
  previous: UserProgress,
  difficulty: DifficultyFilter,
  answers: AnswerRecord[]
): Promise<{ updated: UserProgress; newlyUnlockedBadges: string[] }> {
  const { updated, sessionSummary, newlyUnlockedBadges } =
    applyQuizSessionToProgress(previous, difficulty, answers);

  await Promise.all([
    localDatabase.saveUserProgress(updated),
    localDatabase.insertQuizSession(sessionSummary),
  ]);

  return { updated, newlyUnlockedBadges };
}
