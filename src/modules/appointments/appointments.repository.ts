import type { Appointment } from './appointments.schema';


export interface AppointmentRepository {
  findOverlapping(serviceId: number, startTime: Date, endTime: Date): Promise<Appointment | null>;
  create(data: Omit<Appointment, 'id' | 'status'>): Promise<Appointment>;
  findAllByUserId(userId: number, skip?: number, take?: number): Promise<Appointment[]>; 
}