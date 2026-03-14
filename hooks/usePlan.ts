"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Plan, PlanFormValues } from "../lib/types";
import { apiGet, apiPut } from "./useApi";

export function usePlan(id?: string) {
  return useQuery({
    queryKey: ["plan", id],
    enabled: Boolean(id),
    queryFn: async () => apiGet<{ data: Plan }>(`/api/plans/${id}`),
  });
}

export function useUpdatePlan() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<PlanFormValues> }) => apiPut<{ data: Plan }>(`/api/plans/${id}`, payload),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["plans"] });
      client.invalidateQueries({ queryKey: ["plan", variables.id] });
    },
  });
}
