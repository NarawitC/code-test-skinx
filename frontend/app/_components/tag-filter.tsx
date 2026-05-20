"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronsUpDown, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useTags } from "@/hooks/use-tags";
import { cn } from "@/lib/utils";

const ALL = { id: "__all__", name: "All" } as const;

export function TagFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeId = searchParams.get("tag");
  const { data: tags, isPending, isError } = useTags();
  const [open, setOpen] = React.useState(false);

  const activeName =
    activeId && tags ? tags.find((t) => t.id === activeId)?.name : undefined;

  function select(nextId: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextId) {
      params.set("tag", nextId);
    } else {
      params.delete("tag");
    }
    params.delete("page");
    router.replace(`/?${params.toString()}`, { scroll: false });
    setOpen(false);
  }

  if (isPending) {
    return <Skeleton className="h-11 w-full max-w-sm rounded-xl" />;
  }
  if (isError || !tags) {
    return <p className="text-destructive text-sm">Couldn&apos;t load tags.</p>;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="bg-card relative h-11 w-full max-w-sm justify-between rounded-xl pr-3 pl-10 font-normal"
          />
        }
      >
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden
        />
        <span
          className={cn("truncate", !activeName && "text-muted-foreground")}
        >
          {activeName ?? "Search tags..."}
        </span>
        <ChevronsUpDown
          className="text-muted-foreground ml-2 size-4 shrink-0"
          aria-hidden
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) p-0"
      >
        <Command>
          <CommandInput placeholder="Search tags..." />
          <CommandList>
            <CommandEmpty>No tags found.</CommandEmpty>
            <CommandGroup>
              <CommandItem value={ALL.name} onSelect={() => select(null)}>
                <Check
                  className={cn(
                    "mr-2 size-4",
                    activeId === null ? "opacity-100" : "opacity-0",
                  )}
                  aria-hidden
                />
                {ALL.name}
              </CommandItem>
              {tags.map((tag) => (
                <CommandItem
                  key={tag.id}
                  value={tag.name}
                  onSelect={() => select(tag.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 size-4",
                      activeId === tag.id ? "opacity-100" : "opacity-0",
                    )}
                    aria-hidden
                  />
                  {tag.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
