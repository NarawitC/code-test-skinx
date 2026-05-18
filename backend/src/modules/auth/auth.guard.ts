import type { RequestHandler } from "express";
import passport from "passport";
import { UnauthorizedError } from "../../common/http-error.js";

/** Authenticate via the JWT strategy and surface failures through the
 *  JSON error envelope instead of passport's default plaintext 401. */
export const requireAuth: RequestHandler = (req, res, next) => {
  passport.authenticate(
    "jwt",
    { session: false },
    (err: unknown, user: Express.User | false) => {
      if (err) return next(err);
      if (!user) return next(new UnauthorizedError("Unauthorized"));
      req.user = user;
      next();
    },
  )(req, res, next);
};
