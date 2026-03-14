"use client";

import { useQuery } from "@tanstack/react-query";
import type { Profile } from "../lib/types";
import { apiGet } from "./useApi";

interface UsersResponse {
  data: Profile[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function useUsers(search?: string) {
  return useQuery({
    queryKey: ["users", search ?? ""],
    queryFn: async () => {
      const suffix = search ? `?search=${encodeURIComponent(search)}` : "";
      return apiGet<UsersResponse>(`/api/users${suffix}`);
    },
  });
}
