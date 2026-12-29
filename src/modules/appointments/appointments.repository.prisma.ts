import type { Appointment, AppointmentStatus } from './appointments.schema';
import type { AppointmentRepository } from './appointments.repository';
import { prisma } from '../../config/prisma';
import { Prisma } from '../../generated/prisma/client';

export class PrismaAppointmentRepository implements AppointmentRepository {
  async findOverlapping(
    serviceId: number,
    startTime: Date,
    endTime: Date,
    excludeAppointmentId?: number,
  ): Promise<Appointment | null> {
    return prisma.appointment.findFirst({
      where: {
        serviceId,
        status: 'BOOKED',
        ...(excludeAppointmentId !== undefined && { id: { not: excludeAppointmentId } }),
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
  }

  async findById(id: number): Promise<Appointment | null> {
    return prisma.appointment.findUnique({ where: { id } });
  }

  async create(data: Omit<Appointment, 'id' | 'status'>): Promise<Appointment> {
    return prisma.appointment.create({
      data: {
        ...data,
        status: 'BOOKED',
      },
    });
  }

  async update(
    id: number,
    data: Partial<Pick<Appointment, 'startTime' | 'endTime'>>,
  ): Promise<Appointment | null> {
    try {
      return await prisma.appointment.update({
        where: { id },
        data: {
          ...(data.startTime !== undefined && { startTime: data.startTime }),
          ...(data.endTime !== undefined && { endTime: data.endTime }),
        },
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return null;
      }
      throw error;
    }
  }

  async transitionStatus(
    id: number,
    fromStatus: AppointmentStatus,
    toStatus: AppointmentStatus,
  ): Promise<boolean> {
    const now = new Date();

    const result = await prisma.appointment.updateMany({
      where: { id, status: fromStatus },
      data: {
        status: toStatus,
        ...(toStatus === 'CANCELLED' && { cancelledAt: now }),
        ...(toStatus === 'COMPLETED' && { completedAt: now }),
      },
    });

    return result.count === 1;
  }

  async findAllByUserId(userId: number, skip = 0, take = 20): Promise<Appointment[]> {
    return prisma.appointment.findMany({
      where: { userId },
      orderBy: { startTime: 'asc' },
      skip,
      take,
    });
  }
}