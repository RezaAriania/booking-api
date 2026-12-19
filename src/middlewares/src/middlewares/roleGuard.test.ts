import type { Response, NextFunction } from 'express';
import { roleGuard } from '../../roleGuard';
import type { AuthRequest } from '../../authGuard';
import { AppError } from '../../../common/errors';

describe('roleGuard middleware', () => {
  const res = {} as Response;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 401 if req.user is missing', () => {
    const req = {} as AuthRequest;
    roleGuard('ADMIN')(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    const err = (next as jest.Mock).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
  });

  it('should return 403 if user role is not allowed', () => {
    const req = { user: { id: 1, email: 'a@b.com', role: 'CUSTOMER' } } as AuthRequest;
    roleGuard('STAFF', 'ADMIN')(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    const err = (next as jest.Mock).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(403);
  });

  it('should call next() if role is allowed', () => {
    const req = { user: { id: 1, email: 'a@b.com', role: 'ADMIN' } } as AuthRequest;
    roleGuard('STAFF', 'ADMIN')(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });
});