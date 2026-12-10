import { PrismaAuthRepository } from './auth.repository.prisma';
import { AuthService } from './auth.service';

const authRepository = new PrismaAuthRepository();
export const authService = new AuthService(authRepository);