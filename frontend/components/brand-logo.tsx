import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
        <Sparkles className="size-4" aria-hidden />
      </span>
      <span className="text-foreground text-lg font-semibold tracking-tight">
        Skin <span className="text-primary">X</span>
      </span>
    </div>
  );
}
