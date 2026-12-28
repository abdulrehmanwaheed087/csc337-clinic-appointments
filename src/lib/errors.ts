export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const unauthorized = (message = "Please log in to continue.") =>
  new ApiError(401, "UNAUTHORIZED", message);
export const forbidden = (message = "Your account is not allowed to do this.") =>
  new ApiError(403, "FORBIDDEN", message);
export const notFound = (message: string) => new ApiError(404, "NOT_FOUND", message);
export const conflict = (code: string, message: string) => new ApiError(409, code, message);
export const unprocessable = (message: string, details?: FieldErrors) =>
  new ApiError(422, "VALIDATION_ERROR", message, details);
