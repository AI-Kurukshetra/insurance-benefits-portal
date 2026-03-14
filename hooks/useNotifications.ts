"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Notification } from "../lib/types";
import { apiGet, apiPatch } from "./useApi";

interface NotificationsResponse {
  data: Notification[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function useNotifications(unread?: boolean) {
  return useQuery({
    queryKey: ["notifications", unread ? "unread" : "all"],
    queryFn: async () => {
      const query = unread ? "?unread=true" : "";
      return apiGet<NotificationsResponse>(`/api/notifications${query}`);
    },
  });
}

export function useMarkNotificationRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apiPatch<{ data: Notification }>(`/api/notifications/${id}/read`),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => apiPatch<{ success: boolean }>("/api/notifications/read-all"),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
