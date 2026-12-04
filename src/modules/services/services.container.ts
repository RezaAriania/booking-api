import { PrismaServiceRepository } from './services.repository.prisma';
import { ServiceService } from './services.service';

const serviceRepository = new PrismaServiceRepository();
export const serviceService = new ServiceService(serviceRepository);