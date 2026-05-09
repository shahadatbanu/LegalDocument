import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const tokenService = {
  generateToken(userId: string, expiresIn: string = '7d'): string {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'secret', { expiresIn });
  },

  generateVerificationToken(): { token: string; hashedToken: string } {
    const token = uuidv4();
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    return { token, hashedToken };
  },

  generateResetToken(): { token: string; hashedToken: string } {
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    return { token, hashedToken };
  },

  generateSigningToken(): string {
    return uuidv4();
  },

  generateUniqueId(prefix: string = ''): string {
    const id = uuidv4().split('-').join('').slice(0, 8).toUpperCase();
    return prefix ? `${prefix}-${id}` : id;
  }
};
