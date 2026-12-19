import type { Appointment, AppointmentStatus } from './appointments.schema';

export interface AppointmentRepository {
  findOverlapping(
    serviceId: number,
    startTime: Date,
    endTime: Date,
    excludeAppointmentId?: number,
  ): Promise<Appointment | null>;

  findById(id: number): Promise<Appointment | null>;
  create(data: Omit<Appointment, 'id' | 'status'>): Promise<Appointment>;

  update(
    id: number,
    data: Partial<Pick<Appointment, 'startTime' | 'endTime'>>,
  ): Promise<Appointment | null>;

  transitionStatus(
    id: number,
    fromStatus: AppointmentStatus,
    toStatus: AppointmentStatus,
  ): Promise<boolean>;

  findAllByUserId(userId: number, skip?: number, take?: number): Promise<Appointment[]>;
}