export const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const databaseUnavailable = ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', '3D000', '28P01', '42P01', '57P03']
    .includes(err.code);
  const knownApplicationError = err instanceof AppError;
  const message = databaseUnavailable
    ? 'The SQLite database is unavailable or not initialized. Check DATABASE_PATH and run the backend migrations.'
    : status >= 500 && !knownApplicationError
      ? 'An unexpected server error occurred'
      : err.message || 'Internal Server Error';

  // Avoid logging SQL details, bound values, or other user-submitted data.
  if (!knownApplicationError && status >= 500) {
    console.error('Unexpected request failure', { status, code: err.code || undefined });
  }

  res.status(databaseUnavailable ? 503 : status).json({
    error: {
      status: databaseUnavailable ? 503 : status,
      message,
    },
  });
};

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}
