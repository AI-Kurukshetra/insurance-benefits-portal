"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Document } from "../lib/types";
import { apiDelete, apiForm, apiGet } from "./useApi";

interface DocumentsResponse {
  data: {
    plan_docs: Document[];
    uploads: Document[];
  };
  count: number;
  page: number;
  limit: number;
}

export function useDocuments() {
  return useQuery({
    queryKey: ["documents"],
    queryFn: async () => apiGet<DocumentsResponse>("/api/documents"),
  });
}

export function useUploadDocument() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; category: string; file: File }) => {
      const form = new FormData();
      form.append("name", payload.name);
      form.append("category", payload.category);
      form.append("file", payload.file);
      return apiForm<{ data: Document }>("/api/documents", form);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["documents"] }),
  });
}

export function useDeleteDocument() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apiDelete<{ success: boolean }>(`/api/documents/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["documents"] }),
  });
}
