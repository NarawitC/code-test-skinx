"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { LoadMoreButton } from "@/app/_components/load-more-button";
import { PostCard } from "@/app/_components/post-card";
import { PostCardSkeleton } from "@/app/_components/post-card-skeleton";
import { Button } from "@/components/ui/button";
import { usePostsInfinite } from "@/hooks/use-posts";

const PAGE_SIZE = 5;

interface PostsListMobileProps {
  tag?: string;
}

export function PostsListMobile({ tag }: PostsListMobileProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = usePostsInfinite({ tag, pageSize: PAGE_SIZE });

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="bg-card flex flex-col items-center gap-3 rounded-xl border p-8 text-center">
        <p className="text-foreground text-sm">Couldn&apos;t load posts.</p>
        <Button type="button" onClick={() => query.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const pages = query.data.pages;
  const posts = pages.flatMap((p) => p.data);
  const total = pages[0]?.total ?? 0;

  if (posts.length === 0) {
    return (
      <div className="bg-card flex flex-col items-center gap-3 rounded-xl border p-8 text-center">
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
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} variant="mobile" />
      ))}
      {query.hasNextPage ? (
        <LoadMoreButton
          loaded={posts.length}
          total={total}
          isFetching={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        />
      ) : (
        <p className="text-muted-foreground mt-4 text-center text-xs">
          Showing all {total} posts
        </p>
      )}
    </div>
  );
}
