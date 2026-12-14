import type { Response, NextFunction } from 'express';
import { appointmentService } from './appointments.container';
import { createAppointmentSchema } from './appointments.schema';
import { ValidationError } from '../../common/errors';
import type { AuthRequest } from '../../middlewares/authGuard';

export const appointmentsController = {
  async book(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const parsed = createAppointmentSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid data', parsed.error.issues);

      const userId = req.user!.id;
      const appointment = await appointmentService.book(userId, parsed.data);
      
      res.status(201).json(appointment);
    } catch (err) {
      next(err);
    }
  },

  async getMyAppointments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      // Reading the page number from the URL (e.g., /appointments/my?page=1)
      const page = Number(req.query.page) || 1;
      const limit = 10;
      const skip = (page - 1) * limit;

      const appointments = await appointmentService.getMyAppointments(userId, skip, limit);
      res.json(appointments);
    } catch (err) {
      next(err);
    }
  },
};