import { NextResponse } from "next/server";
import { parse, route } from "@/lib/api";
import { listSlots, slotQuery } from "@/lib/slots";

export const GET = route(async (req, { log }) => {
  const query = parse(slotQuery, Object.fromEntries(req.nextUrl.searchParams));
  const result = await listSlots(query);
  log.info({ page: query.page, total: result.meta.total }, "clinic slots listed");
  return NextResponse.json(result);
});
