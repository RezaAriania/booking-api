import type { AppointmentRepository } from './appointments.repository';
import type { Appointment, CreateAppointmentInput } from './appointments.schema';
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

    if (service.duration <= 0) {
      throw new AppError('Invalid service duration', 400, 'INVALID_SERVICE_DURATION');
    }

    const startTime = input.startTime;

    if (startTime <= new Date()) {
      throw new AppError('Appointment must be in the future', 400, 'INVALID_APPOINTMENT_TIME');
    }

    const endTime = new Date(startTime.getTime() + service.duration * 60000);

    this.validateWorkingHours(startTime, endTime);

    const conflict = await this.appointmentRepo.findOverlapping(
      input.serviceId,
      startTime,
      endTime,
    );
    if (conflict) {
      throw new AppError('Time slot is already booked', 409, 'TIME_CONFLICT');
    }

    return this.appointmentRepo.create({
      userId,
      serviceId: input.serviceId,
      startTime,
      endTime,
    });
  }

  async getMyAppointments(userId: number, skip = 0, take = 20) {
    const appointments = await this.appointmentRepo.findAllByUserId(userId, skip, take);
    return appointments.map((a) => this.withDerivedFields(a));
  }

  async getById(userId: number, appointmentId: number) {
    const appointment = await this.appointmentRepo.findById(appointmentId);
    if (!appointment) throw new NotFoundError('Appointment', appointmentId);

    if (appointment.userId !== userId) {
      throw new AppError('You do not own this appointment', 403, 'FORBIDDEN');
    }

    return this.withDerivedFields(appointment);
  }

  async cancel(userId: number, appointmentId: number) {
    const appointment = await this.appointmentRepo.findById(appointmentId);
    if (!appointment) throw new NotFoundError('Appointment', appointmentId);

    if (appointment.userId !== userId) {
      throw new AppError('You do not own this appointment', 403, 'FORBIDDEN');
    }

    if (appointment.status !== 'BOOKED') {
      throw new AppError('Only booked appointments can be cancelled', 400, 'INVALID_STATUS');
    }

    const transitioned = await this.appointmentRepo.transitionStatus(
      appointmentId,
      'BOOKED',
      'CANCELLED',
    );

    if (!transitioned) {
      throw new AppError('Appointment status changed concurrently', 409, 'STATUS_CONFLICT');
    }

    const updated = await this.appointmentRepo.findById(appointmentId);
    return this.withDerivedFields(updated!);
  }

  async reschedule(userId: number, appointmentId: number, newStartTime: Date) {
    const appointment = await this.appointmentRepo.findById(appointmentId);
    if (!appointment) throw new NotFoundError('Appointment', appointmentId);

    if (appointment.userId !== userId) {
      throw new AppError('You do not own this appointment', 403, 'FORBIDDEN');
    }

    if (appointment.status !== 'BOOKED') {
      throw new AppError('Only booked appointments can be rescheduled', 400, 'INVALID_STATUS');
    }

    const service = await this.serviceRepo.findById(appointment.serviceId);
    if (!service) throw new NotFoundError('Service', appointment.serviceId);

    if (service.duration <= 0) {
      throw new AppError('Invalid service duration', 400, 'INVALID_SERVICE_DURATION');
    }

    if (newStartTime <= new Date()) {
      throw new AppError('Appointment must be in the future', 400, 'INVALID_APPOINTMENT_TIME');
    }

    const newEndTime = new Date(newStartTime.getTime() + service.duration * 60000);

    this.validateWorkingHours(newStartTime, newEndTime);

    const conflict = await this.appointmentRepo.findOverlapping(
      appointment.serviceId,
      newStartTime,
      newEndTime,
      appointmentId,
    );
    if (conflict) {
      throw new AppError('Time slot is already booked', 409, 'TIME_CONFLICT');
    }

    const updated = await this.appointmentRepo.update(appointmentId, {
      startTime: newStartTime,
      endTime: newEndTime,
    });
    if (!updated) throw new NotFoundError('Appointment', appointmentId);

    return this.withDerivedFields(updated);
  }

  async complete(appointmentId: number) {
    const appointment = await this.appointmentRepo.findById(appointmentId);
    if (!appointment) throw new NotFoundError('Appointment', appointmentId);

    if (appointment.status !== 'BOOKED') {
      throw new AppError(
        'Only booked appointments can be completed',
        409,
        'INVALID_APPOINTMENT_STATUS',
      );
    }

    if (appointment.endTime.getTime() > Date.now()) {
      throw new AppError('Appointment has not ended yet', 400, 'APPOINTMENT_NOT_FINISHED');
    }

    const transitioned = await this.appointmentRepo.transitionStatus(
      appointmentId,
      'BOOKED',
      'COMPLETED',
    );

    if (!transitioned) {
      throw new AppError('Appointment status changed concurrently', 409, 'STATUS_CONFLICT');
    }

    const updated = await this.appointmentRepo.findById(appointmentId);
    return this.withDerivedFields(updated!);
  }

  private withDerivedFields(appointment: Appointment): Appointment {
    return {
      ...appointment,
      isPast: appointment.endTime.getTime() < Date.now(),
    };
  }

  private validateWorkingHours(startTime: Date, endTime: Date) {
    const startHour = startTime.getUTCHours();
    const endHour = endTime.getUTCHours();

    if (startHour < 9 || endHour > 18) {
      throw new AppError('Appointment must be between 09:00 and 18:00', 400, 'OUTSIDE_WORKING_HOURS');
    }
  }
}