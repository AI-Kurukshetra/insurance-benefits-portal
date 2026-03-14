"use client";

import { useQuery } from "@tanstack/react-query";
import type { Provider } from "../lib/types";
import { apiGet } from "./useApi";

interface ProvidersResponse {
  data: Provider[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function useProviders(params?: {
  type?: string;
  search?: string;
  accepting_new?: boolean;
  state?: string;
}) {
  return useQuery({
    queryKey: ["providers", params ?? {}],
    queryFn: async () => {
      const query = new URLSearchParams();
      if (params?.type) query.set("type", params.type);
      if (params?.search) query.set("search", params.search);
      if (params?.accepting_new !== undefined) query.set("accepting_new", String(params.accepting_new));
      if (params?.state) query.set("state", params.state);
      const suffix = query.toString();
      return apiGet<ProvidersResponse>(`/api/providers${suffix ? `?${suffix}` : ""}`);
    },
  });
}
