import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "@/common/http-error.ts";

/** 404 for unmatched routes — forwarded to the error handler. */
export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, "Route not found", "NOT_FOUND"));
};

/** Central error middleware. Produces a stable envelope:
 *  { error: { message, code?, details? } }. 500s never leak internals. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        message: "Validation failed",
        code: "BAD_REQUEST",
        details: err.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json({
      error: { message: err.message, code: err.code, details: err.details },
    });
    return;
  }

  // Unknown / unexpected: log server-side, return opaque 500.
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: { message: "Internal server error", code: "INTERNAL" },
  });
};
