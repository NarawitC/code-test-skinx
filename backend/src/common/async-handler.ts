import type { RequestHandler } from "express";

/** Wrap an async handler so a rejected promise reaches the error
 *  middleware uniformly (Express 5 forwards rejections, but wrapping
 *  keeps controller signatures clean and explicit). */
export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
