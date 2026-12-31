export interface LocalUserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  recoveryQuestion?: string;
  recoveryAnswerHash?: string;
  createdAtIso: string;
}

export type PublicUser = Omit<
  LocalUserAccount,
  'passwordHash' | 'recoveryAnswerHash'
>;

export interface LocalSession {
  user: PublicUser;
  sessionToken: string;
  issuedAtIso: string;
  lastActiveAtIso: string;
}

export interface RegistrationInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  recoveryQuestion: string;
  recoveryAnswer: string;
}

export interface RegistrationFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  recoveryAnswer?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface RecoveryInput {
  email: string;
  recoveryAnswer: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface RecoveryFieldErrors {
  email?: string;
  recoveryAnswer?: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

export type AuthErrorCode =
  | 'VALIDATION_ERROR'
  | 'DUPLICATE_EMAIL'
  | 'ACCOUNT_NOT_FOUND'
  | 'INCORRECT_PASSWORD'
  | 'INCORRECT_RECOVERY_ANSWER'
  | 'STORAGE_ERROR';

export interface AuthResult {
  ok: boolean;
  user?: PublicUser;
  error?: string;
  errorCode?: AuthErrorCode;
}

export interface RecoveryLookupResult {
  ok: boolean;
  email?: string;
  question?: string;
  usesNameFallback?: boolean;
  error?: string;
  errorCode?: AuthErrorCode;
}
