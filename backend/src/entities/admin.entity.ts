import { BaseEntity, Column, Entity, PrimaryColumn } from "typeorm";

/**
 * System login account. Separate from `User` (post authors): only admins can
 * authenticate. `passwordHash` is a bcrypt hash — never store plaintext.
 */
@Entity()
export class Admin extends BaseEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column({ type: "text", unique: true })
  username!: string;

  /** Maps to `password_hash` via SnakeNamingStrategy. */
  @Column({ type: "text" })
  passwordHash!: string;

  @Column({ type: "text", default: "admin" })
  role!: string;
}
