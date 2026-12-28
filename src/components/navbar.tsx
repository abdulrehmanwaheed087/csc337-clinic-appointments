"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const role = session?.user.role;

  const links = [
    { href: "/", label: "Home" },
    { href: "/resources", label: "Clinic slots" },
    ...(role === "student" ? [{ href: "/dashboard", label: "My appointments" }] : []),
    ...(role === "staff" ? [{ href: "/staff", label: "Manage appointments" }] : []),
  ];

  async function logOut() {
    queryClient.clear();
    await signOut({ callbackUrl: "/" });
  }

  return (
    <header className="border-b border-line bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
        <Link href="/" className="mr-auto flex items-center gap-2 text-lg font-bold text-brand">
          <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="currentColor" />
            <path d="M16 9v14M9 16h14" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          </svg>
          ClinicSlot
        </Link>
        <div className="order-3 flex w-full gap-5 overflow-x-auto sm:order-none sm:w-auto">
          {links.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 py-2 font-medium whitespace-nowrap ${active ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
        <div className="flex min-h-11 min-w-24 items-center justify-end gap-3">
          {status === "authenticated" && (
            <>
              <span className="hidden text-sm text-muted md:inline">{session.user.username}</span>
              <button type="button" onClick={logOut} className="btn-quiet px-4 py-2">Log out</button>
            </>
          )}
          {status === "unauthenticated" && (
            <Link href="/login" className="btn px-4 py-2">Log in</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
