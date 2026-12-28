import "server-only";
import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import type { Role, SessionUser } from "@/types/api";
import { CORRELATION_HEADER } from "./correlation";
import { TOKEN_TTL_SECONDS } from "./token";

function apiOrigin() {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercelHost ? `https://${vercelHost}` : "http://localhost:3000";
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: TOKEN_TTL_SECONDS },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: { username: {}, password: { type: "password" } },
      async authorize(credentials, req) {
        const correlationId = req.headers?.[CORRELATION_HEADER];
        const res = await fetch(new URL("/api/v1/auth/login", apiOrigin()), {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(correlationId && { [CORRELATION_HEADER]: correlationId }),
          },
          body: JSON.stringify({
            username: credentials?.username,
            password: credentials?.password,
          }),
          cache: "no-store",
        });
        if (res.status === 401 || res.status === 422) return null;
        if (!res.ok) throw new Error("LoginUnavailable");
        const { accessToken, user } = (await res.json()) as {
          accessToken: string;
          user: SessionUser;
        };
        return { ...user, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.username = user.username;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // The access token stays in the encrypted cookie and is not returned here.
    session({ session, token }) {
      session.user = { id: token.sub!, username: token.username, role: token.role };
      return session;
    },
  },
};

/** Server-side page guard, independent of the check in proxy.ts. */
export async function requirePageRole(role: Role, path: string) {
  const session = await getServerSession(authOptions);
  if (!session) redirect(`/login?callbackUrl=${encodeURIComponent(path)}`);
  if (session.user.role !== role) redirect(session.user.role === "staff" ? "/staff" : "/dashboard");
  return session.user;
}
