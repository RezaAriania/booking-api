import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from './middlewares/errorHandler';
import { servicesRouter } from './modules/services/services.routes';
import { authRouter } from './modules/auth/auth.routes';
import { appointmentsRouter } from './modules/appointments/appointments.routes';
import { swaggerSpec } from './config/swagger';


export const app = express();

// Middleware to parse request bodies as JSON
app.use(express.json());

// Serve Swagger UI for API documentation
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: { persistAuthorization: true },
  }),
);

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health check
 *     responses:
 *       200:
 *         description: API is healthy
 */

// Example route to ensure the server is working
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mounting routers for different modules
app.use('/auth', authRouter);
app.use('/services', servicesRouter);
app.use('/appointments', appointmentsRouter);

app.get('/', (_req, res) => {
  res.json({
    message: 'Booking API is running',
    endpoints: {
      health: '/health',
      docs: '/api-docs',
      auth: '/auth',
      services: '/services',
      appointments: '/appointments',
    },
  });
});

// Use the error handling middleware as lsat line of middleware stack to catch errors from previous middleware/routes
app.use(errorHandler);