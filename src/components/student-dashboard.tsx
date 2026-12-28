"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchMyAppointments } from "@/lib/client";
import { formatDate, formatTimeRange } from "@/lib/dates";
import { appointmentsKey, OPTIMISTIC_PREFIX } from "@/lib/use-book-slot";
import { StatusBadge } from "./badges";
import { BookingForm } from "./booking-form";

export function StudentDashboard() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: appointmentsKey,
    queryFn: fetchMyAppointments,
  });

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:items-start">
      <BookingForm />
      <section aria-labelledby="existing">
        <h2 id="existing" className="text-xl font-bold">Existing appointments</h2>
        {isPending && <p role="status" className="panel mt-4 p-6 text-muted">Loading your appointments…</p>}
        {error && (
          <div role="alert" className="alert mt-4 flex flex-wrap items-center gap-4">
            {error.message}
            <button type="button" onClick={() => refetch()} className="cursor-pointer underline">Try again</button>
          </div>
        )}
        {data?.length === 0 && (
          <p className="panel mt-4 p-6 text-muted">You have no appointments yet. Book your first one with the form.</p>
        )}
        {data && data.length > 0 && (
          <ul className="mt-4 space-y-3">
            {data.map(({ id, status, clinicSlot }) => {
              const saving = id.startsWith(OPTIMISTIC_PREFIX);
              return (
                <li key={id} data-testid="appointment" data-slot-id={clinicSlot.id} className={`panel flex flex-wrap items-start justify-between gap-3 p-5 ${saving ? "opacity-60" : ""}`}>
                  <div>
                    <h3 className="font-bold">{clinicSlot.clinicName}</h3>
                    <p className="text-muted">{clinicSlot.doctorName}</p>
                    <p className="mt-2">{formatDate(clinicSlot.date)}, {formatTimeRange(clinicSlot)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {saving && <span className="text-sm text-muted">Saving…</span>}
                    <StatusBadge status={status} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
