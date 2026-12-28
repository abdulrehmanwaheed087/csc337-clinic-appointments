import Link from "next/link";

export default function SlotNotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-bold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold">Clinic slot not found</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        This slot does not exist or has been removed. Browse the list to find an open one.
      </p>
      <Link href="/resources" className="btn mt-8">Browse clinic slots</Link>
    </div>
  );
}
