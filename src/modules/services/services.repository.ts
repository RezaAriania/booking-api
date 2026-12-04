import type { Service } from './services.schema';

export interface ServiceRepository {
  findAll(): Promise<Service[]>;
  findById(id: number): Promise<Service | null>;
  create(data: Omit<Service, 'id'>): Promise<Service>;
  update(id: number, data: Partial<Omit<Service, 'id'>>): Promise<Service | null>;
  delete(id: number): Promise<boolean>;
}