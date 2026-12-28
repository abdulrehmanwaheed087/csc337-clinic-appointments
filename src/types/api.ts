export type Role = "student" | "staff";
export type Availability = "AVAILABLE" | "BOOKED";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED";

export interface SessionUser {
  id: string;
  username: string;
  role: Role;
}

export interface Slot {
  id: string;
  clinicName: string;
  doctorName: string;
  /** Calendar date, YYYY-MM-DD */
  date: string;
  /** 24-hour HH:MM, Pakistan time */
  startTime: string;
  endTime: string;
  availability: Availability;
}

export interface Appointment {
  id: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
  clinicSlot: Slot;
}

export interface StaffAppointment extends Appointment {
  student: { id: string; username: string };
}

export interface SlotPage {
  data: Slot[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
