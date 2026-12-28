import type { Metadata } from "next";
import { StudentDashboard } from "@/components/student-dashboard";
import { requirePageRole } from "@/lib/auth";

export const metadata: Metadata = { title: "My appointments" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requirePageRole("student", "/dashboard");
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">My appointments</h1>
      <p className="mt-2 text-muted">
        Logged in as <strong className="text-ink">{user.username}</strong> (student account)
      </p>
      <StudentDashboard />
    </>
  );
}
