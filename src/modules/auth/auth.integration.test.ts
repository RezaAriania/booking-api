import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { app } from '../../app';
import { prisma } from '../../config/prisma';

jest.mock('../../config/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    service: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    appointment: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn() },
  },
}));

jest.mock('bcrypt');
jest.mock('jsonwebtoken');

describe('Auth Endpoints (Integration)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    it('should return 400 for invalid body', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({ name: 'A', email: 'not-an-email', password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 409 if email already exists', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        name: 'Existing',
        email: 'test@test.com',
        password: 'hashed',
        role: 'CUSTOMER',
      });

      const res = await request(app)
        .post('/auth/register')
        .send({ name: 'Bahram', email: 'test@test.com', password: 'password123' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_IN_USE');
    });

    it('should return 201 and token on success', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 1,
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'hashed-password',
        role: 'CUSTOMER',
      });

      const res = await request(app)
        .post('/auth/register')
        .send({ name: 'Bahram', email: 'bahram@test.com', password: 'password123' });

      expect(res.status).toBe(201);
      expect(res.body.token).toBe('mock-jwt-token');
    });
  });

  describe('POST /auth/login', () => {
    it('should return 401 if user does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'nobody@test.com', password: 'password123' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should return 200 and token on valid login', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'hashed-password',
        role: 'CUSTOMER',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'bahram@test.com', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBe('mock-jwt-token');
    });
  });
});