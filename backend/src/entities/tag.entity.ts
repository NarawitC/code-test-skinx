import { BaseEntity, Column, Entity, ManyToMany, PrimaryColumn } from "typeorm";
import { Post } from "@/entities/post.entity.ts";

/**
 * Post tag. A post can have many tags and a tag many posts (see the
 * `post_tags` join table, owned by `Post`). Ids come from the seed data.
 */
@Entity()
export class Tag extends BaseEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column({ type: "text", unique: true })
  name!: string;

  @ManyToMany(() => Post, (post) => post.tags)
  posts!: Post[];
}
