import { Router } from "express";
import { asyncHandler } from "@/common/async-handler.ts";
import { validate } from "@/common/validate.ts";
import { requireAuth } from "@/modules/auth/auth.guard.ts";
import {
  getAllPostQuerySchema,
  getOnePostParamsSchema,
} from "@/modules/posts/posts.schema.ts";
import { getAll, getOne } from "@/modules/posts/posts.controller.ts";

export const postsRouter = Router();

postsRouter.use(requireAuth);
postsRouter.get(
  "/",
  validate({ query: getAllPostQuerySchema }),
  asyncHandler(getAll),
);
postsRouter.get(
  "/:id",
  validate({ params: getOnePostParamsSchema }),
  asyncHandler(getOne),
);
