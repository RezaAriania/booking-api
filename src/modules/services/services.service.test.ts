import { ServiceService } from './services.service';
import type { ServiceRepository } from './services.repository';
import { NotFoundError } from '../../common/errors';

const mockServiceRepo: jest.Mocked<ServiceRepository> = {
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('ServiceService', () => {
  let service: ServiceService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ServiceService(mockServiceRepo);
  });

  describe('findAll', () => {
    it('should return all services from the repository', async () => {
      const list = [
        { id: 1, name: 'Haircut', price: 25, duration: 30, description: 'Classic' },
        { id: 2, name: 'Shave', price: 15, duration: 15, description: undefined },
      ];
      mockServiceRepo.findAll.mockResolvedValue(list);

      const result = await service.findAll();

      expect(result).toEqual(list);
      expect(mockServiceRepo.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findById', () => {
    it('should return the service when found', async () => {
      const found = { id: 1, name: 'Haircut', price: 25, duration: 30, description: 'Classic' };
      mockServiceRepo.findById.mockResolvedValue(found);

      const result = await service.findById(1);

      expect(result).toEqual(found);
      expect(mockServiceRepo.findById).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundError when service does not exist', async () => {
      mockServiceRepo.findById.mockResolvedValue(null);

      await expect(service.findById(99)).rejects.toThrow(NotFoundError);
    });
  });

  describe('create', () => {
    it('should create and return a service', async () => {
      const input = { name: 'Haircut', price: 25, duration: 30, description: 'Classic' };
      const created = { id: 1, ...input };
      mockServiceRepo.create.mockResolvedValue(created);

      const result = await service.create(input);

      expect(result).toEqual(created);
      expect(mockServiceRepo.create).toHaveBeenCalledWith(input);
    });
  });

  describe('update', () => {
    it('should update and return the service', async () => {
      const updated = { id: 1, name: 'New Name', price: 30, duration: 45, description: undefined };
      mockServiceRepo.update.mockResolvedValue(updated);

      const result = await service.update(1, { name: 'New Name' });

      expect(result).toEqual(updated);
      expect(mockServiceRepo.update).toHaveBeenCalledWith(1, { name: 'New Name' });
    });

    it('should throw NotFoundError when service does not exist', async () => {
      mockServiceRepo.update.mockResolvedValue(null);

      await expect(service.update(99, { name: 'X' })).rejects.toThrow(NotFoundError);
    });
  });

  describe('delete', () => {
    it('should delete the service when it exists', async () => {
      mockServiceRepo.delete.mockResolvedValue(true);

      await expect(service.delete(1)).resolves.toBeUndefined();
      expect(mockServiceRepo.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundError when service does not exist', async () => {
      mockServiceRepo.delete.mockResolvedValue(false);

      await expect(service.delete(99)).rejects.toThrow(NotFoundError);
    });
  });
});