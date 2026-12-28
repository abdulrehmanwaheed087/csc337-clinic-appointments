"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchSlots } from "@/lib/client";
import { formatDate, formatTimeRange } from "@/lib/dates";
import { slotsKey, useBookSlot } from "@/lib/use-book-slot";

export function BookingForm() {
  const [slotId, setSlotId] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const booking = useBookSlot();
  const slots = useQuery({
    queryKey: [...slotsKey, "open"],
    queryFn: () => fetchSlots({ page: 1, limit: 50, availability: "AVAILABLE" }),
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    booking.reset();
    const slot = slots.data?.data.find((s) => s.id === slotId);
    if (!slot) {
      setFieldError("Select a clinic slot to book.");
      return;
    }
    setFieldError(null);
    booking.mutate(slot, { onSuccess: () => setSlotId("") });
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby="new-appointment" className="panel p-6">
      <h2 id="new-appointment" className="text-xl font-bold">Book an appointment</h2>
      <label htmlFor="slot" className="mt-5 block font-semibold">Clinic slot</label>
      <select
        id="slot"
        required
        value={slotId}
        onChange={(e) => {
          setSlotId(e.target.value);
          setFieldError(null);
        }}
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={fieldError ? "slot-error" : undefined}
        className="field mt-2"
      >
        <option value="">{slots.isPending ? "Loading open slots…" : "Select a slot"}</option>
        {slots.data?.data.map((slot) => (
          <option key={slot.id} value={slot.id}>
            {formatDate(slot.date)}, {formatTimeRange(slot)}: {slot.clinicName}, {slot.doctorName}
          </option>
        ))}
      </select>
      {fieldError && <p id="slot-error" role="alert" className="mt-2 text-sm font-medium text-danger">{fieldError}</p>}
      {slots.error && <p role="alert" className="mt-2 text-sm font-medium text-danger">{slots.error.message}</p>}
      {booking.isError && <p role="alert" data-testid="booking-error" className="alert mt-4">{booking.error.message}</p>}
      {booking.isSuccess && <p role="status" className="mt-4 font-semibold text-brand">Appointment booked.</p>}
      <button type="submit" disabled={booking.isPending} className="btn mt-5 w-full">
        {booking.isPending ? "Booking…" : "Book appointment"}
      </button>
    </form>
  );
}
