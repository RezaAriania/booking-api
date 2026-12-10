import type { Request, Response, NextFunction } from 'express';
import { authService } from './auth.container';
import { loginSchema, registerSchema } from './auth.schema';
import { ValidationError } from '../../common/errors';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid data', parsed.error.issues);

      const token = await authService.register(parsed.data);
      res.status(201).json({ message: 'User registered successfully', token });
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid data', parsed.error.issues);

      const token = await authService.login(parsed.data);
      res.json({ message: 'Login successful', token });
    } catch (err) {
      next(err);
    }
  },
};