import { AppError } from '../middleware/errorHandler.js';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  const minimumLength = process.env.NODE_ENV === 'production' ? 64 : 32;
  if (!secret || secret.length < minimumLength || new Set(secret).size < 12 || secret === 'secret') {
    throw new AppError(`JWT_SECRET must be configured with at least ${minimumLength} characters`, 503);
  }
  return secret;
}
