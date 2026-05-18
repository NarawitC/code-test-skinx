import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryColumn,
} from "typeorm";
import { Tag } from "@/entities/tag.entity.ts";
import { User } from "@/entities/user.entity.ts";
import { BaseEntity } from "typeorm";

/**
 * A blog post. `content` is stored as raw HTML (rendered by the frontend).
 * Ids come from the seed data, so the primary key is assigned, not generated.
 *
 * All names are derived by SnakeNamingStrategy (no explicit overrides):
 * table `post`, FK column `author_id`, join table `post_tags_tag`
 * (`post_id`, `tag_id`).
 */
@Entity()
export class Post extends BaseEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text" })
  content!: string;

  /** Indexed: the post list is ordered by recency. Maps to `posted_at`
   *  via SnakeNamingStrategy. */
  @Index()
  @Column({ type: "timestamptz" })
  postedAt!: Date;

  @ManyToOne(() => User, (user) => user.posts, { nullable: false })
  author!: User;

  @ManyToMany(() => Tag, (tag) => tag.posts)
  @JoinTable()
  tags!: Tag[];
}
