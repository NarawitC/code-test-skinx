import type { Tag } from "@/types/tag";

export interface Author {
  id: string;
  username: string;
  role?: string;
}

export interface Post {
  id: string;
  title: string;
  /** HTML; the list view renders only a plain-text excerpt. */
  content: string;
  /** ISO 8601 from the backend. */
  postedAt: string;
  author: Author;
  tags: Tag[];
}

export interface PostsPage {
  data: Post[];
  page: number;
  pageSize: number;
  total: number;
}
