import "server-only";
import { z } from "zod";
import type { ClinicSlot, Prisma } from "@/generated/prisma/client";
import type { Slot, SlotPage } from "@/types/api";
import { clinicToday } from "./dates";
import { db } from "./db";

export const DEFAULT_PAGE_SIZE = 9;

export const slotQuery = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
  q: z.string().trim().max(100).default(""),
  availability: z.enum(["AVAILABLE", "BOOKED"]).optional(),
});

export function toSlot(slot: ClinicSlot): Slot {
  return {
    id: slot.id,
    clinicName: slot.clinicName,
    doctorName: slot.doctorName,
    date: slot.date.toISOString().slice(0, 10),
    startTime: slot.startTime,
    endTime: slot.endTime,
    availability: slot.availability,
  };
}

/** Upcoming slots, soonest first. */
export async function listSlots(query: z.infer<typeof slotQuery>): Promise<SlotPage> {
  const { page, limit, q, availability } = query;
  const where: Prisma.ClinicSlotWhereInput = {
    date: { gte: new Date(clinicToday()) },
    ...(availability && { availability }),
    ...(q && {
      OR: [
        { clinicName: { contains: q, mode: "insensitive" } },
        { doctorName: { contains: q, mode: "insensitive" } },
      ],
    }),
  };
  const [rows, total] = await Promise.all([
    db.clinicSlot.findMany({
      where,
      orderBy: [{ date: "asc" }, { startTime: "asc" }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.clinicSlot.count({ where }),
  ]);
  return {
    data: rows.map(toSlot),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getSlot(id: string): Promise<Slot | null> {
  const slot = await db.clinicSlot.findUnique({ where: { id } });
  return slot && toSlot(slot);
}
