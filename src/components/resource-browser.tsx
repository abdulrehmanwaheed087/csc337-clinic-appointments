"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchSlots } from "@/lib/client";
import { slotsKey } from "@/lib/use-book-slot";
import type { SlotPage } from "@/types/api";
import { ResourceCard } from "./resource-card";

export function ResourceBrowser({ firstPage }: { firstPage: SlotPage }) {
  const [input, setInput] = useState("");
  const [{ q, page }, setQuery] = useState({ q: "", page: 1 });
  const { limit } = firstPage.meta;

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = input.trim();
      setQuery((current) => (current.q === next ? current : { q: next, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [input]);

  const { data, error, isPlaceholderData, refetch } = useQuery({
    queryKey: [...slotsKey, { page, limit, q }],
    queryFn: () => fetchSlots({ page, limit, q }),
    // The cached HTML can be a minute old, so it is shown first and refreshed.
    initialData: page === 1 && !q ? firstPage : undefined,
    placeholderData: keepPreviousData,
  });

  const goTo = (next: number) => {
    setQuery({ q, page: next });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <div className="mt-6 max-w-md">
        <label htmlFor="slot-search" className="font-semibold">Search by clinic or doctor</label>
        <input
          id="slot-search"
          type="search"
          value={input}
          maxLength={100}
          onChange={(e) => setInput(e.target.value)}
          placeholder="For example, dental or Dr. Sana"
          className="field mt-2"
        />
      </div>

      {error && (
        <div role="alert" className="alert mt-6 flex flex-wrap items-center gap-4">
          {error.message}
          <button type="button" onClick={() => refetch()} className="cursor-pointer underline">Try again</button>
        </div>
      )}

      {data && (
        <div className={isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <p role="status" className="mt-6 text-sm text-muted">
            {data.meta.total === 0
              ? q ? `No clinic slots match “${q}”. Try another clinic or doctor.` : "No upcoming clinic slots right now."
              : `${data.meta.total} upcoming slots`}
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((slot) => <ResourceCard key={slot.id} slot={slot} />)}
          </div>
          {data.meta.totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
              <button type="button" className="btn-quiet" disabled={page <= 1 || isPlaceholderData} onClick={() => goTo(page - 1)}>Previous</button>
              <span className="tabular-nums">Page {data.meta.page} of {data.meta.totalPages}</span>
              <button type="button" className="btn-quiet" disabled={page >= data.meta.totalPages || isPlaceholderData} onClick={() => goTo(page + 1)}>Next</button>
            </nav>
          )}
        </div>
      )}
    </>
  );
}
