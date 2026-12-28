import type { AppointmentStatus, Availability } from "@/types/api";

const base = "inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap";

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  return availability === "AVAILABLE" ? (
    <span className={`${base} bg-mint text-brand`}>Available</span>
  ) : (
    <span className={`${base} bg-line text-muted`}>Booked</span>
  );
}

const STATUS = {
  PENDING: { label: "Pending", style: "bg-amber-soft text-amber-ink" },
  CONFIRMED: { label: "Confirmed", style: "bg-sky-soft text-sky-ink" },
  COMPLETED: { label: "Completed", style: "bg-mint text-brand" },
} satisfies Record<AppointmentStatus, { label: string; style: string }>;

export const statusLabel = (status: AppointmentStatus) => STATUS[status].label;

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`${base} ${STATUS[status].style}`}>{STATUS[status].label}</span>;
}
