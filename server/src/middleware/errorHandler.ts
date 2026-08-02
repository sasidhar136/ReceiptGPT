import { Request, Response, NextFunction } from 'express';

/**
 * Express error handler middleware.
 */
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error('Express Error Handler caught exception:', err);

  const statusCode = err.statusCode || err.status || 500;
  const errorMessage = err.message || 'An unexpected server error occurred.';

  res.status(statusCode).json({
    success: false,
    error: errorMessage,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
}
