import type { Response, NextFunction } from 'express';
import type { AuthRequest } from './authGuard';
import { AppError } from '../common/errors';

export function roleGuard(...allowedRoles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Unauthorized', 401, 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient permissions', 403, 'FORBIDDEN'));
    }

    next();
  };
}