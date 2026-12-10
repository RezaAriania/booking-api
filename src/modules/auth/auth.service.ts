import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { AuthRepository } from './auth.repository';
import type { LoginInput, RegisterInput } from './auth.schema';
import { AppError } from '../../common/errors';
import { env } from '../../config/env';

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  async register(input: RegisterInput) {
    const existingUser = await this.repo.findByEmail(input.email);
    if (existingUser) {
      throw new AppError('Email already in use', 409, 'EMAIL_IN_USE');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await this.repo.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
    });

    return this.generateToken(user.id, user.email, user.role);
  }

  async login(input: LoginInput) {
    const user = await this.repo.findByEmail(input.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    return this.generateToken(user.id, user.email, user.role);
  }

  private generateToken(userId: number, email: string, role: string): string {
    return jwt.sign({ id: userId, email, role }, env.JWT_SECRET, {
      expiresIn: '1d', // The token is valid for up to 1 day.
    });
  }
}