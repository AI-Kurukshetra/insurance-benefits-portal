"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Claim, ClaimWithDetails, ClaimFormValues } from "../lib/types";
import { apiGet, apiPost } from "./useApi";

interface ClaimsResponse {
  data: Claim[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

interface ClaimResponse {
  data: ClaimWithDetails;
}

export function useClaims(status?: string) {
  return useQuery({
    queryKey: ["claims", status ?? "all"],
    queryFn: async () => {
      const query = status ? `?status=${encodeURIComponent(status)}` : "";
      return apiGet<ClaimsResponse>(`/api/claims${query}`);
    },
  });
}

export function useClaim(claimId?: string) {
  return useQuery({
    queryKey: ["claim", claimId],
    enabled: Boolean(claimId),
    queryFn: async () => apiGet<ClaimResponse>(`/api/claims/${claimId}`),
  });
}

export function useCreateClaim() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ClaimFormValues) => apiPost<{ data: Claim }>("/api/claims", payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["claims"] });
    },
  });
}
