import type { Metadata } from "next";
import { StaffTable } from "@/components/staff-table";
import { listAll } from "@/lib/appointments";
import { requirePageRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Manage appointments" };
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const user = await requirePageRole("staff", "/staff");
  const appointments = await listAll();
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Manage appointments</h1>
      <p className="mt-2 text-muted">
        Logged in as <strong className="text-ink">{user.username}</strong> (staff account). Appointments move from
        pending to confirmed to completed, and cannot move back.
      </p>
      <StaffTable appointments={appointments} />
    </>
  );
}
