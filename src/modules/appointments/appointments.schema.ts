import { z } from 'zod';

export const createAppointmentSchema = z.object({
  serviceId: z.number().int().positive(),
  startTime: z.coerce.date({ message: 'Invalid date format' }),
});

export const rescheduleAppointmentSchema = z.object({
  startTime: z.coerce.date({ message: 'Invalid date format' }),
});

export const appointmentIdSchema = z.coerce.number().int().positive();

export type AppointmentStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface Appointment {
  id: number;
  startTime: Date;
  endTime: Date;
  status: AppointmentStatus;
  userId: number;
  serviceId: number;
  completedAt?: Date | null;
  cancelledAt?: Date | null;
  isPast?: boolean; // Calculated field (in API output only)
}

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type RescheduleAppointmentInput = z.infer<typeof rescheduleAppointmentSchema>;