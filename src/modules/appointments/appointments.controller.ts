import type { Response, NextFunction } from 'express';
import { appointmentService } from './appointments.container';
import {
  createAppointmentSchema,
  rescheduleAppointmentSchema,
  appointmentIdSchema,
} from './appointments.schema';
import { ValidationError } from '../../common/errors';
import type { AuthRequest } from '../../middlewares/authGuard';

export const appointmentsController = {
  // 1. Booking an appointment
  async book(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const parsed = createAppointmentSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid data', parsed.error.issues);

      const appointment = await appointmentService.book(req.user!.id, parsed.data);
      res.status(201).json(appointment);
    } catch (err) {
      next(err);
    }
  },

  // 2. Retrieving a user's appointments with pagination
  async getMyAppointments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Reading the page number from the URL (e.g., /appointments/my?page=1)
      const page = Number(req.query.page) || 1;
      const limit = 10;
      const skip = (page - 1) * limit;

      const appointments = await appointmentService.getMyAppointments(req.user!.id, skip, limit);
      res.json(appointments);
    } catch (err) {
      next(err);
    }
  },

  // 3. Retrieving a specific appointment by ID for a user
  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const appointment = await appointmentService.getById(req.user!.id, id);
      res.json(appointment);
    } catch (err) {
      next(err);
    }
  },

  // 4. Canceling an appointment
  async cancel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const appointment = await appointmentService.cancel(req.user!.id, id);
      res.json(appointment);
    } catch (err) {
      next(err);
    }
  },

  // 5. Rescheduling an appointment
  async reschedule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const parsed = rescheduleAppointmentSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid data', parsed.error.issues);

      const appointment = await appointmentService.reschedule(
        req.user!.id,
        id,
        parsed.data.startTime,
      );
      res.json(appointment);
    } catch (err) {
      next(err);
    }
  },

  async complete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const appointment = await appointmentService.complete(id);
      res.json(appointment);
    } catch (err) {
      next(err);
    }
  },

  
};

// Helper function to parse and validate appointment ID
function parseId(raw: unknown): number {
  const result = appointmentIdSchema.safeParse(raw);
  if (!result.success) throw new ValidationError('Invalid id', result.error.issues);
  return result.data;
}