"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Beneficiary, BeneficiaryFormValues } from "../lib/types";
import { apiDelete, apiGet, apiPost, apiPut } from "./useApi";

interface BeneficiariesResponse {
  data: Beneficiary[];
}

export function useBeneficiaries() {
  return useQuery({
    queryKey: ["beneficiaries"],
    queryFn: async () => apiGet<BeneficiariesResponse>("/api/beneficiaries"),
  });
}

export function useCreateBeneficiary() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: BeneficiaryFormValues) => apiPost<{ data: Beneficiary }>("/api/beneficiaries", payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ["beneficiaries"] }),
  });
}

export function useUpdateBeneficiary() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<BeneficiaryFormValues> }) =>
      apiPut<{ data: Beneficiary }>(`/api/beneficiaries/${id}`, payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ["beneficiaries"] }),
  });
}

export function useDeleteBeneficiary() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apiDelete<{ success: boolean }>(`/api/beneficiaries/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["beneficiaries"] }),
  });
}
