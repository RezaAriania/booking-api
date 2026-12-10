import express from 'express';
import { errorHandler } from './middlewares/errorHandler';
import { servicesRouter } from './modules/services/services.routes';
import { authRouter } from './modules/auth/auth.routes';

export const app = express();

// Middleware to parse request bodies as JSON
app.use(express.json());

// Example route to ensure the server is working
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount the products router at the /products path
app.use('/auth', authRouter);
app.use('/services', servicesRouter);


// Use the error handling middleware as lsat line of middleware stack to catch errors from previous middleware/routes
app.use(errorHandler);