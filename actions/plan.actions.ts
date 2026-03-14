"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../lib/supabase/server";
import { createPlanSchema, updatePlanSchema } from "../lib/validations";
import { generateSlug } from "../lib/utils";
import { createAuditLog } from "../lib/audit";

const toBoolean = (value: FormDataEntryValue | null | undefined) => {
  const text = String(value ?? "");
  return text === "true" || text === "on" || text === "1";
};

async function requireAdmin() {
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." } as const;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
  if (profile?.role !== "admin") return { error: "Insufficient permissions." } as const;
  return { supabase, user: auth.user } as const;
}

export async function createPlanAction(formData: FormData) {
  const admin = await requireAdmin();
  if ("error" in admin) return { error: admin.error };

  const raw = Object.fromEntries(formData.entries());
  const parse = createPlanSchema.safeParse({
    name: raw.name,
    type: raw.type,
    tier: raw.tier,
    short_description: raw.short_description,
    description: raw.description,
    premium_individual: Number(raw.premium_individual),
    premium_family: Number(raw.premium_family),
    deductible: Number(raw.deductible),
    out_of_pocket_max: Number(raw.out_of_pocket_max),
    max_coverage: Number(raw.max_coverage),
    coverage_network: raw.coverage_network,
    highlights: typeof raw.highlights === "string" ? raw.highlights.split("|") : [],
    tags: typeof raw.tags === "string" ? raw.tags.split(",").map((t) => t.trim()) : [],
    recommendation_score: Number(raw.recommendation_score),
    is_active: toBoolean(raw.is_active),
    is_featured: toBoolean(raw.is_featured),
  });
  if (!parse.success) return { error: "Oops — please check the plan details." };

  const { data: plan, error } = await admin.supabase
    .from("plans")
    .insert({
      ...parse.data,
      slug: generateSlug(parse.data.name),
      created_by: admin.user.id,
    })
    .select("*")
    .single();

  if (error) return { error: "Oops — unable to create plan." };

  await createAuditLog({
    actor_id: admin.user.id,
    actor_role: "admin",
    actor_email: admin.user.email ?? undefined,
    action: "plan.created",
    resource_type: "plan",
    resource_id: plan.id,
  });

  revalidatePath("/admin/plans");
  return { success: true, plan };
}

export async function updatePlanAction(formData: FormData) {
  const admin = await requireAdmin();
  if ("error" in admin) return { error: admin.error };

  const raw = Object.fromEntries(formData.entries());
  const parse = updatePlanSchema.safeParse({
    id: raw.id,
    name: raw.name,
    type: raw.type,
    tier: raw.tier,
    short_description: raw.short_description,
    description: raw.description,
    premium_individual: raw.premium_individual ? Number(raw.premium_individual) : undefined,
    premium_family: raw.premium_family ? Number(raw.premium_family) : undefined,
    deductible: raw.deductible ? Number(raw.deductible) : undefined,
    out_of_pocket_max: raw.out_of_pocket_max ? Number(raw.out_of_pocket_max) : undefined,
    max_coverage: raw.max_coverage ? Number(raw.max_coverage) : undefined,
    coverage_network: raw.coverage_network,
    highlights: typeof raw.highlights === "string" ? raw.highlights.split("|") : undefined,
    tags: typeof raw.tags === "string" ? raw.tags.split(",").map((t) => t.trim()) : undefined,
    recommendation_score: raw.recommendation_score ? Number(raw.recommendation_score) : undefined,
    is_active: raw.is_active != null ? toBoolean(raw.is_active) : undefined,
    is_featured: raw.is_featured != null ? toBoolean(raw.is_featured) : undefined,
  });
  if (!parse.success) return { error: "Oops — please check the plan details." };

  const { data: plan, error } = await admin.supabase
    .from("plans")
    .update({
      ...parse.data,
      slug: parse.data.name ? generateSlug(parse.data.name) : undefined,
    })
    .eq("id", parse.data.id)
    .select("*")
    .single();

  if (error) return { error: "Oops — unable to update plan." };

  await createAuditLog({
    actor_id: admin.user.id,
    actor_role: "admin",
    actor_email: admin.user.email ?? undefined,
    action: "plan.updated",
    resource_type: "plan",
    resource_id: plan.id,
  });

  revalidatePath("/admin/plans");
  return { success: true, plan };
}

export async function togglePlanActiveAction(id: string) {
  const admin = await requireAdmin();
  if ("error" in admin) return { error: admin.error };

  const { data: current } = await admin.supabase.from("plans").select("is_active").eq("id", id).single();
  const next = !(current?.is_active ?? true);

  const { data: plan, error } = await admin.supabase
    .from("plans")
    .update({ is_active: next })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { error: "Oops — unable to update plan status." };

  await createAuditLog({
    actor_id: admin.user.id,
    actor_role: "admin",
    actor_email: admin.user.email ?? undefined,
    action: "plan.toggled",
    resource_type: "plan",
    resource_id: plan.id,
  });

  revalidatePath("/admin/plans");
  return { success: true, plan };
}

export async function deletePlanAction(id: string) {
  const admin = await requireAdmin();
  if ("error" in admin) return { error: admin.error };

  const { data: enrollments } = await admin.supabase.from("enrollments").select("id").eq("plan_id", id);
  if (enrollments && enrollments.length > 0) return { error: "Oops — plan has active enrollments." };

  const { error } = await admin.supabase.from("plans").delete().eq("id", id);
  if (error) return { error: "Oops — unable to delete plan." };

  await createAuditLog({
    actor_id: admin.user.id,
    actor_role: "admin",
    actor_email: admin.user.email ?? undefined,
    action: "plan.deleted",
    resource_type: "plan",
    resource_id: id,
  });

  revalidatePath("/admin/plans");
  return { success: true };
}


