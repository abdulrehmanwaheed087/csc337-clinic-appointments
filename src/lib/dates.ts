// Clinics are in Pakistan (UTC+5, no daylight saving).
const CLINIC_OFFSET = "+05:00";

export function slotStart(date: string, startTime: string) {
  return new Date(`${date}T${startTime}:00${CLINIC_OFFSET}`);
}

/** Today's calendar date at the clinic, as YYYY-MM-DD. */
export function clinicToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(now);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const formatTimeRange = (s: { startTime: string; endTime: string }) =>
  `${formatTime(s.startTime)} to ${formatTime(s.endTime)}`;
