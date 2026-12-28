import type { Metadata } from "next";
import { ResourceBrowser } from "@/components/resource-browser";
import { DEFAULT_PAGE_SIZE, listSlots } from "@/lib/slots";

export const metadata: Metadata = { title: "Clinic slots" };

// ISR: the first page is served from cache and rebuilt at most once a minute,
// or straight after a booking through revalidatePath.
export const revalidate = 60;

export default async function ResourcesPage() {
  const firstPage = await listSlots({ page: 1, limit: DEFAULT_PAGE_SIZE, q: "" });
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Clinic slots</h1>
      <p className="mt-2 text-muted">Upcoming appointments across the campus clinics. All times are Pakistan time.</p>
      <ResourceBrowser firstPage={firstPage} />
    </>
  );
}
