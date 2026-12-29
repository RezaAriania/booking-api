import type { Service } from './services.schema';
import type { ServiceRepository } from './services.repository';
import { prisma } from '../../config/prisma';
import { Prisma } from '../../generated/prisma/client';

export class PrismaServiceRepository implements ServiceRepository {
  async findAll(): Promise<Service[]> {
    const services = await prisma.service.findMany();
    // Mapping the output to remove dates and convert null to undefined 
    return services.map((s) => ({
      id: s.id,
      name: s.name,
      price: s.price,
      duration: s.duration,
      description: s.description ?? undefined, 
    }));
  }

  async findById(id: number): Promise<Service | null> {
    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) return null;
    return {
      id: service.id,
      name: service.name,
      price: service.price,
      duration: service.duration,
      description: service.description ?? undefined,
    };
  }

  async create(data: Omit<Service, 'id'>): Promise<Service> {
    const service = await prisma.service.create({
      data: {
        name: data.name,
        price: data.price,
        duration: data.duration,
        description: data.description,
      },
    });
    return {
      id: service.id,
      name: service.name,
      price: service.price,
      duration: service.duration,
      description: service.description ?? undefined,
    };
  }

  async update(id: number, data: Partial<Omit<Service, 'id'>>): Promise<Service | null> {
    try {
      const service = await prisma.service.update({
        where: { id },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.price !== undefined && { price: data.price }),
          ...(data.duration !== undefined && { duration: data.duration }),
          ...(data.description !== undefined && { description: data.description }),
        },
      });
      return {
        id: service.id,
        name: service.name,
        price: service.price,
        duration: service.duration,
        description: service.description ?? undefined,
      };
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return null;
      }
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await prisma.service.delete({ where: { id } });
      return true;
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return false;
      }
      throw error;
    }
  }
}