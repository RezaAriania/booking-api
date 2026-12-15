import request from 'supertest';
import { app } from '../../app'; 
import { prisma } from '../../config/prisma';

// Mocking Prisma Client to prevent access to the actual database 
jest.mock('../../config/prisma', () => ({
  prisma: {
    appointment: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
    service: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  },
}));

// Mocking the `authGuard` so that a real token is not required. 
jest.mock('../../middlewares/authGuard', () => ({
  authGuard: (req: any, _res: any, next: any) => {
    req.user = { id: 1, email: 'test@test.com', role: 'CUSTOMER' };
    next();
  },
}));

describe('POST /appointments (Integration)', () => {
  it('should return 404 if service does not exist', async () => {
    (prisma.service.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .post('/appointments')
      .send({ serviceId: 999, startTime: '2026-12-25T10:00:00.000Z' });

    expect(res.status).toBe(404);
  });

  it('should return 409 if time slot conflicts', async () => {
    (prisma.service.findUnique as jest.Mock).mockResolvedValue({
      id: 1, name: 'Haircut', price: 25, duration: 30, description: null,
    });
    (prisma.appointment.findFirst as jest.Mock).mockResolvedValue({
      id: 1, startTime: new Date(), endTime: new Date(), status: 'BOOKED', userId: 1, serviceId: 1,
    });

    const res = await request(app)
      .post('/appointments')
      .send({ serviceId: 1, startTime: '2026-12-25T10:00:00.000Z' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('TIME_CONFLICT');
  });

  it('should return 201 and create appointment', async () => {
    (prisma.service.findUnique as jest.Mock).mockResolvedValue({
      id: 1, name: 'Haircut', price: 25, duration: 30, description: null,
    });
    (prisma.appointment.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.appointment.create as jest.Mock).mockResolvedValue({
      id: 1, startTime: new Date('2026-12-25T10:00:00Z'), endTime: new Date('2026-12-25T10:30:00Z'),
      status: 'BOOKED', userId: 1, serviceId: 1,
    });

    const res = await request(app)
      .post('/appointments')
      .send({ serviceId: 1, startTime: '2026-12-25T10:00:00.000Z' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe(1);
  });
});