"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../lib/supabase/server";
import { updateProfileSchema, updateNotificationPrefsSchema } from "../lib/validations";
import { createAuditLog } from "../lib/audit";

const toBoolean = (value: FormDataEntryValue | null | undefined) => {
  const text = String(value ?? "");
  return text === "true" || text === "on" || text === "1";
};

export async function updateProfileAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parse = updateProfileSchema.safeParse(raw);
  if (!parse.success) return { error: "Oops — please check your profile details." };

  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." };

  const { data: profile, error } = await supabase
    .from("profiles")
    .update(parse.data)
    .eq("id", auth.user.id)
    .select("*")
    .single();

  if (error) return { error: "Oops — unable to update profile." };

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "member",
    actor_email: auth.user.email ?? undefined,
    action: "profile.updated",
    resource_type: "profile",
    resource_id: auth.user.id,
  });

  revalidatePath("/profile");
  return { success: true, profile };
}

export async function updateHIPAAConsentAction() {
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." };

  const { error } = await supabase
    .from("profiles")
    .update({ hipaa_consent: true, hipaa_consented_at: new Date().toISOString() })
    .eq("id", auth.user.id);

  if (error) return { error: "Oops — unable to update consent." };
  revalidatePath("/dashboard");
  return { success: true };
}

export async function completeOnboardingAction() {
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." };

  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_complete: true })
    .eq("id", auth.user.id);

  if (error) return { error: "Oops — unable to update onboarding." };
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateNotificationPrefsAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parse = updateNotificationPrefsSchema.safeParse({
    email_claims: toBoolean(raw.email_claims),
    email_enrollment: toBoolean(raw.email_enrollment),
    inapp_all: toBoolean(raw.inapp_all),
  });
  if (!parse.success) return { error: "Oops — please check your preferences." };

  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." };

  const { error } = await supabase
    .from("profiles")
    .update({ notification_prefs: parse.data })
    .eq("id", auth.user.id);

  if (error) return { error: "Oops — unable to save preferences." };

  revalidatePath("/profile");
  return { success: true };
}

export async function uploadAvatarAction(formData: FormData) {
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Oops — please select a file." };

  const path = `${auth.user.id}/avatar-${Date.now()}-${file.name}`;
  const { data, error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
  if (error) return { error: "Oops — upload failed." };

  const { data: publicUrl } = supabase.storage.from("avatars").getPublicUrl(data.path);
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl.publicUrl })
    .eq("id", auth.user.id);

  if (profileError) return { error: "Oops — unable to save avatar." };

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "member",
    actor_email: auth.user.email ?? undefined,
    action: "profile.avatar_updated",
    resource_type: "profile",
    resource_id: auth.user.id,
  });

  revalidatePath("/profile");
  return { success: true, avatar_url: publicUrl.publicUrl };
}


