import request from 'supertest';
import type { Request, Response, NextFunction } from 'express';
import { app } from '../../app';
import { prisma } from '../../config/prisma';

const futureWorkingTime = (daysFromNow = 7): Date => {
  const d = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  d.setUTCHours(10, 0, 0, 0);
  return d;
};

const addMinutes = (date: Date, minutes: number): Date =>
  new Date(date.getTime() + minutes * 60 * 1000);

jest.mock('../../config/prisma', () => ({
  prisma: {
    appointment: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    service: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock('../../middlewares/authGuard', () => ({
  authGuard: (
    req: Request & { user?: { id: number; email: string; role: string } },
    _res: Response,
    next: NextFunction,
  ) => {
    req.user = { id: 1, email: 'test@test.com', role: 'CUSTOMER' };
    next();
  },
}));

describe('POST /appointments (Integration)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 404 if service does not exist', async () => {
    (prisma.service.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .post('/appointments')
      .send({ serviceId: 999, startTime: futureWorkingTime().toISOString() });

    expect(res.status).toBe(404);
  });

  it('should return 409 if time slot conflicts', async () => {
    (prisma.service.findUnique as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'Haircut',
      price: 25,
      duration: 30,
      description: null,
    });
    (prisma.appointment.findFirst as jest.Mock).mockResolvedValue({
      id: 1,
      startTime: new Date(),
      endTime: new Date(),
      status: 'BOOKED',
      userId: 1,
      serviceId: 1,
    });

    const res = await request(app)
      .post('/appointments')
      .send({ serviceId: 1, startTime: futureWorkingTime().toISOString() });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('TIME_CONFLICT');
  });

  it('should return 201 and create appointment', async () => {
    const start = futureWorkingTime();
    const end = addMinutes(start, 30);

    (prisma.service.findUnique as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'Haircut',
      price: 25,
      duration: 30,
      description: null,
    });
    (prisma.appointment.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.appointment.create as jest.Mock).mockResolvedValue({
      id: 1,
      startTime: start,
      endTime: end,
      status: 'BOOKED',
      userId: 1,
      serviceId: 1,
    });

    const res = await request(app)
      .post('/appointments')
      .send({ serviceId: 1, startTime: start.toISOString() });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe(1);
  });
});