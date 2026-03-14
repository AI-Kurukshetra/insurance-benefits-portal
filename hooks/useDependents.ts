"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Dependent, DependentFormValues } from "../lib/types";
import { apiDelete, apiGet, apiPost, apiPut } from "./useApi";

interface DependentsResponse {
  data: Dependent[];
}

export function useDependents() {
  return useQuery({
    queryKey: ["dependents"],
    queryFn: async () => apiGet<DependentsResponse>("/api/dependents"),
  });
}

export function useCreateDependent() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DependentFormValues) => apiPost<{ data: Dependent }>("/api/dependents", payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dependents"] }),
  });
}

export function useUpdateDependent() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<DependentFormValues> }) =>
      apiPut<{ data: Dependent }>(`/api/dependents/${id}`, payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dependents"] }),
  });
}

export function useDeleteDependent() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apiDelete<{ success: boolean }>(`/api/dependents/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dependents"] }),
  });
}
