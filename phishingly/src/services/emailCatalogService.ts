import { QUIZ_EMAILS } from '../data/emails';
import { Difficulty, PhishingCategory, QuizEmail } from '../models';

export function getAllEmails(): QuizEmail[] {
  return QUIZ_EMAILS;
}

export function getEmailsByDifficulty(difficulty: Difficulty): QuizEmail[] {
  return QUIZ_EMAILS.filter((email) => email.difficulty === difficulty);
}

export function getEmailsByCategory(category: PhishingCategory): QuizEmail[] {
  return QUIZ_EMAILS.filter((email) => email.category === category);
}
