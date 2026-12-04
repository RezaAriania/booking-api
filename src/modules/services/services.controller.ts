import type { Request, Response, NextFunction } from 'express';
import { serviceService } from './services.container';
import { createServiceSchema, updateServiceSchema, serviceIdSchema } from './services.schema';
import { ValidationError } from '../../common/errors';

export const servicesController = {
  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await serviceService.findAll());
    } catch (err) {
      next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      res.json(await serviceService.findById(id));
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = createServiceSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid service data', parsed.error.issues);
      
      const service = await serviceService.create(parsed.data);
      res.status(201).json(service);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const parsed = updateServiceSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationError('Invalid service data', parsed.error.issues);
      
      const service = await serviceService.update(id, parsed.data);
      res.json(service);
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      await serviceService.delete(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};

function parseId(raw: unknown): number {
  const result = serviceIdSchema.safeParse(raw);
  if (!result.success) throw new ValidationError('Invalid id', result.error.issues);
  return result.data;
}