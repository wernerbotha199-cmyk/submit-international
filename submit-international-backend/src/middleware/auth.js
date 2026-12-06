import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwt.js';
import { AppError } from './errorHandler.js';

export const requireAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new AppError('No authentication token provided', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (error) {
    if (error.statusCode === 503) return next(error);
    return next(new AppError('Invalid or expired token', 401));
  }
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
