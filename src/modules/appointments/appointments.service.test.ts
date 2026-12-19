import { AppointmentService } from './appointments.service';
import type { AppointmentRepository } from './appointments.repository';
import type { ServiceRepository } from '../services/services.repository';
import { AppError, NotFoundError } from '../../common/errors';

const mockAppointmentRepo: jest.Mocked<AppointmentRepository> = {
  findOverlapping: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  transitionStatus: jest.fn(),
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
    jest.clearAllMocks();
    service = new AppointmentService(mockAppointmentRepo, mockServiceRepo);
  });

  describe('book', () => {
    it('should throw NotFoundError if service does not exist', async () => {
      mockServiceRepo.findById.mockResolvedValue(null);

      await expect(
        service.book(1, { serviceId: 999, startTime: new Date('2026-12-25T10:00:00Z') }),
      ).rejects.toThrow(NotFoundError);
    });

    it('should throw AppError if appointment is in the past', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1, name: 'Haircut', price: 25, duration: 30, description: undefined,
      });

      await expect(
        service.book(1, { serviceId: 1, startTime: new Date('2020-01-01T10:00:00Z') }),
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
        service.book(1, { serviceId: 1, startTime: new Date('2026-12-25T10:00:00Z') }),
      ).rejects.toThrow('Time slot is already booked');
    });

    it('should create an appointment successfully', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1, name: 'Haircut', price: 25, duration: 30, description: undefined,
      });
      mockAppointmentRepo.findOverlapping.mockResolvedValue(null);
      mockAppointmentRepo.create.mockResolvedValue({
        id: 1,
        startTime: new Date('2026-12-25T10:00:00Z'),
        endTime: new Date('2026-12-25T10:30:00Z'),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      const result = await service.book(1, {
        serviceId: 1,
        startTime: new Date('2026-12-25T10:00:00Z'),
      });

      expect(result.id).toBe(1);
      expect(mockAppointmentRepo.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('getById', () => {
    it('should throw NotFoundError if appointment does not exist', async () => {
      mockAppointmentRepo.findById.mockResolvedValue(null);

      await expect(service.getById(1, 99)).rejects.toThrow(NotFoundError);
    });

    it('should throw FORBIDDEN if user does not own appointment', async () => {
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: new Date('2026-12-25T10:00:00Z'),
        endTime: new Date('2026-12-25T10:30:00Z'),
        status: 'BOOKED',
        userId: 2,
        serviceId: 1,
      });

      await expect(service.getById(1, 1)).rejects.toThrow('You do not own this appointment');
    });

    it('should return appointment with isPast derived field', async () => {
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: new Date('2020-01-01T10:00:00Z'),
        endTime: new Date('2020-01-01T10:30:00Z'),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      const result = await service.getById(1, 1);
      expect(result.isPast).toBe(true);
    });
  });

  describe('cancel', () => {
    it('should cancel a booked appointment', async () => {
      mockAppointmentRepo.findById
        .mockResolvedValueOnce({
          id: 1,
          startTime: new Date('2026-12-25T10:00:00Z'),
          endTime: new Date('2026-12-25T10:30:00Z'),
          status: 'BOOKED',
          userId: 1,
          serviceId: 1,
        })
        .mockResolvedValueOnce({
          id: 1,
          startTime: new Date('2026-12-25T10:00:00Z'),
          endTime: new Date('2026-12-25T10:30:00Z'),
          status: 'CANCELLED',
          userId: 1,
          serviceId: 1,
        });
      mockAppointmentRepo.transitionStatus.mockResolvedValue(true);

      const result = await service.cancel(1, 1);

      expect(result.status).toBe('CANCELLED');
      expect(mockAppointmentRepo.transitionStatus).toHaveBeenCalledWith(1, 'BOOKED', 'CANCELLED');
    });

    it('should throw INVALID_STATUS if appointment is not BOOKED', async () => {
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: new Date(),
        endTime: new Date(),
        status: 'CANCELLED',
        userId: 1,
        serviceId: 1,
      });

      await expect(service.cancel(1, 1)).rejects.toThrow('Only booked appointments can be cancelled');
    });

    it('should throw STATUS_CONFLICT if atomic transition fails', async () => {
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: new Date(),
        endTime: new Date(),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });
      mockAppointmentRepo.transitionStatus.mockResolvedValue(false);

      await expect(service.cancel(1, 1)).rejects.toThrow('Appointment status changed concurrently');
    });
  });

  describe('reschedule', () => {
    it('should reschedule successfully', async () => {
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: new Date('2026-12-25T10:00:00Z'),
        endTime: new Date('2026-12-25T10:30:00Z'),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });
      mockServiceRepo.findById.mockResolvedValue({
        id: 1, name: 'Haircut', price: 25, duration: 30, description: undefined,
      });
      mockAppointmentRepo.findOverlapping.mockResolvedValue(null);
      mockAppointmentRepo.update.mockResolvedValue({
        id: 1,
        startTime: new Date('2026-12-26T11:00:00Z'),
        endTime: new Date('2026-12-26T11:30:00Z'),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      const result = await service.reschedule(1, 1, new Date('2026-12-26T11:00:00Z'));
      expect(result.startTime.toISOString()).toBe('2026-12-26T11:00:00.000Z');
    });
  });

  describe('complete', () => {
    it('should throw APPOINTMENT_NOT_FINISHED if endTime is in the future', async () => {
      const future = new Date(Date.now() + 3600_000);
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: future,
        endTime: new Date(future.getTime() + 1800_000),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      await expect(service.complete(1)).rejects.toThrow('Appointment has not ended yet');
    });

    it('should complete an ended booked appointment', async () => {
      mockAppointmentRepo.findById
        .mockResolvedValueOnce({
          id: 1,
          startTime: new Date('2020-01-01T10:00:00Z'),
          endTime: new Date('2020-01-01T10:30:00Z'),
          status: 'BOOKED',
          userId: 1,
          serviceId: 1,
        })
        .mockResolvedValueOnce({
          id: 1,
          startTime: new Date('2020-01-01T10:00:00Z'),
          endTime: new Date('2020-01-01T10:30:00Z'),
          status: 'COMPLETED',
          userId: 1,
          serviceId: 1,
          completedAt: new Date(),
        });
      mockAppointmentRepo.transitionStatus.mockResolvedValue(true);

      const result = await service.complete(1);
      expect(result.status).toBe('COMPLETED');
      expect(mockAppointmentRepo.transitionStatus).toHaveBeenCalledWith(1, 'BOOKED', 'COMPLETED');
    });
  });
});