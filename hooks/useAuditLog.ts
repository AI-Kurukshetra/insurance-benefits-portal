"use client";

import { useQuery } from "@tanstack/react-query";
import type { AuditLog } from "../lib/types";
import { apiGet } from "./useApi";

interface AuditLogResponse {
  data: AuditLog[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function useAuditLog() {
  return useQuery({
    queryKey: ["audit-log"],
    queryFn: async () => apiGet<AuditLogResponse>("/api/audit-log"),
  });
}
