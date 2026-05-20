import { Skeleton } from "@/components/ui/skeleton";

export function PostDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6 md:py-12">
      <Skeleton className="mb-8 h-5 w-24" />
      <Skeleton className="mb-3 h-9 w-3/4 md:h-12" />
      <Skeleton className="mb-8 h-9 w-1/2 md:h-12" />
      <div className="mb-10 flex items-center gap-3 border-y py-4">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="bg-card flex flex-col gap-3 rounded-xl border p-6 md:p-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}
