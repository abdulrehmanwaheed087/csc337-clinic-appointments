"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBookSlot } from "@/lib/use-book-slot";
import type { Slot } from "@/types/api";

export function BookSlotPanel({ slot }: { slot: Slot }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const booking = useBookSlot();

  let content: React.ReactNode;
  if (booking.isSuccess) {
    content = (
      <div role="status">
        <p className="font-semibold text-brand">Appointment booked.</p>
        <p className="mt-1 text-muted">It is pending until clinic staff confirm it.</p>
        <Link href="/dashboard" className="btn mt-5 w-full">View my appointments</Link>
      </div>
    );
  } else if (slot.availability === "BOOKED" && !booking.isPending) {
    content = <p className="text-muted">This slot is already booked. Choose another one from the list.</p>;
  } else if (status === "loading") {
    content = <p className="text-muted">Checking your account…</p>;
  } else if (!session) {
    content = (
      <>
        <p className="text-muted">Log in with a student account to book this slot.</p>
        <Link href={`/login?callbackUrl=/resources/${slot.id}`} className="btn mt-5 w-full">Log in to book</Link>
      </>
    );
  } else if (session.user.role !== "student") {
    content = <p className="text-muted">Only student accounts can book appointments.</p>;
  } else {
    content = (
      <>
        <p className="text-muted">You are booking as {session.user.username}.</p>
        <button
          type="button"
          className="btn mt-5 w-full"
          disabled={booking.isPending}
          onClick={() => booking.mutate(slot, { onSettled: () => router.refresh() })}
        >
          {booking.isPending ? "Booking…" : "Book this slot"}
        </button>
      </>
    );
  }

  return (
    <section aria-labelledby="book" className="panel p-6">
      <h2 id="book" className="mb-3 text-xl font-bold">Book an appointment</h2>
      {booking.isError && <p role="alert" className="alert mb-4">{booking.error.message}</p>}
      {content}
    </section>
  );
}
