import { Router } from 'express';
import { servicesController } from './services.controller';
import { authGuard } from '../../middlewares/authGuard'; 

export const servicesRouter = Router();

/**
 * @openapi
 * /services:
 *   get:
 *     tags: [Services]
 *     summary: List all services
 *     responses:
 *       200: { description: A list of services }
 *   post:
 *     tags: [Services]
 *     summary: Create a new service
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price, duration]
 *             properties:
 *               name: { type: string, example: Haircut }
 *               price: { type: integer, example: 25 }
 *               duration: { type: integer, example: 30 }
 *               description: { type: string, example: Classic haircut }
 *     responses:
 *       201: { description: Service created }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 */
// Public routes (no authentication required)
servicesRouter.get('/', servicesController.getAll);
// Protected routes (authentication required)
servicesRouter.post('/', authGuard, servicesController.create);

/**
 * @openapi
 * /services/{id}:
 *   get:
 *     tags: [Services]
 *     summary: Get a service by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Service found }
 *       404: { description: Service not found }
 *   patch:
 *     tags: [Services]
 *     summary: Update a service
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
 *             properties:
 *               name: { type: string }
 *               price: { type: integer }
 *               duration: { type: integer }
 *               description: { type: string }
 *     responses:
 *       200: { description: Service updated }
 *       401: { description: Unauthorized }
 *       404: { description: Service not found }
 *   delete:
 *     tags: [Services]
 *     summary: Delete a service
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Service deleted }
 *       401: { description: Unauthorized }
 *       404: { description: Service not found }
 */
// Public route to get a service by ID
servicesRouter.get('/:id', servicesController.getById);
// Protected routes for updating and deleting a service (for logged-in users only)
servicesRouter.patch('/:id', authGuard, servicesController.update);
servicesRouter.delete('/:id', authGuard, servicesController.remove);


