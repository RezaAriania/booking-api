import { ErrorRequestHandler } from 'express';
import { AppError } from '../common/errors';
import { ValidationError } from '../common/errors';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // If it were our own specific error
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err instanceof ValidationError && { details: err.details }),
      },
    });
  }

  // If the error was unexpected
  console.error('[Unhandled Error]', err);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
  });
};


