import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { notFound } from "@/lib/errors";
import { getSlot } from "@/lib/slots";

export const GET = route<{ id: string }>(async (_req, { params }) => {
  const slot = await getSlot(params.id);
  if (!slot) throw notFound("Clinic slot not found.");
  return NextResponse.json({ data: slot });
});
