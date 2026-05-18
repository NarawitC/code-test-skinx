import { Router } from "express";
import { asyncHandler } from "@/common/async-handler.ts";
import { requireAuth } from "@/modules/auth/auth.guard.ts";
import { listTags } from "@/modules/tags/tags.controller.ts";

export const tagsRouter = Router();

tagsRouter.use(requireAuth);
tagsRouter.get("/", asyncHandler(listTags));
