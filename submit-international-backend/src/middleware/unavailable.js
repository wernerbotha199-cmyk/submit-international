import { AppError } from './errorHandler.js';

export const unavailable = (moduleName) => (_req, _res, next) => {
  next(new AppError(`${moduleName} is not configured for this deployment. No operational data is being reported.`, 503));
};
