import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { LogoutButton } from "@/app/_components/logout-button";
import { ThemeToggle } from "@/app/_components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/initials";

interface TopAppBarProps {
  username: string;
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
        <LogoutButton />
      </div>
    </header>
  );
}
