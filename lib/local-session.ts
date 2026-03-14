import type { Profile } from "./types";

export const LOCAL_AUTH_COOKIE = "beam_local_auth";
export const LOCAL_ENROLLMENTS_COOKIE = "beam_local_enrollments";
export const LOCAL_ACCOUNTS_COOKIE = "beam_local_accounts";

export interface LocalAuthSession {
  id: string;
  email: string;
  full_name: string;
  role: "member";
  member_id: string;
  source: "local";
  created_at: string;
  updated_at: string;
}

export interface LocalAuthAccountRecord extends LocalAuthSession {
  password_hash: string;
}

export function serializeCookieValue<T>(value: T): string {
  return encodeURIComponent(JSON.stringify(value));
}

export function deserializeCookieValue<T>(value: string | null | undefined): T | null {
  if (!value) return null;
  try {
    return JSON.parse(decodeURIComponent(value)) as T;
  } catch {
    return null;
  }
}

export function createLocalId(prefix = "local"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createLocalMemberId(): string {
  return `BCLOCAL${Math.floor(Math.random() * 1000000).toString().padStart(6, "0")}`;
}

export function sessionCookieOptions(maxAge = 60 * 60 * 24 * 30) {
  return {
    path: "/",
    sameSite: "lax" as const,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

export function sessionOnlyCookieOptions() {
  return {
    path: "/",
    sameSite: "lax" as const,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };
}

export function buildLocalProfile(session: LocalAuthSession): Profile {
  return {
    id: session.id,
    email: session.email,
    full_name: session.full_name,
    phone: null,
    role: session.role,
    avatar_url: null,
    member_id: session.member_id,
    department: null,
    job_title: null,
    date_of_birth: null,
    address: null,
    city: null,
    state: null,
    zip: null,
    hipaa_consent: true,
    hipaa_consented_at: session.created_at,
    onboarding_complete: true,
    notification_prefs: {
      email_claims: true,
      email_enrollment: true,
      inapp_all: true,
    },
    created_at: session.created_at,
    updated_at: session.updated_at,
  };
}

export function isLocalSessionPath(pathname: string) {
  const allowed = ["/api/profile", "/api/enrollments", "/api/auth/logout", "/profile", "/my-plans"];
  return allowed.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}