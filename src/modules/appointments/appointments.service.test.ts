import { AppointmentService } from './appointments.service';
import type { AppointmentRepository } from './appointments.repository';
import type { ServiceRepository } from '../services/services.repository';
import { AppError, NotFoundError } from '../../common/errors';

// Returns a Date at 10:00 UTC on the given day offset
// 10:00 UTC is within business hours (09:00–18:00)
const futureWorkingTime = (daysFromNow = 7): Date => {
  const d = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  d.setUTCHours(10, 0, 0, 0);
  return d;
};

// Add minutes to a Date safely (avoids string concatenation bugs)
const addMinutes = (date: Date, minutes: number): Date =>
  new Date(date.getTime() + minutes * 60 * 1000);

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
        service.book(1, { serviceId: 999, startTime: futureWorkingTime() }),
      ).rejects.toThrow(NotFoundError);
    });

    it('should throw AppError if appointment is in the past', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1,
        name: 'Haircut',
        price: 25,
        duration: 30,
        description: undefined,
      });

      await expect(
        service.book(1, {
          serviceId: 1,
          startTime: new Date('2020-01-01T10:00:00Z'),
        }),
      ).rejects.toThrow(AppError);
    });

    it('should throw TIME_CONFLICT if time slot overlaps', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1,
        name: 'Haircut',
        price: 25,
        duration: 30,
        description: undefined,
      });
      mockAppointmentRepo.findOverlapping.mockResolvedValue({
        id: 1,
        startTime: new Date(),
        endTime: new Date(),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      await expect(
        service.book(1, { serviceId: 1, startTime: futureWorkingTime() }),
      ).rejects.toThrow('Time slot is already booked');
    });

    it('should create an appointment successfully', async () => {
      mockServiceRepo.findById.mockResolvedValue({
        id: 1,
        name: 'Haircut',
        price: 25,
        duration: 30,
        description: undefined,
      });
      const start = futureWorkingTime();
      mockAppointmentRepo.findOverlapping.mockResolvedValue(null);
      mockAppointmentRepo.create.mockResolvedValue({
        id: 1,
        startTime: start,
        endTime: addMinutes(start, 30),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      const result = await service.book(1, { serviceId: 1, startTime: start });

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
      const start = futureWorkingTime();
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: start,
        endTime: addMinutes(start, 30),
        status: 'BOOKED',
        userId: 2,
        serviceId: 1,
      });

      await expect(service.getById(1, 1)).rejects.toThrow(
        'You do not own this appointment',
      );
    });

    it('should return appointment with isPast derived field', async () => {
      const pastStart = futureWorkingTime(-7); // 7 days in the past
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: pastStart,
        endTime: addMinutes(pastStart, 30),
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
      const start = futureWorkingTime();
      const end = addMinutes(start, 30);

      mockAppointmentRepo.findById
        .mockResolvedValueOnce({
          id: 1,
          startTime: start,
          endTime: end,
          status: 'BOOKED',
          userId: 1,
          serviceId: 1,
        })
        .mockResolvedValueOnce({
          id: 1,
          startTime: start,
          endTime: end,
          status: 'CANCELLED',
          userId: 1,
          serviceId: 1,
        });
      mockAppointmentRepo.transitionStatus.mockResolvedValue(true);

      const result = await service.cancel(1, 1);

      expect(result.status).toBe('CANCELLED');
      expect(mockAppointmentRepo.transitionStatus).toHaveBeenCalledWith(
        1,
        'BOOKED',
        'CANCELLED',
      );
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

      await expect(service.cancel(1, 1)).rejects.toThrow(
        'Only booked appointments can be cancelled',
      );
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

      await expect(service.cancel(1, 1)).rejects.toThrow(
        'Appointment status changed concurrently',
      );
    });
  });

  describe('reschedule', () => {
    it('should reschedule successfully', async () => {
      const start = futureWorkingTime();
      const newStart = futureWorkingTime(1);

      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: start,
        endTime: addMinutes(start, 30),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });
      mockServiceRepo.findById.mockResolvedValue({
        id: 1,
        name: 'Haircut',
        price: 25,
        duration: 30,
        description: undefined,
      });
      mockAppointmentRepo.findOverlapping.mockResolvedValue(null);

      // Echo back the data we were given so the assertion on startTime is meaningful
      mockAppointmentRepo.update.mockImplementation(async (id, data) => ({
        id,
        startTime: data.startTime!,
        endTime: data.endTime!,
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      }));

      const result = await service.reschedule(1, 1, newStart);

      expect(result.startTime.toISOString()).toBe(newStart.toISOString());
    });
  });

  describe('complete', () => {
    it('should throw APPOINTMENT_NOT_FINISHED if endTime is in the future', async () => {
      const future = new Date(Date.now() + 3600_000);
      mockAppointmentRepo.findById.mockResolvedValue({
        id: 1,
        startTime: future,
        endTime: addMinutes(future, 30),
        status: 'BOOKED',
        userId: 1,
        serviceId: 1,
      });

      await expect(service.complete(1)).rejects.toThrow(
        'Appointment has not ended yet',
      );
    });

    it('should complete an ended booked appointment', async () => {
      const pastStart = futureWorkingTime(-1);
      const pastEnd = addMinutes(pastStart, 30);

      mockAppointmentRepo.findById
        .mockResolvedValueOnce({
          id: 1,
          startTime: pastStart,
          endTime: pastEnd,
          status: 'BOOKED',
          userId: 1,
          serviceId: 1,
        })
        .mockResolvedValueOnce({
          id: 1,
          startTime: pastStart,
          endTime: pastEnd,
          status: 'COMPLETED',
          userId: 1,
          serviceId: 1,
          completedAt: new Date(),
        });
      mockAppointmentRepo.transitionStatus.mockResolvedValue(true);

      const result = await service.complete(1);

      expect(result.status).toBe('COMPLETED');
      expect(mockAppointmentRepo.transitionStatus).toHaveBeenCalledWith(
        1,
        'BOOKED',
        'COMPLETED',
      );
    });
  });
});