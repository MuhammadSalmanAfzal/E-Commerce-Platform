import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_dev_mode_only';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface JwtPayload {
  userId: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  sessionId?: string;
}

export const signToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as any,
  });
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
};

export interface PasswordResetPayload {
  userId: string;
  email: string;
  purpose: 'password_reset';
}

export const signPasswordResetToken = (payload: Omit<PasswordResetPayload, 'purpose'>): string => {
  return jwt.sign({ ...payload, purpose: 'password_reset' }, JWT_SECRET, {
    expiresIn: '15m',
  });
};

export const verifyPasswordResetToken = (token: string): PasswordResetPayload => {
  const decoded = jwt.verify(token, JWT_SECRET) as PasswordResetPayload;
  if (decoded.purpose !== 'password_reset') {
    throw new Error('Invalid reset token');
  }
  return decoded;
};
