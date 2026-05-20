"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PostDetailSkeleton } from "@/app/posts/[id]/_components/post-detail-skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePost } from "@/hooks/use-posts";
import { ApiError } from "@/lib/api-client";
import { formatPostedAt } from "@/lib/format-date";
import { initials } from "@/lib/initials";
import { sanitizeHtml } from "@/lib/sanitize";

interface PostDetailViewProps {
  id: string;
}

export function PostDetailView({ id }: PostDetailViewProps) {
  const query = usePost(id);

  if (query.isPending) {
    return <PostDetailSkeleton />;
  }

  if (query.isError) {
    const notFound =
      query.error instanceof ApiError && query.error.status === 404;
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 md:px-6 md:py-24">
        <div className="bg-card flex flex-col items-center gap-3 rounded-xl border p-10 text-center">
          <p className="text-foreground text-sm">
            {notFound ? "Post not found." : "Couldn’t load this post."}
          </p>
          <div className="flex gap-2">
            {!notFound ? (
              <Button type="button" onClick={() => query.refetch()}>
                Retry
              </Button>
            ) : null}
            <Link
              href="/"
              className={buttonVariants({ variant: "outline" })}
            >
              Back to posts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const post = query.data;
  const safeHtml = sanitizeHtml(post.content);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6 md:py-12">
      <Link
        href="/"
        className="text-muted-foreground hover:text-primary group mb-8 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        All posts
      </Link>

      <header className="mb-10">
        <h1 className="text-foreground text-3xl font-semibold tracking-tight md:text-5xl md:leading-[1.1]">
          {post.title}
        </h1>
        <div className="mt-6 flex flex-col gap-3 border-y py-4 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-10">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                {initials(post.author.name) || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-foreground text-sm font-medium">
                {post.author.name}
              </span>
              <span className="text-muted-foreground text-xs">
                Published {formatPostedAt(post.postedAt)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <article className="bg-card rounded-xl border p-6 shadow-sm md:p-10">
        <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
      </article>

      <footer className="mt-10 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground mr-1 text-sm font-medium">
            Tags:
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag.id}
              className="bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-xs font-medium"
            >
              {tag.name}
            </span>
          ))}
        </div>
        <Link
          href="/"
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeft className="size-4" />
          Back to all posts
        </Link>
      </footer>
    </main>
  );
}
