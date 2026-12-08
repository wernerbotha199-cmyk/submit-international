import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwt.js';
import { AppError } from './errorHandler.js';
import db from '../config/database.js';

export const requireAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new AppError('No authentication token provided', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret());
    // Deactivation and super-admin changes take effect immediately, not at token expiry.
    const account = db.sqlite?.prepare('SELECT is_active, is_super_admin, role FROM users WHERE id = ?').get(decoded.userId);
    if (account && !account.is_active) return next(new AppError('This account has been deactivated', 401));
    req.user = account ? { ...decoded, role: account.role, isSuperAdmin: Boolean(account.is_super_admin) } : decoded;
    next();
  } catch (error) {
    if (error.statusCode === 503) return next(error);
    return next(new AppError('Invalid or expired token', 401));
  }
};

export const requireSuperAdmin = (req, _res, next) => {
  if (!req.user) return next(new AppError('User not authenticated', 401));
  if (!req.user.isSuperAdmin) return next(new AppError('Platform administrator access required', 403));
  return next();
};

export const requireRole = (roles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('User not authenticated', 401));
  }

  if (!roles.includes(req.user.role)) {
    return next(new AppError('Insufficient permissions', 403));
  }

  next();
};

export const requireOnboardingComplete = (req, _res, next) => {
  if (req.user?.onboardingComplete === false) {
    return next(new AppError('Complete or skip workspace onboarding before using this feature', 403));
  }
  return next();
};
