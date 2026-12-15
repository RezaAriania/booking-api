import { AppointmentService } from './appointments.service';
import type { AppointmentRepository } from './appointments.repository';
import type { ServiceRepository } from '../services/services.repository';
import { AppError, NotFoundError } from '../../common/errors';

// Mocking Repositories
const mockAppointmentRepo: jest.Mocked<AppointmentRepository> = {
  findOverlapping: jest.fn(),
  create: jest.fn(),
  findAllByUserId: jest.fn(),
};

const mockServiceRepo: jest.Mocked<ServiceRepository> = {
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('AppointmentService', () => {
  let service: AppointmentService;

  beforeEach(() => {
    // Before each test, we create a new instance of the service with mocks.
    service = new AppointmentService(mockAppointmentRepo, mockServiceRepo);
  });

  describe('book', () => {
    it('should throw NotFoundError if service does not exist', async () => {
      mockServiceRepo.findById.mockResolvedValue(null);

      await expect(
        service.book(1, { serviceId: 999, startTime: new Date('2026-12-25T10:00:00Z') })
      ).rejects.toThrow(NotFoundError);
    });

    it('should throw AppError if appointment is in the past', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1, name: 'Haircut', price: 25, duration: 30, description: undefined,
      });

      const pastDate = new Date('2020-01-01T10:00:00Z');

      await expect(
        service.book(1, { serviceId: 1, startTime: pastDate })
      ).rejects.toThrow(AppError);
    });

    it('should throw TIME_CONFLICT if time slot overlaps', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1, name: 'Haircut', price: 25, duration: 30, description: undefined,
      });
      mockAppointmentRepo.findOverlapping.mockResolvedValue({
        id: 1, startTime: new Date(), endTime: new Date(), status: 'BOOKED', userId: 1, serviceId: 1,
      });

      await expect(
        service.book(1, { serviceId: 1, startTime: new Date('2026-12-25T10:00:00Z') })
      ).rejects.toThrow('Time slot is already booked');
    });

    it('should create an appointment successfully', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1, name: 'Haircut', price: 25, duration: 30, description: undefined,
      });
      mockAppointmentRepo.findOverlapping.mockResolvedValue(null);
      mockAppointmentRepo.create.mockResolvedValue({
        id: 1, startTime: new Date('2026-12-25T10:00:00Z'), endTime: new Date('2026-12-25T10:30:00Z'),
        status: 'BOOKED', userId: 1, serviceId: 1,
      });

      const result = await service.book(1, { serviceId: 1, startTime: new Date('2026-12-25T10:00:00Z') });

      expect(result.id).toBe(1);
      expect(mockAppointmentRepo.create).toHaveBeenCalledTimes(1);
    });
  });
});