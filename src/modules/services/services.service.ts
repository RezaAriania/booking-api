import type { CreateServiceInput, Service, UpdateServiceInput } from './services.schema';
import type { ServiceRepository } from './services.repository';
import { NotFoundError } from '../../common/errors';

export class ServiceService {
  constructor(private readonly repo: ServiceRepository) {}

  async findAll(): Promise<Service[]> {
    return this.repo.findAll();
  }

  async findById(id: number): Promise<Service> {
    const service = await this.repo.findById(id);
    if (!service) throw new NotFoundError('Service', id);
    return service;
  }

  async create(input: CreateServiceInput): Promise<Service> {
    return this.repo.create(input);
  }

  async update(id: number, input: UpdateServiceInput): Promise<Service> {
    const updated = await this.repo.update(id, input);
    if (!updated) throw new NotFoundError('Service', id);
    return updated;
  }

  async delete(id: number): Promise<void> {
    const ok = await this.repo.delete(id);
    if (!ok) throw new NotFoundError('Service', id);
  }
}