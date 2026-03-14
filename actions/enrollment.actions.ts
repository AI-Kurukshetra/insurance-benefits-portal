"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../lib/supabase/server";
import { enrollSchema, cancelEnrollmentSchema } from "../lib/validations";
import type { CoverageType } from "../lib/types";
import { createAuditLog } from "../lib/audit";

export async function enrollAction(planId: string, coverageType: CoverageType) {
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in to enroll." };

  const parse = enrollSchema.safeParse({ plan_id: planId, coverage_type: coverageType });
  if (!parse.success) return { error: "Oops — please select a plan." };

  const { data: plan } = await supabase.from("plans").select("*" ).eq("id", planId).eq("is_active", true).single();
  if (!plan) return { error: "Oops — this plan is no longer available." };

  const premium = coverageType === "family" || coverageType === "employee_children" || coverageType === "employee_spouse"
    ? Number(plan.premium_family)
    : Number(plan.premium_individual);

  const { data: enrollment, error } = await supabase
    .from("enrollments")
    .insert({
      member_id: auth.user.id,
      plan_id: planId,
      coverage_type: coverageType,
      premium_amount: premium,
      status: "active",
    })
    .select("*")
    .single();

  if (error) return { error: "Oops — you may already be enrolled in this plan." };

  await supabase.from("billing_records").insert({
    member_id: auth.user.id,
    enrollment_id: enrollment.id,
    billing_period_start: new Date().toISOString().slice(0, 10),
    billing_period_end: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().slice(0, 10),
    amount_due: premium,
    amount_paid: 0,
    status: "pending",
    payment_method: "payroll_deduction",
    due_date: new Date().toISOString().slice(0, 10),
    invoice_number: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-${Math.floor(Math.random() * 99999).toString().padStart(5, "0")}`,
  });

  await supabase.from("notifications").insert({
    user_id: auth.user.id,
    type: "enrollment_confirmed",
    title: "Enrollment confirmed",
    message: `You're covered with ${plan.name}.`,
    link: "/my-plans",
  });

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "member",
    actor_email: auth.user.email ?? undefined,
    action: "enrollment.created",
    resource_type: "enrollment",
    resource_id: enrollment.id,
  });

  revalidatePath("/my-plans");
  return { success: true, enrollment };
}

export async function cancelEnrollmentAction(enrollmentId: string, reason?: string) {
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops — please log in." };

  const parse = cancelEnrollmentSchema.safeParse({ enrollment_id: enrollmentId, reason });
  if (!parse.success) return { error: "Oops — unable to cancel enrollment." };

  const { data: enrollment } = await supabase
    .from("enrollments")
    .update({ status: "cancelled", termination_date: new Date().toISOString().slice(0, 10), notes: reason ?? null })
    .eq("id", enrollmentId)
    .eq("member_id", auth.user.id)
    .select("*")
    .single();

  if (!enrollment) return { error: "Oops — enrollment not found." };

  await supabase.from("notifications").insert({
    user_id: auth.user.id,
    type: "enrollment_cancelled",
    title: "Enrollment cancelled",
    message: "Your enrollment has been cancelled.",
    link: "/my-plans",
  });

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "member",
    actor_email: auth.user.email ?? undefined,
    action: "enrollment.cancelled",
    resource_type: "enrollment",
    resource_id: enrollmentId,
  });

  revalidatePath("/my-plans");
  return { success: true };
}
