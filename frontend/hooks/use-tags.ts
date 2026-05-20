"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchTags } from "@/lib/api-client";

export function useTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
