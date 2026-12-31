import { localDatabase } from '../database';
import {
  AuthResult,
  LocalSession,
  LocalUserAccount,
  LoginFieldErrors,
  LoginInput,
  PublicUser,
  RecoveryFieldErrors,
  RecoveryInput,
  RecoveryLookupResult,
  RegistrationFieldErrors,
  RegistrationInput,
} from '../models';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const RECOVERY_QUESTIONS: string[] = [
  'What was the name of your first pet?',
  'What city were you born in?',
  'What is your favorite security tool or OS?',
];

/**
 * Computes a deterministic salted hash in pure TypeScript so passwords and
 * recovery answers are never stored in plaintext in local storage.
 */
export function hashLocalPassword(secret: string, salt: string): string {
  const input = `${salt}:${secret}:phishingly_local_v1`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i << 3);
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

function validatePasswordStrength(password: string): string | undefined {
  if (password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Include at least 1 letter and 1 number.';
  }
  return undefined;
}

export function validateRegistrationInput(
  input: RegistrationInput
): RegistrationFieldErrors {
  const errors: RegistrationFieldErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedAnswer = input.recoveryAnswer.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const passwordError = validatePasswordStrength(input.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (input.confirmPassword.length === 0) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (trimmedAnswer.length < 2) {
    errors.recoveryAnswer =
      'Please enter a recovery answer (at least 2 characters).';
  }

  return errors;
}

export async function registerLocalUser(
  input: RegistrationInput
): Promise<AuthResult> {
  try {
    const fieldErrors = validateRegistrationInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        error: 'Please fix the highlighted fields before continuing.',
      };
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await localDatabase.findUserByEmail(normalizedEmail);
    if (existing) {
      return {
        ok: false,
        errorCode: 'DUPLICATE_EMAIL',
        error:
          'An account with this email is already registered. Please sign in instead.',
      };
    }

    const id = `user-${Date.now()}`;
    const passwordHash = hashLocalPassword(input.password, normalizedEmail);
    const recoveryAnswerHash = hashLocalPassword(
      input.recoveryAnswer.trim().toLowerCase(),
      `recovery:${normalizedEmail}`
    );

    const account: LocalUserAccount = {
      id,
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      recoveryQuestion: input.recoveryQuestion,
      recoveryAnswerHash,
      createdAtIso: new Date().toISOString(),
    };

    await localDatabase.insertUser(account);

    const publicUser: PublicUser = {
      id: account.id,
      name: account.name,
      email: account.email,
      recoveryQuestion: account.recoveryQuestion,
      createdAtIso: account.createdAtIso,
    };
    await localDatabase.setSession(createLocalSession(publicUser));

    return { ok: true, user: publicUser };
  } catch {
    return {
      ok: false,
      errorCode: 'STORAGE_ERROR',
      error: 'Could not save your account locally. Please try again.',
    };
  }
}

export function validateLoginInput(input: LoginInput): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const trimmedEmail = input.email.trim();

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.password.length === 0) {
    errors.password = 'Please enter your password.';
  }

  return errors;
}

export async function loginLocalUser(input: LoginInput): Promise<AuthResult> {
  try {
    const fieldErrors = validateLoginInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        error: 'Please enter a valid email and password.',
      };
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const account = await localDatabase.findUserByEmail(normalizedEmail);
    if (!account) {
      return {
        ok: false,
        errorCode: 'ACCOUNT_NOT_FOUND',
        error:
          'No local account found for this email. Please create an account first.',
      };
    }

    const candidateHash = hashLocalPassword(input.password, normalizedEmail);
    if (candidateHash !== account.passwordHash) {
      return {
        ok: false,
        errorCode: 'INCORRECT_PASSWORD',
        error: 'Incorrect password. Please check your password and try again.',
      };
    }

    const publicUser: PublicUser = {
      id: account.id,
      name: account.name,
      email: account.email,
      recoveryQuestion: account.recoveryQuestion,
      createdAtIso: account.createdAtIso,
    };
    await localDatabase.setSession(createLocalSession(publicUser));

    return { ok: true, user: publicUser };
  } catch {
    return {
      ok: false,
      errorCode: 'STORAGE_ERROR',
      error: 'Unable to verify credentials locally. Please try again.',
    };
  }
}

export async function lookupRecoveryAccount(
  email: string
): Promise<RecoveryLookupResult> {
  try {
    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        error: 'Please enter a valid email address.',
      };
    }

    const normalizedEmail = trimmedEmail.toLowerCase();
    const account = await localDatabase.findUserByEmail(normalizedEmail);
    if (!account) {
      return {
        ok: false,
        errorCode: 'ACCOUNT_NOT_FOUND',
        error: 'No local account found for this email address.',
      };
    }

    if (account.recoveryQuestion && account.recoveryAnswerHash) {
      return {
        ok: true,
        email: account.email,
        question: account.recoveryQuestion,
        usesNameFallback: false,
      };
    }

    return {
      ok: true,
      email: account.email,
      question: 'Verify the Full Name registered on this local account:',
      usesNameFallback: true,
    };
  } catch {
    return {
      ok: false,
      errorCode: 'STORAGE_ERROR',
      error: 'Unable to look up local account. Please try again.',
    };
  }
}

export function validateRecoveryReset(
  input: RecoveryInput
): RecoveryFieldErrors {
  const errors: RecoveryFieldErrors = {};

  if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.recoveryAnswer.trim().length < 2) {
    errors.recoveryAnswer = 'Please enter your recovery answer.';
  }

  const passwordError = validatePasswordStrength(input.newPassword);
  if (passwordError) {
    errors.newPassword = passwordError;
  }

  if (input.confirmNewPassword.length === 0) {
    errors.confirmNewPassword = 'Please confirm your new password.';
  } else if (input.newPassword !== input.confirmNewPassword) {
    errors.confirmNewPassword = 'Passwords do not match.';
  }

  return errors;
}

export async function resetLocalPassword(
  input: RecoveryInput
): Promise<AuthResult> {
  try {
    const fieldErrors = validateRecoveryReset(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        error: 'Please fix the highlighted fields.',
      };
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const account = await localDatabase.findUserByEmail(normalizedEmail);
    if (!account) {
      return {
        ok: false,
        errorCode: 'ACCOUNT_NOT_FOUND',
        error: 'No local account found for this email address.',
      };
    }

    const normalizedAnswer = input.recoveryAnswer.trim().toLowerCase();
    let verified = false;

    if (account.recoveryAnswerHash) {
      const candidateAnswerHash = hashLocalPassword(
        normalizedAnswer,
        `recovery:${normalizedEmail}`
      );
      verified = candidateAnswerHash === account.recoveryAnswerHash;
    } else {
      verified = normalizedAnswer === account.name.trim().toLowerCase();
    }

    if (!verified) {
      return {
        ok: false,
        errorCode: 'INCORRECT_RECOVERY_ANSWER',
        error: 'Recovery answer does not match our local records.',
      };
    }

    const newPasswordHash = hashLocalPassword(
      input.newPassword,
      normalizedEmail
    );
    const updated = await localDatabase.updateUserPassword(
      normalizedEmail,
      newPasswordHash
    );
    if (!updated) {
      return {
        ok: false,
        errorCode: 'STORAGE_ERROR',
        error: 'Could not update your password locally.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      errorCode: 'STORAGE_ERROR',
      error: 'Unable to reset password locally. Please try again.',
    };
  }
}

function createLocalSession(user: PublicUser): LocalSession {
  const nowIso = new Date().toISOString();
  const token = hashLocalPassword(
    `${user.id}:${nowIso}:${Math.random()}`,
    user.email
  );
  return {
    user,
    sessionToken: token,
    issuedAtIso: nowIso,
    lastActiveAtIso: nowIso,
  };
}

export async function restoreLocalSession(): Promise<PublicUser | null> {
  try {
    const session = await localDatabase.getSession();
    if (session?.user) {
      const account = await localDatabase.findUserByEmail(session.user.email);
      if (!account) {
        await localDatabase.setSession(null);
        return null;
      }
      await localDatabase.setSession({
        ...session,
        lastActiveAtIso: new Date().toISOString(),
      });
      return session.user;
    }

    const legacyUser = await localDatabase.getCurrentUser();
    if (legacyUser) {
      const account = await localDatabase.findUserByEmail(legacyUser.email);
      if (!account) {
        await localDatabase.setSession(null);
        return null;
      }
      const migrated = createLocalSession(legacyUser);
      await localDatabase.setSession(migrated);
      return legacyUser;
    }

    return null;
  } catch {
    return null;
  }
}

export async function updateLocalProfile(
  currentEmail: string,
  newName: string,
  newEmail: string
): Promise<AuthResult> {
  const trimmedName = newName.trim();
  const trimmedEmail = newEmail.trim().toLowerCase();

  if (trimmedName.length < 2) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      error: 'Name must be at least 2 characters.',
    };
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      error: 'Please enter a valid email address.',
    };
  }

  if (trimmedEmail !== currentEmail.trim().toLowerCase()) {
    const existing = await localDatabase.findUserByEmail(trimmedEmail);
    if (existing) {
      return {
        ok: false,
        errorCode: 'DUPLICATE_EMAIL',
        error: 'Another local account already uses this email.',
      };
    }
  }

  const updated = await localDatabase.updateUserProfile(
    currentEmail,
    trimmedName,
    trimmedEmail
  );
  if (!updated) {
    return {
      ok: false,
      errorCode: 'STORAGE_ERROR',
      error: 'Could not update local profile.',
    };
  }

  return { ok: true, user: updated };
}

export async function signOutLocalUser(): Promise<void> {
  await localDatabase.setSession(null);
}
