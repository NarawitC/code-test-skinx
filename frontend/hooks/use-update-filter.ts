"use client";

import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";

interface FilterUpdate {
  /** `string` sets the tag, `null` clears it, `undefined` leaves it alone. */
  tag?: string | null;
  /** `number` sets the page (values `<= 1` clear it), `null` clears it, `undefined` leaves it alone. */
  page?: number | null;
}

/**
 * Writer for the All Posts URL state. Always uses `router.replace` with
 * `scroll: false`. Preserves params that aren't named in the update.
 */
export function useUpdateFilter(): (update: FilterUpdate) => void {
  const router = useRouter();
  const searchParams = useSearchParams();

  return React.useCallback(
    (update: FilterUpdate) => {
      const params = new URLSearchParams(searchParams.toString());

      if (update.tag !== undefined) {
        if (update.tag === null) params.delete("tag");
        else params.set("tag", update.tag);
      }

      if (update.page !== undefined) {
        if (update.page === null || update.page <= 1) params.delete("page");
        else params.set("page", String(update.page));
      }

      router.replace(`/?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );
}
