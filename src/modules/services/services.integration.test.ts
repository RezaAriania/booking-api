import request from 'supertest';
import type { Request, Response, NextFunction } from 'express';
import { app } from '../../app';
import { prisma } from '../../config/prisma';
import { Prisma } from '../../generated/prisma/client';

jest.mock('../../config/prisma', () => ({
  prisma: {
    service: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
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

const makeNotFoundError = () =>
  new Prisma.PrismaClientKnownRequestError('Record not found', {
    code: 'P2025',
    clientVersion: '7.0.0',
  });

const prismaRow = {
  id: 1,
  name: 'Haircut',
  price: 25,
  duration: 30,
  description: null as string | null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Services (Integration)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /services', () => {
    it('should return an empty list', async () => {
      (prisma.service.findMany as jest.Mock).mockResolvedValue([]);

      const res = await request(app).get('/services');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should return services with description normalized (null → omitted)', async () => {
      (prisma.service.findMany as jest.Mock).mockResolvedValue([
        prismaRow,
        {
          ...prismaRow,
          id: 2,
          name: 'Shave',
          description: 'Beard shave',
        },
      ]);

      const res = await request(app).get('/services');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].description).toBeUndefined();
      expect(res.body[1].description).toBe('Beard shave');
    });
  });

  describe('GET /services/:id', () => {
    it('should return a service when found', async () => {
      (prisma.service.findUnique as jest.Mock).mockResolvedValue(prismaRow);

      const res = await request(app).get('/services/1');

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(1);
      expect(res.body.name).toBe('Haircut');
    });

    it('should return 404 when service does not exist', async () => {
      (prisma.service.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app).get('/services/999');

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('should return 400 for invalid id', async () => {
      const res = await request(app).get('/services/not-a-number');

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /services', () => {
    it('should create a service', async () => {
      (prisma.service.create as jest.Mock).mockResolvedValue(prismaRow);

      const res = await request(app)
        .post('/services')
        .send({ name: 'Haircut', price: 25, duration: 30, description: 'Classic' });

      expect(res.status).toBe(201);
      expect(res.body.id).toBe(1);
    });

    it('should return 400 for invalid body', async () => {
      const res = await request(app)
        .post('/services')
        .send({ name: '', price: -5 });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('PATCH /services/:id', () => {
    it('should update the service', async () => {
      (prisma.service.update as jest.Mock).mockResolvedValue({
        ...prismaRow,
        name: 'Updated',
        price: 30,
      });

      const res = await request(app)
        .patch('/services/1')
        .send({ name: 'Updated', price: 30 });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated');
      expect(res.body.description).toBeUndefined();
    });

    it('should return 404 when service not found (Prisma P2025)', async () => {
      (prisma.service.update as jest.Mock).mockRejectedValue(makeNotFoundError());

      const res = await request(app)
        .patch('/services/999')
        .send({ name: 'X' });

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('should return 400 when body is empty (Zod refine)', async () => {
      const res = await request(app).patch('/services/1').send({});

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('DELETE /services/:id', () => {
    it('should delete the service and return 204', async () => {
      (prisma.service.delete as jest.Mock).mockResolvedValue(prismaRow);

      const res = await request(app).delete('/services/1');

      expect(res.status).toBe(204);
    });

    it('should return 404 when service not found (Prisma P2025)', async () => {
      (prisma.service.delete as jest.Mock).mockRejectedValue(makeNotFoundError());

      const res = await request(app).delete('/services/999');

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });
});