"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">This page could not load</h1>
      <p className="mt-3 text-muted">The server had a problem. Your appointments are not affected.</p>
      <button type="button" onClick={reset} className="btn mt-8">Try again</button>
    </div>
  );
}
