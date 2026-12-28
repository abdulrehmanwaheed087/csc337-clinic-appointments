import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, route } from "@/lib/api";
import { bookSlot } from "@/lib/appointments";
import { requireRole } from "@/lib/token";

const booking = z.object({
  clinicSlotId: z.string({ error: "Select a clinic slot." }).trim().min(1, "Select a clinic slot.").max(64),
});

export const POST = route(async (req, { log }) => {
  const user = await requireRole(req, "student");
  const { clinicSlotId } = await parseBody(req, booking);
  const appointment = await bookSlot(user.id, clinicSlotId);
  revalidatePath("/resources");
  log.info({ userId: user.id, clinicSlotId, appointmentId: appointment.id }, "appointment created");
  return NextResponse.json({ data: appointment }, { status: 201 });
});
