export interface LocalUserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAtIso: string;
}

export type PublicUser = Omit<LocalUserAccount, 'passwordHash'>;

export interface RegistrationInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegistrationFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface AuthResult {
  ok: boolean;
  user?: PublicUser;
  error?: string;
}
