import { createServerClient, type CookieMethodsServerDeprecated, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "../env";

const normalizeSameSite = (options?: CookieOptions) => {
  if (!options) return options;
  const sameSite = options.sameSite;
  return {
    ...options,
    sameSite: sameSite === true ? "lax" : sameSite === false ? undefined : sameSite,
  };
};

export function createSupabaseServerClient() {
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

  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: cookieMethods,
  });
}
