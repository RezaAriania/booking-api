import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../common/errors';

// We extend the Express Request interface so that we can add the logged-in user's information to it.
export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export function authGuard(req: AuthRequest, _res: Response, next: NextFunction) {
  // 1. Reading the Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized: No token provided', 401, 'UNAUTHORIZED'));
  }

  // 2. Extracting the token from the header
  const token = authHeader.slice('Bearer '.length);


  try {
    // 3. Verifying the token and extracting the payload
    const decoded = jwt.verify(token, env.JWT_SECRET) as unknown as {
      id: number;
      email: string;
      role: string;
    };

    // 4. Adding the user information to the request object so that it can be accessed in the controllers
    req.user = decoded;
    next();
  } catch (error) {
    return next(new AppError('Unauthorized: Invalid token', 401, 'INVALID_TOKEN'));
  }
}