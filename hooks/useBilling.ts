"use client";

import { useQuery } from "@tanstack/react-query";
import type { BillingRecord } from "../lib/types";
import { apiGet } from "./useApi";

interface BillingResponse {
  data: BillingRecord[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function useBilling() {
  return useQuery({
    queryKey: ["billing"],
    queryFn: async () => apiGet<BillingResponse>("/api/billing"),
  });
}
