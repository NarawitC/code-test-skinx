import type { Request, Response } from "express";
import { PostsService } from "@/modules/posts/posts.service.ts";
import type {
  PostsListQuery,
  PostIdParams,
} from "@/modules/posts/posts.schema.ts";

const service = new PostsService();

export async function getAll(_req: Request, res: Response): Promise<void> {
  const { tags, page, pageSize } = res.locals.input.query as PostsListQuery;
  res.json(await service.getAll({ tags, page, pageSize }));
}

export async function getOne(_req: Request, res: Response): Promise<void> {
  const { id } = res.locals.input.params as PostIdParams;
  res.json(await service.getOne(id));
}
