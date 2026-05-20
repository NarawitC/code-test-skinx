"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import { fetchPost, fetchPosts } from "@/lib/api-client";

interface CommonParams {
  tag?: string;
  pageSize: number;
}

export function usePostsPage({
  tag,
  page,
  pageSize,
}: CommonParams & { page: number }) {
  return useQuery({
    queryKey: ["posts", { tag: tag ?? null, page, pageSize }],
    queryFn: () => fetchPosts({ tag, page, pageSize }),
    placeholderData: keepPreviousData,
  });
}

export function usePost(id: string) {
  return useQuery({
    queryKey: ["post", id],
    queryFn: () => fetchPost(id),
    enabled: Boolean(id),
  });
}

export function usePostsInfinite({ tag, pageSize }: CommonParams) {
  return useInfiniteQuery({
    queryKey: ["posts", "infinite", { tag: tag ?? null, pageSize }],
    queryFn: ({ pageParam }) =>
      fetchPosts({ tag, page: pageParam as number, pageSize }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.total ? last.page + 1 : undefined,
  });
}
