"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";
import type { Profile } from "../../lib/types";

interface UserContextValue {
  user: { id: string; email: string | null } | null;
  profile: Profile | null;
  isAdmin: boolean;
  isEmployer: boolean;
  isMember: boolean;
  isLoading: boolean;
  refetchProfile: () => Promise<void>;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  profile: null,
  isAdmin: false,
  isEmployer: false,
  isMember: false,
  isLoading: true,
  refetchProfile: async () => {},
});

export function useUser() {
  return useContext(UserContext);
}

export default function UserContextProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserContextValue["user"]>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);

    const { data: auth } = await supabase.auth.getUser();

    try {
      const response = await fetch("/api/profile", {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        if (!auth.user) {
          setUser(null);
          setProfile(null);
        } else {
          setUser({ id: auth.user.id, email: auth.user.email ?? null });
          setProfile(null);
        }
        setIsLoading(false);
        return;
      }

      const payload = (await response.json()) as { data?: Profile | null };
      const profileData = payload.data ?? null;
      setProfile(profileData);
      setUser(
        profileData
          ? { id: profileData.id, email: profileData.email ?? null }
          : auth.user
            ? { id: auth.user.id, email: auth.user.email ?? null }
            : null
      );
    } catch {
      if (!auth.user) {
        setUser(null);
        setProfile(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchProfile();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      fetchProfile();
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [fetchProfile, supabase]);

  const value = useMemo(
    () => ({
      user,
      profile,
      isAdmin: profile?.role === "admin",
      isEmployer: profile?.role === "employer",
      isMember: profile?.role === "member",
      isLoading,
      refetchProfile: fetchProfile,
    }),
    [user, profile, isLoading, fetchProfile]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
