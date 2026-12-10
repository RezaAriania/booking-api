import type { AuthRepository, User } from './auth.repository';
import { prisma } from '../../config/prisma';

export class PrismaAuthRepository implements AuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({ where: { email } });
  }

  async create(data: Omit<User, 'id' | 'role'>): Promise<User> {
    return await prisma.user.create({
      data: {
        ...data,
        role: 'CUSTOMER',
      },
    });
  }
}