import { Router } from 'express';
import { servicesController } from './services.controller';
import { authGuard } from '../../middlewares/authGuard'; 

export const servicesRouter = Router();

// Public routes (no authentication required)
servicesRouter.get('/', servicesController.getAll);
servicesRouter.get('/:id', servicesController.getById);

// Protected (for logged-in users only)
servicesRouter.post('/', authGuard, servicesController.create);        
servicesRouter.patch('/:id', authGuard, servicesController.update);    
servicesRouter.delete('/:id', authGuard, servicesController.remove);   