"use client";

import { useSearchParams } from "next/navigation";

import { PostsGridDesktop } from "@/app/_components/posts-grid-desktop";
import { PostsListMobile } from "@/app/_components/posts-list-mobile";
import { TagFilter } from "@/app/_components/tag-filter";
import { useIsDesktop } from "@/hooks/use-is-desktop";

export function PostsView() {
  const searchParams = useSearchParams();
  const tag = searchParams.get("tag") ?? undefined;
  const isDesktop = useIsDesktop();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-12 md:py-12">
      <header className="mb-8 max-w-3xl md:mb-12">
        <h1 className="text-foreground text-3xl font-semibold tracking-tight md:text-4xl">
          Editorial Posts
        </h1>
        <p className="text-muted-foreground mt-2 text-base md:text-lg">
          Explore the latest insights, research findings, and clinical
          guidelines curated by our health experts.
        </p>
      </header>
      <section className="mb-8">
        <TagFilter />
      </section>
      {isDesktop ? (
        <PostsGridDesktop tag={tag} />
      ) : (
        <PostsListMobile tag={tag} />
      )}
    </main>
  );
}
