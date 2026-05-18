import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export interface ValidatedInput {
  body?: unknown;
  query?: unknown;
  params?: unknown;
}

/** Validate request parts with zod. Parsed values are placed on
 *  `res.locals.input` (Express 5 makes `req.query` read-only, so we do
 *  not write parsed data back onto `req`). A ZodError thrown here is
 *  turned into a 400 by the error handler. */
export function validate(schemas: {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}): RequestHandler {
  return (req, res, next) => {
    try {
      const input: ValidatedInput = {};
      if (schemas.body) input.body = schemas.body.parse(req.body);
      if (schemas.query) input.query = schemas.query.parse(req.query);
      if (schemas.params) input.params = schemas.params.parse(req.params);
      res.locals.input = input;
      next();
    } catch (err) {
      next(err);
    }
  };
}
