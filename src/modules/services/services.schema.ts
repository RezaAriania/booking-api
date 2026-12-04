import { z } from 'zod';

export const createServiceSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.number().positive(),
  duration: z.number().int().positive(), // Duration in minutes
  description: z.string().optional(),
});

export const updateServiceSchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    price: z.number().positive().optional(),
    duration: z.number().int().positive().optional(),
    description: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const serviceIdSchema = z.coerce.number().int().positive();

export interface Service {
  id: number;
  name: string;
  price: number;
  duration: number;
  description?: string;
}

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;