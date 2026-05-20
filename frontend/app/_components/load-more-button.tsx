"use client";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface LoadMoreButtonProps {
  loaded: number;
  total: number;
  isFetching: boolean;
  onClick: () => void;
}

export function LoadMoreButton({
  loaded,
  total,
  isFetching,
  onClick,
}: LoadMoreButtonProps) {
  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <p className="text-muted-foreground text-xs">
        Showing {loaded} of {total}
      </p>
      <Button
        type="button"
        variant="outline"
        className="w-full rounded-full"
        disabled={isFetching}
        onClick={onClick}
      >
        {isFetching ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : null}
        Load more posts
      </Button>
    </div>
  );
}
