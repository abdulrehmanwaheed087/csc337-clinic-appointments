import "server-only";
import { Prisma, type Appointment as Row, type ClinicSlot } from "@/generated/prisma/client";
import type { Appointment, AppointmentStatus, StaffAppointment } from "@/types/api";
import { slotStart } from "./dates";
import { db } from "./db";
import { conflict, notFound, unprocessable } from "./errors";
import { toSlot } from "./slots";
import { nextStatus } from "./status";

const slotTaken = () =>
  conflict("SLOT_TAKEN", "This clinic slot has already been booked. Please choose another one.");

const toAppointment = (row: Row & { clinicSlot: ClinicSlot }): Appointment => ({
  id: row.id,
  status: row.status,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
  clinicSlot: toSlot(row.clinicSlot),
});

export async function bookSlot(userId: string, clinicSlotId: string): Promise<Appointment> {
  try {
    return await db.$transaction(async (tx) => {
      const slot = await tx.clinicSlot.findUnique({ where: { id: clinicSlotId } });
      if (!slot) throw notFound("Clinic slot not found.");
      if (slot.availability === "BOOKED") throw slotTaken();
      if (slotStart(toSlot(slot).date, slot.startTime) <= new Date()) {
        throw unprocessable("This clinic slot has already started.", {
          clinicSlotId: ["Choose a slot in the future."],
        });
      }
      // The conditional update takes a row lock, so of two simultaneous
      // requests only one can flip the slot from AVAILABLE to BOOKED.
      const claimed = await tx.clinicSlot.updateMany({
        where: { id: clinicSlotId, availability: "AVAILABLE" },
        data: { availability: "BOOKED" },
      });
      if (claimed.count === 0) throw slotTaken();
      const created = await tx.appointment.create({
        data: { userId, clinicSlotId },
        include: { clinicSlot: true },
      });
      return toAppointment(created);
    });
  } catch (err) {
    // Backstop: the unique constraint on Appointment.clinicSlotId.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw slotTaken();
    }
    throw err;
  }
}

export async function listMine(userId: string): Promise<Appointment[]> {
  const rows = await db.appointment.findMany({
    where: { userId },
    include: { clinicSlot: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toAppointment);
}

export async function listAll(): Promise<StaffAppointment[]> {
  const rows = await db.appointment.findMany({
    include: { clinicSlot: true, user: { select: { id: true, username: true } } },
    orderBy: [{ clinicSlot: { date: "asc" } }, { clinicSlot: { startTime: "asc" } }],
  });
  return rows.map(({ user, ...row }) => ({ ...toAppointment(row), student: user }));
}

export async function advanceStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
  const current = await db.appointment.findUnique({ where: { id } });
  if (!current) throw notFound("Appointment not found.");
  const allowed = nextStatus(current.status);
  if (status !== allowed) {
    throw conflict(
      "INVALID_TRANSITION",
      allowed
        ? `A ${current.status} appointment can only move to ${allowed}.`
        : `A ${current.status} appointment cannot change status.`,
    );
  }
  const updated = await db.appointment.updateManyAndReturn({
    where: { id, status: current.status },
    data: { status },
    include: { clinicSlot: true },
  });
  if (!updated[0]) {
    throw conflict("STALE_STATUS", "Someone else just updated this appointment. Refresh and try again.");
  }
  return toAppointment(updated[0]);
}
