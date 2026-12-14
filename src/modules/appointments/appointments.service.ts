import type { AppointmentRepository } from './appointments.repository';
import type { CreateAppointmentInput } from './appointments.schema';
import type { ServiceRepository } from '../services/services.repository';
import { AppError, NotFoundError } from '../../common/errors';

export class AppointmentService {
  constructor(
    private readonly appointmentRepo: AppointmentRepository,
    private readonly serviceRepo: ServiceRepository,
  ) {}

  async book(userId: number, input: CreateAppointmentInput) {
    const service = await this.serviceRepo.findById(input.serviceId);
    if (!service) throw new NotFoundError('Service', input.serviceId);

    // 👇Validation of service duration
    if (service.duration <= 0) {
      throw new AppError('Invalid service duration', 400, 'INVALID_SERVICE_DURATION');
    }

    const startTime = input.startTime; 


    // 👇 Prevent booking in the past
    if (startTime <= new Date()) {
      throw new AppError('Appointment must be in the future', 400, 'INVALID_APPOINTMENT_TIME');
    }

    // Calculate end time based on service duration (in minutes). The duration is multiplied by 60000 to convert minutes to milliseconds, which is the unit used by JavaScript's Date object.
    const endTime = new Date(startTime.getTime() + service.duration * 60000);

    // 1. Checking for time conflicts
    const conflict = await this.appointmentRepo.findOverlapping(input.serviceId, startTime, endTime);
    if (conflict) {
      throw new AppError('Time slot is already booked', 409, 'TIME_CONFLICT');
    }

    // 2. Creating the appointment
    return this.appointmentRepo.create({
      userId,
      serviceId: input.serviceId,
      startTime,
      endTime,
    });

    // Reviewing Working Hours
    this.validateWorkingHours(startTime, endTime);
  }


  async getMyAppointments(userId: number, skip = 0, take = 20) {
    return this.appointmentRepo.findAllByUserId(userId, skip, take);
  }


  private validateWorkingHours(startTime: Date, endTime: Date) {
    // 👈 Let's assume the working hours are from 09:00 to 18:00.
    const startHour = startTime.getUTCHours();
    const endHour = endTime.getUTCHours();

    if (startHour < 9 || endHour > 18) {
      throw new AppError('Appointment must be between 09:00 and 18:00', 400, 'OUTSIDE_WORKING_HOURS');
    }
  }
}