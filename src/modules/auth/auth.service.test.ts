import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AuthService } from './auth.service';
import type { AuthRepository } from './auth.repository';
import { AppError } from '../../common/errors';

// Mocking `bcrypt` and `jsonwebtoken` to ensure tests are fast and isolated.
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

const mockAuthRepo: jest.Mocked<AuthRepository> = {
  findByEmail: jest.fn(),
  create: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(mockAuthRepo);
  });

  describe('register', () => {
    it('should throw EMAIL_IN_USE if email already exists', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue({
        id: 1,
        name: 'Existing',
        email: 'test@test.com',
        password: 'hashed',
        role: 'CUSTOMER',
      });

      await expect(
        service.register({
          name: 'New User',
          email: 'test@test.com',
          password: 'password123',
        }),
      ).rejects.toThrow(AppError);
    });

    it('should hash password, create user, and return token', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

      mockAuthRepo.create.mockResolvedValue({
        id: 1,
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'hashed-password',
        role: 'CUSTOMER',
      });

      const token = await service.register({
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'password123',
      });

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockAuthRepo.create).toHaveBeenCalledWith({
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'hashed-password',
      });
      expect(token).toBe('mock-jwt-token');
    });
  });

  describe('login', () => {
    it('should throw INVALID_CREDENTIALS if user not found', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'nobody@test.com', password: 'password123' }),
      ).rejects.toThrow(AppError);
    });

    it('should throw INVALID_CREDENTIALS if password is wrong', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue({
        id: 1,
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'hashed-password',
        role: 'CUSTOMER',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login({ email: 'bahram@test.com', password: 'wrong' }),
      ).rejects.toThrow(AppError);
    });

    it('should return token on valid credentials', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue({
        id: 1,
        name: 'Bahram',
        email: 'bahram@test.com',
        password: 'hashed-password',
        role: 'CUSTOMER',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

      const token = await service.login({
        email: 'bahram@test.com',
        password: 'password123',
      });

      expect(token).toBe('mock-jwt-token');
    });
  });
});