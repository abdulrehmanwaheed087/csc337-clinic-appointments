"use client";

import { getSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

/** Only same-site paths, so a crafted link cannot send users elsewhere. */
function safePath(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setPending(true);
    try {
      const result = await signIn("credentials", {
        username: form.get("username"),
        password: form.get("password"),
        redirect: false,
      });
      if (!result?.ok) {
        setError(
          result?.error === "CredentialsSignin"
            ? "Incorrect username or password."
            : "Login is not available right now. Please try again.",
        );
        setPending(false);
        return;
      }
      const session = await getSession();
      const home = session?.user.role === "staff" ? "/staff" : "/dashboard";
      router.push(safePath(params.get("callbackUrl")) ?? home);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="panel mt-6 space-y-5 p-6">
      {error && <p role="alert" className="alert">{error}</p>}
      <div>
        <label htmlFor="username" className="font-semibold">Username</label>
        <input id="username" name="username" required maxLength={64} autoComplete="username" autoCapitalize="none" className="field mt-2" />
      </div>
      <div>
        <label htmlFor="password" className="font-semibold">Password</label>
        <input id="password" name="password" type="password" required maxLength={72} autoComplete="current-password" className="field mt-2" />
      </div>
      <button type="submit" disabled={pending} className="btn w-full">{pending ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
