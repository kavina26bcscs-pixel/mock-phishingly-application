import { localDatabase } from '../database';
import {
  AuthResult,
  LocalUserAccount,
  PublicUser,
  RegistrationFieldErrors,
  RegistrationInput,
} from '../models';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Computes a deterministic salted hash in pure TypeScript so passwords are
 * never stored in plaintext in local storage, without external dependencies.
 */
export function hashLocalPassword(password: string, salt: string): string {
  const input = `${salt}:${password}:phishingly_local_v1`;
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

export function validateRegistrationInput(
  input: RegistrationInput
): RegistrationFieldErrors {
  const errors: RegistrationFieldErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (!/[A-Za-z]/.test(input.password) || !/[0-9]/.test(input.password)) {
    errors.password = 'Include at least 1 letter and 1 number.';
  }

  if (input.confirmPassword.length === 0) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export async function registerLocalUser(
  input: RegistrationInput
): Promise<AuthResult> {
  const fieldErrors = validateRegistrationInput(input);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: 'Please fix the highlighted fields before continuing.',
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await localDatabase.findUserByEmail(normalizedEmail);
  if (existing) {
    return {
      ok: false,
      error: 'An account with this email already exists on this device.',
    };
  }

  const id = `user-${Date.now()}`;
  const passwordHash = hashLocalPassword(input.password, normalizedEmail);
  const account: LocalUserAccount = {
    id,
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    createdAtIso: new Date().toISOString(),
  };

  await localDatabase.insertUser(account);

  const publicUser: PublicUser = {
    id: account.id,
    name: account.name,
    email: account.email,
    createdAtIso: account.createdAtIso,
  };
  await localDatabase.setCurrentUser(publicUser);

  return { ok: true, user: publicUser };
}

export async function signOutLocalUser(): Promise<void> {
  await localDatabase.setCurrentUser(null);
}
