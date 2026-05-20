import { In } from "typeorm";
import { Post } from "@/entities/post.entity.ts";
import { NotFoundError } from "@/common/http-error.ts";

export interface GetAllPostsParams {
  tag?: string;
  page: number;
  pageSize: number;
}

export interface GetAllPostsResult {
  data: Post[];
  page: number;
  pageSize: number;
  total: number;
}

/** Post reads (Active Record). getAll is two-phase: page the ids first,
 *  then hydrate with relations. */
export class PostsService {
  async getAll({
    tag,
    page,
    pageSize,
  }: GetAllPostsParams): Promise<GetAllPostsResult> {
    const offset = (page - 1) * pageSize;

    let pageIds: string[];
    let total: number;

    if (!tag) {
      // No filter: all posts, recency-ordered, paginated.
      const rows = await Post.createQueryBuilder("post")
        .select("post.id", "id")
        .orderBy("post.postedAt", "DESC")
        .limit(pageSize)
        .offset(offset)
        .getRawMany<{ id: string }>();
      pageIds = rows.map((r) => r.id);
      total = await Post.count();
    } else {
      // Single-tag filter: INNER JOIN keeps posts that carry the tag.
      const base = Post.createQueryBuilder("post")
        .innerJoin("post.tags", "tag")
        .where("tag.id = :tag", { tag });

      total = await base.clone().getCount();

      const rows = await base
        .select("post.id", "id")
        .orderBy("post.postedAt", "DESC")
        .limit(pageSize)
        .offset(offset)
        .getRawMany<{ id: string }>();
      pageIds = rows.map((r) => r.id);
    }

    if (pageIds.length === 0) {
      return { data: [], page, pageSize, total };
    }

    // Hydrate the page; `IN` doesn't preserve order, so re-order to match
    // the recency-ordered ids. Returns each post's full tag list.
    const entities = await Post.find({
      where: { id: In(pageIds) },
      relations: { author: true, tags: true },
    });
    const byId = new Map(entities.map((p) => [p.id, p]));
    const data = pageIds
      .map((id) => byId.get(id))
      .filter((p): p is Post => p !== undefined);

    return { data, page, pageSize, total };
  }

  async getOne(id: string): Promise<Post> {
    const post = await Post.findOne({
      where: { id },
      relations: { author: true, tags: true },
    });
    if (!post) throw new NotFoundError("Post not found");
    return post;
  }
}
