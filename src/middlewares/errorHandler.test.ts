import type { Request, Response, NextFunction } from 'express';
import { errorHandler } from './errorHandler';
import { AppError, NotFoundError, ValidationError } from '../common/errors';
import { Prisma } from '../generated/prisma/client';

describe('errorHandler middleware', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should handle AppError with correct status and code', () => {
    const err = new NotFoundError('Service', 99);

    errorHandler(err, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'NOT_FOUND',
        message: 'Service with id 99 not found',
      },
    });
  });

  it('should handle ValidationError and include details', () => {
    const err = new ValidationError('Invalid data', [{ path: ['name'], message: 'Required' }]);

    errorHandler(err, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid data',
        details: [{ path: ['name'], message: 'Required' }],
      },
    });
  });

  it('should map Prisma P2002 to 409 UNIQUE_CONFLICT', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '7.0.0',
    });

    errorHandler(err, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'UNIQUE_CONFLICT',
        message: 'A record with this information already exists.',
      },
    });
  });

  it('should map Prisma P2004 with appointment_no_overlap to 409 TIME_CONFLICT', () => {
    const err = new Prisma.PrismaClientKnownRequestError(
      'Exclusion constraint violation',
      {
        code: 'P2004',
        clientVersion: '7.0.0',
        meta: { database_error: 'conflicting key value violates exclusion constraint "appointment_no_overlap"' },
      },
    );

    errorHandler(err, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'TIME_CONFLICT',
        message: 'This time slot is already booked. Please choose another time.',
      },
    });
  });

  it('should map Prisma P2010 with database code 23P01 to 409 TIME_CONFLICT', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Raw query failed', {
      code: 'P2010',
      clientVersion: '7.0.0',
      meta: { code: '23P01' },
    });

    errorHandler(err, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'TIME_CONFLICT',
        message: 'This time slot is already booked. Please choose another time.',
      },
    });
  });

  it('should return 500 for unexpected errors and log them', () => {
    const err = new Error('Something unexpected');

    errorHandler(err, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong',
      },
    });
    expect(console.error).toHaveBeenCalled();
  });
});