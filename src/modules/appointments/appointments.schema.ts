import { z } from 'zod';

export const createAppointmentSchema = z.object({
  serviceId: z.number().int().positive(),
  // 👇 Using `coerce.date` instead of `string.datetime`
  startTime: z.coerce.date({ message: 'Invalid date format' }), 
});

export const appointmentIdSchema = z.coerce.number().int().positive();

export interface Appointment {
  id: number;
  startTime: Date;
  endTime: Date;
  status: string;
  userId: number;
  serviceId: number;
}

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
