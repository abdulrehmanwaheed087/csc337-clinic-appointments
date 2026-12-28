import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 3_000;

async function databaseIsUp() {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("database check timed out")), TIMEOUT_MS);
  });
  try {
    await Promise.race([db.$queryRaw`SELECT 1`, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export const GET = route(async (_req, { log }) => {
  let database: "up" | "down" = "up";
  try {
    await databaseIsUp();
  } catch (err) {
    database = "down";
    log.error({ reason: err instanceof Error ? err.name : "unknown" }, "database check failed");
  }
  const healthy = database === "up";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { database },
    },
    { status: healthy ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
});
