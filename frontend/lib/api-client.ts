import type { Post, PostsPage } from "@/types/post";
import type { Tag } from "@/types/tag";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function getJson<T>(input: string): Promise<T> {
  const res = await fetch(input, { credentials: "same-origin" });
  if (!res.ok) {
    throw new ApiError(`Request failed: ${res.status}`, res.status);
  }
  return (await res.json()) as T;
}

export function fetchTags(): Promise<Tag[]> {
  return getJson<Tag[]>("/api/tags");
}

export interface FetchPostsParams {
  tag?: string;
  page: number;
  pageSize: number;
}

export function fetchPosts({
  tag,
  page,
  pageSize,
}: FetchPostsParams): Promise<PostsPage> {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));
  if (tag) params.set("tag", tag);
  return getJson<PostsPage>(`/api/posts?${params.toString()}`);
}

export function fetchPost(id: string): Promise<Post> {
  return getJson<Post>(`/api/posts/${encodeURIComponent(id)}`);
}
