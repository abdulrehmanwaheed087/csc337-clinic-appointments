import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { forbidden, unauthorized } from "./errors";
import type { Role, SessionUser } from "@/types/api";

export const TOKEN_TTL_SECONDS = 8 * 60 * 60;

function secret() {
  const value = process.env.API_JWT_SECRET;
  if (!value) throw new Error("API_JWT_SECRET is not set");
  return new TextEncoder().encode(value);
}

export function signAccessToken(user: SessionUser) {
  return new SignJWT({ username: user.username, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(secret());
}

export async function verifyAccessToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return { id: payload.sub!, username: payload.username as string, role: payload.role as Role };
  } catch {
    return null;
  }
}

/**
 * Accepts `Authorization: Bearer <accessToken>` from API clients. Browser calls
 * instead carry the encrypted NextAuth cookie, which holds the same token, so
 * the token itself is never exposed to page JavaScript.
 */
export async function requireRole(req: NextRequest, role: Role): Promise<SessionUser> {
  const header = req.headers.get("authorization");
  const token = header
    ? header.match(/^Bearer (.+)$/i)?.[1]
    : (await getToken({ req }))?.accessToken;
  const user = token ? await verifyAccessToken(token) : null;
  if (!user) throw unauthorized();
  if (user.role !== role) throw forbidden(`Only ${role} accounts can do this.`);
  return user;
}
