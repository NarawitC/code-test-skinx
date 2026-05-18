import type { Request, Response } from "express";
import { TagsService } from "@/modules/tags/tags.service.ts";

const service = new TagsService();

export async function listTags(_req: Request, res: Response): Promise<void> {
  res.json(await service.getAll());
}
