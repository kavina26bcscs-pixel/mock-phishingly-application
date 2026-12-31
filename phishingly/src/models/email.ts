export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type DifficultyFilter = Difficulty | 'mixed';

export type PhishingCategory =
  | 'Phishing Emails'
  | 'Email Spoofing'
  | 'Suspicious Links'
  | 'Fake Attachments'
  | 'Social Engineering'
  | 'Common Warning Signs'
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

export interface QuizOption {
  id: string;
  label: string;
  isCorrect: boolean;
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
