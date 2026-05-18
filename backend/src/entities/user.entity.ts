import { BaseEntity, Column, Entity, OneToMany, PrimaryColumn } from "typeorm";
import { Post } from "@/entities/post.entity.ts";

/**
 * Post author. Data only — authors cannot log in (system access is via
 * `Admin`). Ids are the UUIDs supplied by the seed data, so the primary key
 * is assigned, not generated.
 *
 * SnakeNamingStrategy maps this to table `user` (a reserved word — TypeORM
 * auto-quotes it; the generated seed SQL quotes it too).
 */
@Entity()
export class User extends BaseEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  name!: string;

  @OneToMany(() => Post, (post) => post.author)
  posts!: Post[];
}
