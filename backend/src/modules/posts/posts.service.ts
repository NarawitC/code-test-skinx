import { In } from "typeorm";
import { Post } from "@/entities/post.entity.ts";
import { NotFoundError } from "@/common/http-error.ts";

export interface GetAllPostsParams {
  tags: string[];
  page: number;
  pageSize: number;
}

export interface GetAllPostsResult {
  data: Post[];
  page: number;
  pageSize: number;
  total: number;
}

/** Post reads. Active Record (matches AuthService/TagsService); `Post`
 *  extends TypeORM `BaseEntity`. Listing is two-phase: resolve the
 *  ordered page of ids first, then hydrate with relations. */
export class PostsService {
  async getAll({
    tags,
    page,
    pageSize,
  }: GetAllPostsParams): Promise<GetAllPostsResult> {
    const offset = (page - 1) * pageSize;

    let pageIds: string[];
    let total: number;

    if (tags.length === 0) {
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
      // All ids that carry every requested tag id, recency-ordered.
      const rows = await Post.createQueryBuilder("post")
        .select("post.id", "id")
        .innerJoin("post.tags", "tag")
        .where("tag.id IN (:...tags)", { tags })
        .groupBy("post.id")
        .having("COUNT(DISTINCT tag.id) = :tagCount", { tagCount: tags.length })
        .orderBy("post.postedAt", "DESC")
        .getRawMany<{ id: string }>();
      const allIds = rows.map((r) => r.id);
      total = allIds.length;
      pageIds = allIds.slice(offset, offset + pageSize);
    }

    if (pageIds.length === 0) {
      return { data: [], page, pageSize, total };
    }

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
