import Link from "next/link";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatPostedAt } from "@/lib/format-date";
import { htmlToText } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import type { Post } from "@/types/post";

interface PostCardProps {
  post: Post;
  variant?: "desktop" | "mobile";
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function PostCard({ post, variant = "desktop" }: PostCardProps) {
  const excerpt = htmlToText(post.content);
  const [firstTag, ...restTags] = post.tags;

  return (
    <Link
      href={`/posts/${post.id}`}
      className="group bg-card focus-visible:ring-ring flex h-full flex-col rounded-xl border p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md focus-visible:ring-2 focus-visible:outline-none"
    >
      {variant === "mobile" && firstTag ? (
        <span className="bg-secondary text-secondary-foreground mb-3 inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold">
          {firstTag.name}
        </span>
      ) : null}
      <h2 className="text-foreground group-hover:text-primary line-clamp-2 text-lg font-semibold tracking-tight transition-colors">
        {post.title}
      </h2>
      <p className="text-muted-foreground mt-2 line-clamp-3 text-sm">
        {excerpt}
      </p>
      <div
        className={cn(
          "mt-auto flex items-center justify-between gap-3 border-t pt-3",
          variant === "desktop" ? "mt-6" : "mt-4",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Avatar className="size-7">
            <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-semibold">
              {initials(post.author.username) || "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-medium">
              {post.author.username}
            </span>
            <span className="text-muted-foreground text-[11px]">
              {formatPostedAt(post.postedAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {(variant === "mobile" ? restTags : post.tags).map((tag) => (
            <span
              key={tag.id}
              className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-[11px] font-medium"
            >
              {tag.name}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
