import type { Appointment } from './appointments.schema';
import type { AppointmentRepository } from './appointments.repository';
import { prisma } from '../../config/prisma';

export class PrismaAppointmentRepository implements AppointmentRepository {
  async findOverlapping(serviceId: number, startTime: Date, endTime: Date): Promise<Appointment | null> {
    return prisma.appointment.findFirst({
      where: {
        serviceId,
        status: 'BOOKED',
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
  }

  async create(data: Omit<Appointment, 'id' | 'status'>): Promise<Appointment> {
    return prisma.appointment.create({
      data: {
        ...data,
        status: 'BOOKED',
      },
    });
  }

  async findAllByUserId(userId: number, skip = 0, take = 20): Promise<Appointment[]> {
    return prisma.appointment.findMany({
      where: { userId },
      orderBy: { startTime: 'asc' }, // 👈 Sort by start time
      skip,
      take,
    });
  }
}