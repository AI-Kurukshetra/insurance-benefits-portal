"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Enrollment, EnrollmentFormValues, EnrollmentWithPlan } from "../lib/types";
import { apiGet, apiPost } from "./useApi";

interface EnrollmentsResponse {
  data: EnrollmentWithPlan[];
}

export function useEnrollments(status?: string, enabled = true) {
  return useQuery({
    queryKey: ["enrollments", status ?? "all"],
    enabled,
    queryFn: async () => {
      const query = status ? `?status=${encodeURIComponent(status)}` : "";
      return apiGet<EnrollmentsResponse>(`/api/enrollments${query}`);
    },
  });
}

export function useCreateEnrollment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: EnrollmentFormValues) => apiPost<{ data: Enrollment }>("/api/enrollments", payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
}
