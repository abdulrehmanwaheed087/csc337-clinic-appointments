import Link from "next/link";

// SSG: the page has no per-request data, so it is rendered once at build time.
export const dynamic = "force-static";

const STEPS = [
  { title: "Find a slot", body: "Search upcoming slots by clinic or doctor and see which ones are still open." },
  { title: "Book it", body: "Log in with your student account and reserve the slot. Each slot holds one appointment." },
  { title: "Follow its status", body: "Clinic staff confirm your appointment, and mark it completed after your visit." },
];

export default function HomePage() {
  return (
    <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-12">
      <section>
        <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
          Book your clinic appointment online
        </h1>
        <p className="mt-5 max-w-prose text-lg text-muted">
          ClinicSlot shows students every open appointment across the campus clinics.
          Pick a doctor and a time, and the slot is yours.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/resources" className="btn">Browse clinic slots</Link>
          <Link href="/login" className="btn-quiet">Log in</Link>
        </div>
      </section>
      <section aria-labelledby="how" className="panel p-6 sm:p-8">
        <h2 id="how" className="text-xl font-bold">How booking works</h2>
        <ol className="mt-5 divide-y divide-line">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4 py-5 last:pb-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint font-bold text-brand">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
