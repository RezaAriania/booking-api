import { PrismaAppointmentRepository } from './appointments.repository.prisma';
import { AppointmentService } from './appointments.service';
import { PrismaServiceRepository } from '../services/services.repository.prisma';

const appointmentRepo = new PrismaAppointmentRepository();
const serviceRepo = new PrismaServiceRepository();

export const appointmentService = new AppointmentService(appointmentRepo, serviceRepo);