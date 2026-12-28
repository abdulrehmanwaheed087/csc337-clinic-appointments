import type { DefaultSession } from "next-auth";
import type { Role } from "./api";

declare module "next-auth" {
  interface User {
    id: string;
    username: string;
    role: Role;
    accessToken: string;
  }
  interface Session {
    user: { id: string; username: string; role: Role } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username: string;
    role: Role;
    accessToken: string;
  }
}
