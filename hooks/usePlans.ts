"use client";

import { useQuery } from "@tanstack/react-query";
import type { Plan } from "../lib/types";
import { apiGet } from "./useApi";

interface PlansResponse {
  data: Plan[];
}

export function usePlans(params?: { type?: string; featured?: boolean; active?: boolean; search?: string }) {
  return useQuery({
    queryKey: ["plans", params ?? {}],
    queryFn: async () => {
      const query = new URLSearchParams();
      if (params?.type) query.set("type", params.type);
      if (params?.featured !== undefined) query.set("featured", String(params.featured));
      if (params?.active !== undefined) query.set("active", String(params.active));
      if (params?.search) query.set("search", params.search);
      const suffix = query.toString();
      return apiGet<PlansResponse>(`/api/plans${suffix ? `?${suffix}` : ""}`);
    },
  });
}
