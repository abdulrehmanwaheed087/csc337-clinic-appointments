import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";
import { logger } from "@/lib/logger";

/** Assigns the correlation ID and does a first, optimistic session check. */
export async function proxy(req: NextRequest) {
  const correlationId = resolveCorrelationId(req.headers);
  const log = logger.child({ correlationId });
  const { pathname } = req.nextUrl;
  log.info({ method: req.method, path: pathname }, "request received");

  const redirectTo = await guard(req);
  let res: NextResponse;
  if (redirectTo) {
    res = NextResponse.redirect(redirectTo);
  } else {
    const headers = new Headers(req.headers);
    headers.set(CORRELATION_HEADER, correlationId);
    res = NextResponse.next({ request: { headers } });
  }
  res.headers.set(CORRELATION_HEADER, correlationId);
  log.info({ path: pathname, redirectTo: redirectTo?.pathname }, redirectTo ? "request redirected" : "request forwarded");
  return res;
}

async function guard(req: NextRequest): Promise<URL | null> {
  const { pathname } = req.nextUrl;
  const needs = /^\/dashboard(\/|$)/.test(pathname) ? "student" : /^\/staff(\/|$)/.test(pathname) ? "staff" : null;
  if (!needs) return null;
  const token = await getToken({ req });
  if (!token) {
    const login = new URL("/login", req.url);
    login.searchParams.set("callbackUrl", pathname);
    return login;
  }
  if (token.role === needs) return null;
  return new URL(token.role === "staff" ? "/staff" : "/dashboard", req.url);
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|icon.svg).*)"],
};
