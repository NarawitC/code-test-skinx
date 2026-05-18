import { z } from "zod";

/** `?tags=a&tags=b` arrives as string | string[] | undefined. Normalize
 *  to string[]. */
export const getAllPostQuerySchema = z.object({
  tags: z
    .array(z.uuid())
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type PostsListQuery = z.infer<typeof getAllPostQuerySchema>;

export const getOnePostParamsSchema = z.object({
  id: z.uuid(),
});
export type PostIdParams = z.infer<typeof getOnePostParamsSchema>;
