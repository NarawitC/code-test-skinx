"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { PaginationNumbered } from "@/app/_components/pagination-numbered";
import { PostCard } from "@/app/_components/post-card";
import { PostCardSkeleton } from "@/app/_components/post-card-skeleton";
import { Button } from "@/components/ui/button";
import { usePostsPage } from "@/hooks/use-posts";

const PAGE_SIZE = 9;

interface PostsGridDesktopProps {
  tag?: string;
}

export function PostsGridDesktop({ tag }: PostsGridDesktopProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageParam = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1;

  const query = usePostsPage({ tag, page, pageSize: PAGE_SIZE });

  function setPage(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (next <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(next));
    }
    router.replace(`/?${params.toString()}`, { scroll: false });
  }

  if (query.isPending) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="bg-card flex flex-col items-center gap-3 rounded-xl border p-10 text-center">
        <p className="text-foreground text-sm">Couldn&apos;t load posts.</p>
        <Button type="button" onClick={() => query.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const { data, total } = query.data;
  if (data.length === 0) {
    return (
      <div className="bg-card flex flex-col items-center gap-3 rounded-xl border p-10 text-center">
        <p className="text-foreground text-sm">
          {tag ? "No posts match this tag." : "No posts yet."}
        </p>
        {tag ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.delete("tag");
              params.delete("page");
              router.replace(`/?${params.toString()}`, { scroll: false });
            }}
          >
            Clear filter
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((post) => (
          <PostCard key={post.id} post={post} variant="desktop" />
        ))}
      </div>
      <PaginationNumbered
        page={page}
        total={total}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </>
  );
}
