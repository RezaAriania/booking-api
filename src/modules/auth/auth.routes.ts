import { Router } from 'express';
import { authController } from './auth.controller';

export const authRouter = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: Bahram }
 *               email: { type: string, format: email, example: bahram@test.com }
 *               password: { type: string, minLength: 6, example: password123 }
 *     responses:
 *       201:
 *         description: User registered, returns JWT token
 *       400: { description: Validation error }
 *       409: { description: Email already in use }
 */
authRouter.post('/register', authController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Login successful, returns JWT token }
 *       401: { description: Invalid credentials }
 */
authRouter.post('/login', authController.login);