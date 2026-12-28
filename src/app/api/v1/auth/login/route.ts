import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, route } from "@/lib/api";
import { db } from "@/lib/db";
import { unauthorized } from "@/lib/errors";
import { signAccessToken, TOKEN_TTL_SECONDS } from "@/lib/token";

const credentials = z.object({
  username: z.string().trim().min(1, "Enter your username.").max(64),
  password: z.string().min(1, "Enter your password.").max(72),
});

// Compared against when the username is unknown, so both failures take as long.
const DUMMY_HASH = bcrypt.hashSync("unused", 12);

export const POST = route(async (req, { log }) => {
  const { username, password } = await parseBody(req, credentials);
  const user = await db.user.findUnique({ where: { username } });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw unauthorized("Incorrect username or password.");

  const publicUser = { id: user.id, username: user.username, role: user.role };
  log.info({ userId: user.id, role: user.role }, "login succeeded");
  return NextResponse.json(
    {
      accessToken: await signAccessToken(publicUser),
      tokenType: "Bearer",
      expiresIn: TOKEN_TTL_SECONDS,
      user: publicUser,
    },
    { headers: { "cache-control": "no-store" } },
  );
});
