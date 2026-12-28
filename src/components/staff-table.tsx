"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { changeStatus } from "@/lib/client";
import { formatDate, formatTimeRange } from "@/lib/dates";
import { nextStatus } from "@/lib/status";
import type { AppointmentStatus, StaffAppointment } from "@/types/api";
import { StatusBadge, statusLabel } from "./badges";

const ACTION: Partial<Record<AppointmentStatus, string>> = { CONFIRMED: "Confirm", COMPLETED: "Mark completed" };
const FILTERS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED"] as const;

export function StaffTable({ appointments }: { appointments: StaffAppointment[] }) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) => changeStatus(id, status),
    // Refresh after failures too: a conflict means this list is out of date.
    onSettled: () => startTransition(() => router.refresh()),
  });
  const busy = update.isPending || refreshing;
  const shown = filter === "ALL" ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <section className="mt-8">
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-4 font-medium aria-pressed:border-brand aria-pressed:bg-mint aria-pressed:text-brand"
          >
            {value === "ALL" ? "All" : statusLabel(value)}{" "}
            <span className="tabular-nums">
              {value === "ALL" ? appointments.length : appointments.filter((a) => a.status === value).length}
            </span>
          </button>
        ))}
      </div>
      {update.isError && <p role="alert" className="alert mt-4">{update.error.message}</p>}
      {shown.length === 0 ? (
        <p className="panel mt-4 p-6 text-muted">
          {filter === "ALL" ? "No student has booked an appointment yet." : `No ${statusLabel(filter).toLowerCase()} appointments.`}
        </p>
      ) : (
        <div className="panel mt-4 overflow-x-auto">
          <table className="w-full min-w-3xl text-left">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                {["Student", "Clinic", "Date and time", "Status", "Action"].map((h) => (
                  <th key={h} scope="col" className="px-5 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map(({ id, student, clinicSlot, status }) => {
                const next = nextStatus(status);
                return (
                  <tr key={id} data-testid="staff-row">
                    <td className="px-5 py-4 font-semibold">{student.username}</td>
                    <td className="px-5 py-4">
                      {clinicSlot.clinicName}
                      <span className="block text-sm text-muted">{clinicSlot.doctorName}</span>
                    </td>
                    <td className="px-5 py-4">
                      {formatDate(clinicSlot.date)}
                      <span className="block text-sm text-muted">{formatTimeRange(clinicSlot)}</span>
                    </td>
                    <td className="px-5 py-4"><StatusBadge status={status} /></td>
                    <td className="px-5 py-4">
                      {next ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => update.mutate({ id, status: next })}
                          className="btn-quiet px-4 py-2"
                        >
                          {ACTION[next]}
                        </button>
                      ) : (
                        <span className="text-sm text-muted">No further action</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
