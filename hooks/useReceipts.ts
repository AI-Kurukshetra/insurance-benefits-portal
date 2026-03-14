"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ClaimReceipt } from "../lib/types";
import { apiForm, apiGet } from "./useApi";

interface ReceiptsResponse {
  data: ClaimReceipt[];
}

export function useReceipts(claimId?: string) {
  return useQuery({
    queryKey: ["receipts", claimId],
    enabled: Boolean(claimId),
    queryFn: async () => apiGet<ReceiptsResponse>(`/api/receipts?claim_id=${claimId}`),
  });
}

export function useUploadReceipt() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { claimId: string; file: File; description?: string }) => {
      const form = new FormData();
      form.append("claim_id", payload.claimId);
      form.append("file", payload.file);
      if (payload.description) form.append("description", payload.description);
      return apiForm<{ data: ClaimReceipt }>("/api/receipts", form);
    },
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["receipts", variables.claimId] });
    },
  });
}
