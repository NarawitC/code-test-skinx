import { Tag } from "@/entities/tag.entity.ts";

/** Tag listing. Active Record (matches AuthService); `Tag` extends
 *  TypeORM `BaseEntity`, so no repository injection is needed. */
export class TagsService {
  getAll(): Promise<Tag[]> {
    return Tag.find({ order: { name: "ASC" } });
  }
}
