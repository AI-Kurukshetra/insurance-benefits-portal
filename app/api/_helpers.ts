import { cookies, headers } from "next/headers";
import { createServerClient, type CookieMethodsServerDeprecated, type CookieOptions } from "@supabase/ssr";

const writeLimits = new Map<string, { count: number; timestamp: number }>();

const normalizeSameSite = (options?: CookieOptions) => {
  if (!options) return options;
  const sameSite = options.sameSite;
  return {
    ...options,
    sameSite: sameSite === true ? "lax" : sameSite === false ? undefined : sameSite,
  };
};

export function getSupabase() {
  const cookieStore = cookies();
  const cookieMethods: CookieMethodsServerDeprecated = {
    get(name: string) {
      return cookieStore.get(name)?.value;
    },
    set(name: string, value: string, options: CookieOptions) {
      cookieStore.set({ name, value, ...normalizeSameSite(options) });
    },
    remove(name: string, options: CookieOptions) {
      cookieStore.set({ name, value: "", ...normalizeSameSite(options), maxAge: 0 });
    },
  };

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: cookieMethods,
    }
  );
}


export function getRequestIp(): string {
  const hdrs = headers();
  return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export function rateLimitWrite(limit = 20, windowMs = 60_000) {
  const ip = getRequestIp();
  const now = Date.now();
  const entry = writeLimits.get(ip);
  if (!entry || now - entry.timestamp > windowMs) {
    writeLimits.set(ip, { count: 1, timestamp: now });
    return { allowed: true };
  }
  if (entry.count >= limit) {
    return { allowed: false, retryAfter: windowMs - (now - entry.timestamp) };
  }
  entry.count += 1;
  writeLimits.set(ip, entry);
  return { allowed: true };
}

export function getPagination(url: string, defaultLimit = 10) {
  const { searchParams } = new URL(url);
  const page = Math.max(Number(searchParams.get("page") ?? 1), 1);
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? defaultLimit), 1), 50);
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  return { page, limit, from, to };
}





