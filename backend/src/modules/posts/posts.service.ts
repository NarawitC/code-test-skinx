import { In } from "typeorm";
import { Post } from "@/entities/post.entity.ts";
import { AppDataSource } from "@/database/data-source.ts";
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

/** Post reads (Active Record). List is two-phase: page the ids first,
 *  then hydrate with relations. */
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
      // AND filter: WHERE keeps only requested-tag rows; HAVING
      // COUNT(DISTINCT tag.id) = tags.length means the post has them all.
      // (Assumes no duplicate ids in `tags`.) `total` repeats the same
      // grouped predicate in a subquery so it matches the paged result.
      const totalRow = await AppDataSource.createQueryBuilder()
        .select("COUNT(*)", "count")
        .from(
          (qb) =>
            qb
              .subQuery()
              .select("post.id", "id")
              .from(Post, "post")
              .innerJoin("post.tags", "tag")
              .where("tag.id IN (:...tags)", { tags })
              .groupBy("post.id")
              .having("COUNT(DISTINCT tag.id) = :tagCount", {
                tagCount: tags.length,
              }),
          "sub",
        )
        .getRawOne<{ count: string }>();
      total = Number(totalRow?.count ?? 0);

      // Same predicate, paginated at the DB (LIMIT/OFFSET apply after
      // GROUP BY/HAVING/ORDER BY).
      const rows = await Post.createQueryBuilder("post")
        .select("post.id", "id")
        .innerJoin("post.tags", "tag")
        .where("tag.id IN (:...tags)", { tags })
        .groupBy("post.id")
        .having("COUNT(DISTINCT tag.id) = :tagCount", { tagCount: tags.length })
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
