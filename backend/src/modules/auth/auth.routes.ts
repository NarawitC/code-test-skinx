import { Router } from "express";
import { asyncHandler } from "@/common/async-handler.ts";
import { validate } from "@/common/validate.ts";
import { requireAuth } from "@/modules/auth/auth.guard.ts";
import { loginBodySchema } from "@/modules/auth/auth.schema.ts";
import { login, me } from "@/modules/auth/auth.controller.ts";

export const authRouter = Router();

authRouter.post(
  "/login",
  validate({ body: loginBodySchema }),
  asyncHandler(login),
);
authRouter.get("/me", requireAuth, me);
