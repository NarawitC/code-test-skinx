"use client";

import * as React from "react";

const DESKTOP_MIN = 768; // Tailwind `md:` breakpoint

/**
 * `true` when the viewport is at the `md:` breakpoint or wider.
 * Returns `false` on the server / first client render to avoid hydration
 * mismatches; flips to the real value on mount.
 */
export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = React.useState(false);

  React.useEffect(() => {
    const mql = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
    const apply = () => setIsDesktop(mql.matches);
    apply();
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, []);

  return isDesktop;
}
