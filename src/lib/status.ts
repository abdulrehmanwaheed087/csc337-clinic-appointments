import type { AppointmentStatus } from "@/types/api";

const NEXT: Record<AppointmentStatus, AppointmentStatus | null> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "COMPLETED",
  COMPLETED: null,
};

/** Appointments move one step at a time: PENDING, CONFIRMED, COMPLETED. */
export const nextStatus = (status: AppointmentStatus) => NEXT[status];
