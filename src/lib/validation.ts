import { PASSWORD_MIN_LENGTH } from "./config";

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return email.length <= 150 && EMAIL_PATTERN.test(email.trim());
}

/** REG-2: at least 8 characters including a letter and a digit. */
export function isValidPassword(password: string): boolean {
  return (
    password.length >= PASSWORD_MIN_LENGTH && /[A-Za-z]/.test(password) && /\d/.test(password)
  );
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export function validateRegister(input: RegisterInput): FieldErrors<keyof RegisterInput> {
  const errors: FieldErrors<keyof RegisterInput> = {};
  const name = input.fullName.trim();
  if (!name) errors.fullName = "Enter your full name.";
  else if (name.length > 100) errors.fullName = "Use 100 characters or fewer for your name.";

  if (!input.email.trim()) errors.email = "Enter your e-mail address.";
  else if (!isValidEmail(input.email))
    errors.email = "Enter a valid e-mail address, like name@example.com.";

  if (!input.password) errors.password = "Enter a password.";
  else if (!isValidPassword(input.password))
    errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters, including a letter and a digit.`;
  return errors;
}

export interface LoginInput {
  email: string;
  password: string;
}

export function validateLogin(input: LoginInput): FieldErrors<keyof LoginInput> {
  const errors: FieldErrors<keyof LoginInput> = {};
  if (!input.email.trim()) errors.email = "Enter your e-mail address.";
  else if (!isValidEmail(input.email))
    errors.email = "Enter a valid e-mail address, like name@example.com.";
  if (!input.password) errors.password = "Enter your password.";
  return errors;
}
