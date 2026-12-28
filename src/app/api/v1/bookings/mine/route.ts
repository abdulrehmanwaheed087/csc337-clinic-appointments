import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { listMine } from "@/lib/appointments";
import { requireRole } from "@/lib/token";

export const GET = route(async (req, { log }) => {
  const user = await requireRole(req, "student");
  const data = await listMine(user.id);
  log.info({ userId: user.id, count: data.length }, "own appointments listed");
  return NextResponse.json({ data }, { headers: { "cache-control": "no-store" } });
});
