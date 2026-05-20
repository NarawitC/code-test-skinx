import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/app/_components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface TopAppBarProps {
  username: string;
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

export function TopAppBar({ username }: TopAppBarProps) {
  return (
    <header className="bg-background/95 sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b px-4 backdrop-blur-sm md:px-12">
      <Link href="/" aria-label="SkinX home">
        <BrandLogo />
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Avatar className="size-8" aria-label={`Signed in as ${username}`}>
          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
            {initials(username) || "U"}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
