import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, route } from "@/lib/api";
import { advanceStatus } from "@/lib/appointments";
import { requireRole } from "@/lib/token";

const change = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED"], {
    error: "Status must be PENDING, CONFIRMED or COMPLETED.",
  }),
});

export const PATCH = route<{ id: string }>(async (req, { params, log }) => {
  const user = await requireRole(req, "staff");
  const { status } = await parseBody(req, change);
  const appointment = await advanceStatus(params.id, status);
  log.info({ staffId: user.id, appointmentId: params.id, status }, "appointment status changed");
  return NextResponse.json({ data: appointment });
});
