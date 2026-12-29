# ClinicSlot

Clinic appointment booking for students and clinic staff.

Live site: https://csc337-clinic-appointments.vercel.app

AbdulRehman, FA23-BCS-008. CSC337 Advanced Web Technologies, Lab Final Term Exam, Variant 3 (resource: Clinic Slot, booking: Appointment).

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, TanStack Query, NextAuth, PostgreSQL with Prisma, Pino, Jest, React Testing Library and Playwright.

## Run locally

Requires Node.js 22 and a PostgreSQL database.

```bash
cp .env.example .env     # then fill in the values
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

## Test accounts

| Role | Username | Password |
|---|---|---|
| Student | `student1` | `pass1234` |
| Staff | `staff1` | `pass1234` |

## API

| Method | Endpoint | Access | Success | Errors |
|---|---|---|---|---|
| POST | `/api/v1/auth/login` | Public | 200 | 401, 422 |
| GET | `/api/v1/resources?page=&limit=&q=` | Public | 200 | 422 |
| GET | `/api/v1/resources/:id` | Public | 200 | 404 |
| POST | `/api/v1/bookings` with `{ "clinicSlotId": "..." }` | Student | 201 | 401, 403, 404, 409, 422 |
| GET | `/api/v1/bookings/mine` | Student | 200 | 401, 403 |
| PATCH | `/api/v1/bookings/:id/status` with `{ "status": "CONFIRMED" }` | Staff | 200 | 401, 403, 404, 409, 422 |
| GET | `/api/health` | Public | 200 | 503 |

Send `Authorization: Bearer <accessToken>` to protected endpoints. Errors have one format:

```json
{ "error": { "code": "SLOT_TAKEN", "message": "...", "correlationId": "..." } }
```

`/api/v1/resources` also accepts `availability=AVAILABLE` or `availability=BOOKED`.

## Tests

```bash
npm test                    # component tests
npm run build && npm run test:e2e   # end-to-end test, books one real slot
tests/api-check.sh          # every endpoint, against a running app
```

## Deploy to Vercel

Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEXTAUTH_SECRET`, `API_JWT_SECRET` and `NEXTAUTH_URL` in the project settings. The `vercel-build` script applies migrations and runs the seed, which only adds missing accounts and upcoming slots.

See [DECISIONS.md](DECISIONS.md) for the rendering strategies and other design choices.
