import { Router } from 'express';
import { appointmentsController } from './appointments.controller';
import { authGuard } from '../../middlewares/authGuard';
import { roleGuard } from '../../middlewares/roleGuard';

export const appointmentsRouter = Router();

// All appointment routes require a login.
appointmentsRouter.use(authGuard);

/**
 * @openapi
 * /appointments:
 *   post:
 *     tags: [Appointments]
 *     summary: Book a new appointment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [serviceId, startTime]
 *             properties:
 *               serviceId: { type: integer, example: 1 }
 *               startTime: { type: string, format: date-time, example: '2026-12-25T10:00:00.000Z' }
 *     responses:
 *       201: { description: Appointment booked }
 *       400: { description: Invalid time or outside working hours (09:00–18:00 UTC) }
 *       404: { description: Service not found }
 *       409: { description: Time slot conflict }
 */
appointmentsRouter.post('/', appointmentsController.book);

/**
 * @openapi
 * /appointments/my:
 *   get:
 *     tags: [Appointments]
 *     summary: Get current user's appointments (paginated)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *     responses:
 *       200: { description: Paginated list of appointments with derived isPast }
 */
appointmentsRouter.get('/my', appointmentsController.getMyAppointments);

/**
 * @openapi
 * /appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: Get a specific appointment by ID (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Appointment found }
 *       403: { description: Not the owner }
 *       404: { description: Appointment not found }
 */
appointmentsRouter.get('/:id', appointmentsController.getById);

/**
 * @openapi
 * /appointments/{id}/cancel:
 *   patch:
 *     tags: [Appointments]
 *     summary: Cancel a booked appointment (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Appointment cancelled }
 *       400: { description: Invalid status (not BOOKED) }
 *       403: { description: Not the owner }
 *       404: { description: Appointment not found }
 */
appointmentsRouter.patch('/:id/cancel', appointmentsController.cancel);

/**
 * @openapi
 * /appointments/{id}/reschedule:
 *   patch:
 *     tags: [Appointments]
 *     summary: Reschedule a booked appointment (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [startTime]
 *             properties:
 *               startTime: { type: string, format: date-time, example: '2026-12-27T11:00:00.000Z' }
 *     responses:
 *       200: { description: Appointment rescheduled }
 *       400: { description: Invalid time }
 *       403: { description: Not the owner }
 *       409: { description: Time conflict }
 */
appointmentsRouter.patch('/:id/reschedule', appointmentsController.reschedule);

/**
 * @openapi
 * /appointments/{id}/complete:
 *   patch:
 *     tags: [Appointments]
 *     summary: Mark an ended appointment as COMPLETED (STAFF/ADMIN only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Appointment completed }
 *       400: { description: Appointment has not ended yet }
 *       403: { description: Insufficient permissions }
 *       409: { description: Invalid status }
 */
appointmentsRouter.patch(
  '/:id/complete',
  roleGuard('STAFF', 'ADMIN'),
  appointmentsController.complete,
);