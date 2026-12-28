import Link from "next/link";
import { formatDate, formatTimeRange } from "@/lib/dates";
import type { Slot } from "@/types/api";
import { AvailabilityBadge } from "./badges";

export function ResourceCard({ slot }: { slot: Slot }) {
  return (
    <article data-testid="slot-card" className="panel flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-bold">{slot.clinicName}</h2>
        <AvailabilityBadge availability={slot.availability} />
      </div>
      <p className="text-muted">{slot.doctorName}</p>
      <p className="mt-4 font-semibold">{formatDate(slot.date)}</p>
      <p className="mb-5 tabular-nums">{formatTimeRange(slot)}</p>
      <Link
        href={`/resources/${slot.id}`}
        aria-label={`View details: ${slot.clinicName}, ${formatDate(slot.date)}, ${formatTimeRange(slot)}`}
        className="btn-quiet mt-auto"
      >
        View details
      </Link>
    </article>
  );
}
