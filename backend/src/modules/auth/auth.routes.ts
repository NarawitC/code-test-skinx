import { Router } from "express";
import { asyncHandler } from "../../common/async-handler.js";
import { validate } from "../../common/validate.js";
import { requireAuth } from "./auth.guard.js";
import { loginBodySchema } from "./auth.schema.js";
import { login, me } from "./auth.controller.js";

export const authRouter = Router();

authRouter.post(
  "/login",
  validate({ body: loginBodySchema }),
  asyncHandler(login),
);
authRouter.get("/me", requireAuth, me);
