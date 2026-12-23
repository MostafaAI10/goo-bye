export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return email.length <= 150 && EMAIL_PATTERN.test(email.trim());
}

function emailError(email: string): string | undefined {
  if (!email.trim()) return "Enter your e-mail address.";
  if (!isValidEmail(email)) return "Enter a valid e-mail address, like name@example.com.";
  return undefined;
}

export function fullNameError(fullName: string): string | undefined {
  const name = fullName.trim();
  if (!name) return "Enter your full name.";
  if (name.length > 100) return "Use 100 characters or fewer for your name.";
  return undefined;
}

export interface RegisterInput {
  fullName: string;
  email: string;
}

/** REG-2: every field filled and a valid e-mail. The password is checked on the secure password step. */
export function validateRegister(input: RegisterInput): FieldErrors<keyof RegisterInput> {
  const errors: FieldErrors<keyof RegisterInput> = {};
  const name = fullNameError(input.fullName);
  if (name) errors.fullName = name;
  const email = emailError(input.email);
  if (email) errors.email = email;
  return errors;
}

export interface LoginInput {
  email: string;
}

export function validateLogin(input: LoginInput): FieldErrors<keyof LoginInput> {
  const errors: FieldErrors<keyof LoginInput> = {};
  const email = emailError(input.email);
  if (email) errors.email = email;
  return errors;
}
