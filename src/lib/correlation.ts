export const CORRELATION_HEADER = "x-correlation-id";

const VALID_ID = /^[A-Za-z0-9._:-]{1,128}$/;

/** Reuses the caller's ID when it is safe to log, otherwise generates one. */
export function resolveCorrelationId(headers: Headers): string {
  const incoming = headers.get(CORRELATION_HEADER)?.trim();
  return incoming && VALID_ID.test(incoming) ? incoming : crypto.randomUUID();
}
