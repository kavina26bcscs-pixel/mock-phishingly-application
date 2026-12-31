export type Difficulty = 'beginner' | 'intermediate' | 'expert';

export type DifficultyFilter = Difficulty | 'mixed';

export type PhishingCategory =
  | 'Spoofed Domain'
  | 'Urgency & Fear'
  | 'Credential Harvesting'
  | 'CEO Fraud / BEC'
  | 'Malicious Attachment'
  | 'OAuth & MFA Fatigue'
  | 'Legitimate';

export type ClueTargetArea = 'sender' | 'replyTo' | 'subject' | 'body' | 'link' | 'attachment';

export interface EmailClue {
  id: string;
  title: string;
  detail: string;
  targetArea: ClueTargetArea;
  isRedFlag: boolean;
}

export interface EmailCtaButton {
  label: string;
  displayUrl: string;
  actualUrl: string;
}

export interface EmailAttachment {
  fileName: string;
  fileSize: string;
  fileType: string;
  riskNote: string;
}

export interface QuizEmail {
  id: string;
  difficulty: Difficulty;
  category: PhishingCategory;
  isPhishing: boolean;
  senderName: string;
  senderEmail: string;
  replyTo?: string;
  subject: string;
  timestamp: string;
  previewText: string;
  greeting: string;
  bodyParagraphs: string[];
  signOff: string;
  ctaButton?: EmailCtaButton;
  attachment?: EmailAttachment;
  clues: EmailClue[];
  explanation: string;
  proTip: string;
}

export interface AnswerRecord {
  emailId: string;
  category: PhishingCategory;
  difficulty: Difficulty;
  isPhishing: boolean;
  userGuessedPhishing: boolean;
  isCorrect: boolean;
  inspectedClueCount: number;
  xpEarned: number;
}

export interface CategoryStat {
  attempted: number;
  correct: number;
}

export interface UserProgress {
  totalXp: number;
  quizzesCompleted: number;
  emailsAnalyzed: number;
  correctAnswers: number;
  currentStreak: number;
  bestStreak: number;
  unlockedBadges: string[];
  categoryStats: Record<string, CategoryStat>;
  recentQuizScores: Array<{
    id: string;
    dateIso: string;
    difficulty: DifficultyFilter;
    correctCount: number;
    totalCount: number;
    xpEarned: number;
  }>;
  themeMode: 'dark' | 'light';
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface TacticsGuideItem {
  id: string;
  category: PhishingCategory;
  severity: 'High' | 'Critical' | 'Moderate';
  summary: string;
  howAttackersDoIt: string;
  realExample: string;
  howToSpotIt: string[];
}

export type AppTab = 'home' | 'quiz' | 'learn' | 'profile';
