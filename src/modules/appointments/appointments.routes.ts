import { Router } from 'express';
import { appointmentsController } from './appointments.controller';
import { authGuard } from '../../middlewares/authGuard';
import { roleGuard } from '../../middlewares/roleGuard';

export const appointmentsRouter = Router();

// All appointment routes require a login.
appointmentsRouter.use(authGuard);

appointmentsRouter.post('/', appointmentsController.book);
appointmentsRouter.get('/my', appointmentsController.getMyAppointments);
appointmentsRouter.get('/:id', appointmentsController.getById);
appointmentsRouter.patch('/:id/cancel', appointmentsController.cancel);
appointmentsRouter.patch('/:id/reschedule', appointmentsController.reschedule);
appointmentsRouter.patch(
  '/:id/complete',
  roleGuard('STAFF', 'ADMIN'),
  appointmentsController.complete,
);