"use client";

import { useUser } from "../components/shared/UserContext";

export function useAuth() {
  const { user, profile, isAdmin, isEmployer, isMember, isLoading, refetchProfile } = useUser();
  return { user, profile, isAdmin, isEmployer, isMember, isLoading, refetchProfile };
}
