export interface PasswordRule {
  label: string;
  met: boolean;
}

export const getPasswordRules = (password: string): PasswordRule[] => [
  { label: 'At least 8 characters', met: password.length >= 8 },
  { label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
  { label: 'One number (0-9)', met: /[0-9]/.test(password) },
  { label: 'One special symbol (!@#$...)', met: /[^A-Za-z0-9]/.test(password) },
];

export const isStrongPassword = (password: string): boolean =>
  getPasswordRules(password).every((rule) => rule.met);
