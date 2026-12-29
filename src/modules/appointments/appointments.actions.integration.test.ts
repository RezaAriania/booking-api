import type { Request, Response, NextFunction } from 'express';
import request from 'supertest';
import { app } from '../../app';
import { prisma } from '../../config/prisma';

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
    const headerRole = req.headers['x-test-role'];
    const role = typeof headerRole === 'string' ? headerRole : 'CUSTOMER';

    req.user = {
      id: 1,
      email: 'test@test.com',
      role,
    };
    next();
  },
}));

describe('Appointment Actions (Integration)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /appointments/:id', () => {
    it('should return 200 for owner', async () => {
      (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
        id: 10,
        startTime: new Date('2026-12-25T10:00:00Z'),
        endTime: new Date('2026-12-25T10:30:00Z'),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      const res = await request(app).get('/appointments/10');
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(10);
    });

    it('should return 403 if not owner', async () => {
      (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
        id: 10,
        startTime: new Date(),
        endTime: new Date(),
        status: 'BOOKED',
        userId: 2,
        serviceId: 1,
      });

      const res = await request(app).get('/appointments/10');
      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /appointments/:id/cancel', () => {
    it('should cancel appointment', async () => {
      (prisma.appointment.findUnique as jest.Mock)
        .mockResolvedValueOnce({
          id: 10,
          startTime: new Date('2026-12-25T10:00:00Z'),
          endTime: new Date('2026-12-25T10:30:00Z'),
          status: 'BOOKED',
          userId: 1,
          serviceId: 1,
        })
        .mockResolvedValueOnce({
          id: 10,
          startTime: new Date('2026-12-25T10:00:00Z'),
          endTime: new Date('2026-12-25T10:30:00Z'),
          status: 'CANCELLED',
          userId: 1,
          serviceId: 1,
        });
      (prisma.appointment.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app).patch('/appointments/10/cancel');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('CANCELLED');
    });
  });

  describe('PATCH /appointments/:id/complete', () => {
    it('should return 403 for CUSTOMER role', async () => {
      const res = await request(app).patch('/appointments/10/complete');
      expect(res.status).toBe(403);
    });

    it('should return 400 if appointment has not ended yet (ADMIN)', async () => {
      const future = new Date(Date.now() + 3600_000);
      (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
        id: 10,
        startTime: future,
        endTime: new Date(future.getTime() + 1800_000),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      const res = await request(app)
        .patch('/appointments/10/complete')
        .set('x-test-role', 'ADMIN');

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('APPOINTMENT_NOT_FINISHED');
    });

    it('should complete appointment (ADMIN)', async () => {
      (prisma.appointment.findUnique as jest.Mock)
        .mockResolvedValueOnce({
          id: 10,
          startTime: new Date('2020-01-01T10:00:00Z'),
          endTime: new Date('2020-01-01T10:30:00Z'),
          status: 'BOOKED',
          userId: 1,
          serviceId: 1,
        })
        .mockResolvedValueOnce({
          id: 10,
          startTime: new Date('2020-01-01T10:00:00Z'),
          endTime: new Date('2020-01-01T10:30:00Z'),
          status: 'COMPLETED',
          userId: 1,
          serviceId: 1,
          completedAt: new Date(),
        });
      (prisma.appointment.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .patch('/appointments/10/complete')
        .set('x-test-role', 'ADMIN');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('COMPLETED');
    });
  });
});