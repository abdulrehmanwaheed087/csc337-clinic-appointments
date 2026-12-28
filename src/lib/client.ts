import type { Appointment, AppointmentStatus, Availability, SlotPage } from "@/types/api";

/** Carries the HTTP status and the server's own message to the UI. */
export class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "RequestError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new RequestError(0, "Could not reach the server. Check your connection and try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new RequestError(res.status, body?.error?.message ?? "The request failed. Please try again.");
  }
  return body as T;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

export function fetchSlots(params: { page: number; limit: number; q?: string; availability?: Availability }) {
  const search = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.q) search.set("q", params.q);
  if (params.availability) search.set("availability", params.availability);
  return request<SlotPage>(`/api/v1/resources?${search}`);
}

export const fetchMyAppointments = () =>
  request<{ data: Appointment[] }>("/api/v1/bookings/mine").then((r) => r.data);

export const createAppointment = (clinicSlotId: string) =>
  request<{ data: Appointment }>("/api/v1/bookings", json("POST", { clinicSlotId })).then((r) => r.data);

export const changeStatus = (id: string, status: AppointmentStatus) =>
  request<{ data: Appointment }>(`/api/v1/bookings/${id}/status`, json("PATCH", { status })).then((r) => r.data);
