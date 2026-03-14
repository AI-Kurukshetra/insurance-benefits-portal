"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { WellnessPerk } from "../lib/types";
import { apiGet, apiPost } from "./useApi";

interface WellnessPerksResponse {
  data: WellnessPerk[];
}

interface WellnessScoreResponse {
  data: { score: number; trend: string; last_updated: string };
}

export function useWellnessPerks() {
  return useQuery({
    queryKey: ["wellness", "perks"],
    queryFn: async () => apiGet<WellnessPerksResponse>("/api/wellness"),
  });
}

export function useWellnessScore() {
  return useQuery({
    queryKey: ["wellness", "score"],
    queryFn: async () => apiGet<WellnessScoreResponse>("/api/wellness/score"),
  });
}

export function useClaimWellnessPerk() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (perk_type: string) => apiPost<{ data: WellnessPerk }>("/api/wellness", { perk_type }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["wellness", "perks"] });
    },
  });
}
