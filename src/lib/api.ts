import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { Logger } from "pino";
import type { z } from "zod";
import { CORRELATION_HEADER, resolveCorrelationId } from "./correlation";
import { ApiError, unprocessable, type FieldErrors } from "./errors";
import { logger } from "./logger";

type Handler<P> = (
  req: NextRequest,
  ctx: { params: P; log: Logger; correlationId: string },
) => Promise<NextResponse>;

/**
 * Wraps a route handler with a request-scoped logger, the correlation ID
 * response header, and one error format for every endpoint.
 */
export function route<P = Record<string, never>>(handler: Handler<P>) {
  return async (req: NextRequest, { params }: { params: Promise<P> }) => {
    const correlationId = resolveCorrelationId(req.headers);
    const log = logger.child({ correlationId });
    const started = performance.now();
    const request = { method: req.method, path: req.nextUrl.pathname };
    log.info(request, "request started");

    let res: NextResponse;
    try {
      res = await handler(req, { params: await params, log, correlationId });
    } catch (err) {
      if (err instanceof ApiError) {
        log.warn({ status: err.status, code: err.code }, err.message);
        res = errorResponse(err, correlationId);
      } else {
        log.error({ err }, "unhandled error");
        res = errorResponse(
          new ApiError(500, "INTERNAL_ERROR", "Something went wrong on our side. Please try again."),
          correlationId,
        );
      }
    }
    res.headers.set(CORRELATION_HEADER, correlationId);
    log.info(
      { ...request, status: res.status, durationMs: Math.round(performance.now() - started) },
      "request completed",
    );
    return res;
  };
}

function errorResponse(err: ApiError, correlationId: string) {
  return NextResponse.json(
    { error: { code: err.code, message: err.message, details: err.details, correlationId } },
    { status: err.status },
  );
}

export function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const details: FieldErrors = {};
  for (const issue of result.error.issues) {
    (details[issue.path.join(".") || "body"] ??= []).push(issue.message);
  }
  throw unprocessable("Some of the submitted values are not valid.", details);
}

export async function parseBody<S extends z.ZodType>(req: NextRequest, schema: S) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw unprocessable("The request body must be valid JSON.");
  }
  return parse(schema, body);
}
