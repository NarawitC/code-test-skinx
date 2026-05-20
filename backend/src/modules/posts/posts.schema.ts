import { z } from "zod";

export const getAllPostQuerySchema = z.object({
  tag: z.uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type PostsListQuery = z.infer<typeof getAllPostQuerySchema>;

export const getOnePostParamsSchema = z.object({
  id: z.uuid(),
});
export type PostIdParams = z.infer<typeof getOnePostParamsSchema>;
