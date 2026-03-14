"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "../lib/supabase/server";
import { signupSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "../lib/validations";
import { env } from "../lib/env";
import { getPostAuthDestination } from "../lib/auth";
import { LOCAL_AUTH_COOKIE, LOCAL_ENROLLMENTS_COOKIE, serializeCookieValue, sessionCookieOptions } from "../lib/local-session";

function friendlyMessage(message: string): string {
  if (message.toLowerCase().includes("invalid")) return "Oops - check your email and password.";
  if (message.toLowerCase().includes("password")) return "Oops - please choose a stronger password.";
  if (message.toLowerCase().includes("already registered")) return "Oops - this email is already registered.";
  if (message.toLowerCase().includes("database error")) return "Signup could not be completed because the database user sync failed.";
  return "Oops - please try again.";
}

function normalizeBoolean(value: FormDataEntryValue | undefined) {
  return value === "true" || value === "on" || value === "1";
}

function shouldUseLocalFallback(message: string) {
  const normalized = message.toLowerCase();
  return normalized.includes("database error") || normalized.includes("fetch failed") || normalized.includes("unexpected_failure");
}

function clearLocalSessionCookies() {
  const store = cookies();
  store.set({ name: LOCAL_AUTH_COOKIE, value: "", ...sessionCookieOptions(0), maxAge: 0 });
  store.set({ name: LOCAL_ENROLLMENTS_COOKIE, value: "", ...sessionCookieOptions(0), maxAge: 0 });
}

async function resolveUserRole(userId: string, fallbackRole: string | null | undefined, supabase = createSupabaseServerClient()) {
  try {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    return profile?.role ?? fallbackRole ?? "member";
  } catch {
    return fallbackRole ?? "member";
  }
}

async function ensureProfileRow(params: {
  id: string;
  email: string;
  fullName?: string | null;
  role?: string | null;
  hipaaConsent?: boolean;
}) {
  try {
    const { supabaseAdmin } = await import("../lib/supabase/admin");
    await supabaseAdmin.from("profiles").upsert(
      {
        id: params.id,
        email: params.email,
        full_name: params.fullName ?? "",
        role: params.role ?? "member",
        hipaa_consent: params.hipaaConsent ?? false,
        hipaa_consented_at: params.hipaaConsent ? new Date().toISOString() : null,
        created_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
  } catch (error) {
    console.warn("Failed to upsert profile via service role:", error);
  }
}

export async function loginAction(formData: FormData): Promise<{ error?: string }> {
  const raw = Object.fromEntries(formData.entries());
  const redirectPath = typeof raw.redirect === "string" ? raw.redirect : null;
  const credentials = {
    email: String(raw.email ?? "").trim().toLowerCase(),
    password: String(raw.password ?? ""),
  };
  const parse = loginSchema.safeParse(credentials);
  if (!parse.success) return { error: "Oops - please enter valid credentials." };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parse.data);

  if (error) {
    const { verifyLocalUser } = await import("../lib/local-auth-store");
    const localUser = await verifyLocalUser(parse.data.email, parse.data.password);

    if (localUser) {
      cookies().set({
        name: LOCAL_AUTH_COOKIE,
        value: serializeCookieValue(localUser),
        ...sessionCookieOptions(),
      });
      revalidatePath("/");
      redirect("/plans");
    }

    return { error: friendlyMessage(error.message) };
  }

  clearLocalSessionCookies();

  const user = data.user;
  if (!user?.id || !user.email) return { error: "Oops - unable to complete login." };

  const fallbackRole = typeof user.user_metadata?.role === "string" ? user.user_metadata.role : null;
  const fullName = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  await ensureProfileRow({
    id: user.id,
    email: user.email,
    fullName,
    role: fallbackRole,
  });

  const role = await resolveUserRole(user.id, fallbackRole, supabase);
  const destination = role === "member" ? "/plans" : getPostAuthDestination(role, redirectPath);

  revalidatePath("/");
  redirect(destination);
}

export async function signupAction(formData: FormData): Promise<{ error?: string }> {
  const raw = Object.fromEntries(formData.entries());
  const normalized = {
    full_name: String(raw.full_name ?? "").trim(),
    email: String(raw.email ?? "").trim().toLowerCase(),
    password: String(raw.password ?? ""),
    role: String(raw.role ?? "member"),
    hipaa_consent: normalizeBoolean(raw.hipaa_consent as FormDataEntryValue | undefined),
  };
  const parse = signupSchema.safeParse(normalized);
  if (!parse.success) return { error: "Oops - please check your details." };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parse.data.email,
    password: parse.data.password,
    options: {
      data: {
        full_name: parse.data.full_name,
        role: parse.data.role,
      },
    },
  });

  if (error) {
    if (!shouldUseLocalFallback(error.message)) {
      return { error: friendlyMessage(error.message) };
    }

    const { storeLocalUser } = await import("../lib/local-auth-store");
    await storeLocalUser({
      email: parse.data.email,
      full_name: parse.data.full_name,
      password: parse.data.password,
    });

    clearLocalSessionCookies();
    revalidatePath("/");
    redirect("/login?signup=check-email");
  }

  clearLocalSessionCookies();

  const user = data.user;
  if (!user?.id || !user.email) {
    return { error: "Signup completed partially, but the account record was not returned by Supabase." };
  }

  const { storeLocalUser } = await import("../lib/local-auth-store");
  await storeLocalUser({
    email: parse.data.email,
    full_name: parse.data.full_name,
    password: parse.data.password,
  });

  await ensureProfileRow({
    id: user.id,
    email: user.email,
    fullName: parse.data.full_name,
    role: parse.data.role,
    hipaaConsent: parse.data.hipaa_consent,
  });

  if (data.session) {
    await supabase.auth.signOut();
  }

  revalidatePath("/");
  redirect("/login?signup=check-email");
}

export async function logoutAction(): Promise<void> {
  const supabase = createSupabaseServerClient();
  await supabase.auth.signOut();
  clearLocalSessionCookies();
  redirect("/");
}

export async function forgotPasswordAction(formData: FormData): Promise<{ error?: string; success?: boolean }> {
  const values = Object.fromEntries(formData.entries());
  const parse = forgotPasswordSchema.safeParse(values);
  if (!parse.success) return { error: "Oops - please enter a valid email." };

  const supabase = createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(String(values.email), {
    redirectTo: `${env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });

  return { success: true };
}

export async function resetPasswordAction(formData: FormData): Promise<{ error?: string }> {
  const values = Object.fromEntries(formData.entries());
  const parse = resetPasswordSchema.safeParse(values);
  if (!parse.success) return { error: "Oops - please enter a valid password." };

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: String(values.password) });
  if (error) return { error: friendlyMessage(error.message) };
  redirect("/login?reset=success");
}
