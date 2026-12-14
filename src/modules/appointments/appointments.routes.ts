import { Router } from 'express';
import { appointmentsController } from './appointments.controller';
import { authGuard } from '../../middlewares/authGuard';

export const appointmentsRouter = Router();

// All appointment routes require a login.
appointmentsRouter.use(authGuard);

appointmentsRouter.post('/', appointmentsController.book);
appointmentsRouter.get('/my', appointmentsController.getMyAppointments);