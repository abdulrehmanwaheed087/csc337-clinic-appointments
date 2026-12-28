import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge } from "@/components/badges";
import { BookSlotPanel } from "@/components/book-slot-panel";
import { formatDate, formatTimeRange } from "@/lib/dates";
import { getSlot } from "@/lib/slots";

export const metadata: Metadata = { title: "Slot details" };

// SSR: rendered on every request, because availability must be current here.
export const dynamic = "force-dynamic";

export default async function SlotPage({ params }: { params: Promise<{ id: string }> }) {
  const slot = await getSlot((await params).id);
  if (!slot) notFound();

  const facts = [
    ["Doctor", slot.doctorName],
    ["Date", formatDate(slot.date)],
    ["Time", formatTimeRange(slot)],
  ];

  return (
    <>
      <Link href="/resources" className="font-medium text-brand hover:underline">Back to clinic slots</Link>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section className="panel p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{slot.clinicName}</h1>
            <AvailabilityBadge availability={slot.availability} />
          </div>
          <dl className="mt-6 divide-y divide-line">
            {facts.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[6rem_1fr] gap-4 py-4 last:pb-0">
                <dt className="text-muted">{term}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <BookSlotPanel slot={slot} />
      </div>
    </>
  );
}
