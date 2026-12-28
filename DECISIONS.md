# Decisions

## Rendering strategies

| Page | Rendering strategy | Reason |
|---|---|---|
| `/` | SSG (`dynamic = "force-static"`) | The landing page is the same for every visitor and has no live data, so it is built once and served as static HTML. |
| `/login` | SSG shell with a Client Component form | The page itself never changes. Only the form needs browser state. |
| `/resources` | ISR (`revalidate = 60`) with a Client Component for search and paging | The list is public and read often. A cached first page loads fast, is rebuilt at most once every 60 seconds, and is also rebuilt after a booking with `revalidatePath`. The browser then refreshes availability through the API. |
| `/resources/[id]` | SSR (`dynamic = "force-dynamic"`, uncached) | Students decide to book here, so availability must be read from the database on every request. |
| `/dashboard` | SSR guard with Client Components | The server checks the session on each request. The appointment list and form are client-side because they use TanStack Query and optimistic updates. |
| `/staff` | SSR guard and data, with a Client Component table | Staff need current data for all students, read on the server after the role check. Status buttons need browser events. |

Everything is a Server Component unless it needs state, events or a browser API.

## Other decisions

- **One Next.js application.** The pages and the `/api/v1` Route Handlers share types and deploy together.
- **Double booking.** Booking runs in a transaction that updates the slot only if it is still `AVAILABLE`. A unique constraint on `Appointment.clinicSlotId` makes the database refuse a second appointment even if application code is wrong. Both cases return HTTP 409.
- **Status changes.** Appointments move one step at a time: `PENDING`, `CONFIRMED`, `COMPLETED`. Skipping a step or moving back returns 409. An unknown status value returns 422.
- **Access token.** The login API returns a signed token for API clients. In the browser, NextAuth keeps it inside its encrypted, HTTP-only cookie, so page JavaScript never sees it.
- **Authorization.** `proxy.ts` (the Next.js 16 name for middleware) redirects early. Each protected page and API route checks the role again on the server.
- **Correlation IDs.** An incoming `x-correlation-id` is reused only if it has safe characters and at most 128 of them. Otherwise a new ID is generated.
- **Clinic time.** Slot times are Pakistan time. A slot that has already started cannot be booked.
