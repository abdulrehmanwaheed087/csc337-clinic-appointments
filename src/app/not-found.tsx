import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-bold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-muted">Check the address, or start again from the home page.</p>
      <Link href="/" className="btn mt-8">Go to home page</Link>
    </div>
  );
}
