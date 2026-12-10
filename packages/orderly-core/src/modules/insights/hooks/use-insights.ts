"use client";

import { useQuery } from "@tanstack/react-query";
import { insightsRepository } from "../api";
import type { InsightsQuery } from "../types/insights";

export function insightsQueryKey(query: InsightsQuery) {
  return ["insights", query.date ?? ""] as const;
}

export function useInsights(query: InsightsQuery) {
  return useQuery({
    queryKey: insightsQueryKey(query),
    queryFn: () => insightsRepository.get(query),
    retry: false,
  });
}
