import type { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authGuard, type AuthRequest } from './authGuard';
import { AppError } from '../common/errors';

jest.mock('jsonwebtoken');

describe('authGuard middleware', () => {
  const res = {} as Response;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 401 if no Authorization header', () => {
    const req = { headers: {} } as AuthRequest;

    authGuard(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    const err = (next as jest.Mock).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
  });

  it('should return 401 if header does not start with Bearer', () => {
    const req = {
      headers: { authorization: 'Token abc123' },
    } as unknown as AuthRequest;

    authGuard(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    const err = (next as jest.Mock).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
  });

  it('should return 401 INVALID_TOKEN if token is invalid', () => {
    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('invalid token');
    });

    const req = {
      headers: { authorization: 'Bearer invalid-token' },
    } as unknown as AuthRequest;

    authGuard(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    const err = (next as jest.Mock).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('INVALID_TOKEN');
  });

  it('should attach decoded user to req and call next() on valid token', () => {
    (jwt.verify as jest.Mock).mockReturnValue({
      id: 42,
      email: 'user@test.com',
      role: 'ADMIN',
    });

    const req = {
      headers: { authorization: 'Bearer valid-token' },
    } as unknown as AuthRequest;

    authGuard(req, res, next);

    expect(req.user).toEqual({
      id: 42,
      email: 'user@test.com',
      role: 'ADMIN',
    });
    expect(next).toHaveBeenCalledWith();
  });
});