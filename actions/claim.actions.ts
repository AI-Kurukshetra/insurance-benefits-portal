"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../lib/supabase/server";
import { claimSchema, receiptUploadSchema, feedbackSchema, claimReviewSchema } from "../lib/validations";
import { generateClaimNumber } from "../lib/utils";
import { createAuditLog } from "../lib/audit";

export async function submitClaimAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parse = claimSchema.safeParse({
    enrollment_id: raw.enrollment_id,
    plan_id: raw.plan_id,
    claim_type: raw.claim_type,
    service_date: raw.service_date,
    service_end_date: raw.service_end_date,
    provider_name: raw.provider_name,
    amount_billed: Number(raw.amount_billed),
  });
  if (!parse.success) return { error: "Oops - please check your claim details." };

  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops - please log in to submit a claim." };

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id, plan_id")
    .eq("id", parse.data.enrollment_id)
    .eq("member_id", auth.user.id)
    .single();
  if (!enrollment) return { error: "Oops - you are not enrolled in this plan." };

  const { data: plan } = await supabase.from("plans").select("type").eq("id", parse.data.plan_id).single();

  const { data: claim, error } = await supabase
    .from("claims")
    .insert({
      claim_number: generateClaimNumber(),
      member_id: auth.user.id,
      enrollment_id: parse.data.enrollment_id,
      plan_id: parse.data.plan_id,
      plan_type: plan?.type ?? "dental",
      status: "submitted",
      claim_type: parse.data.claim_type,
      service_date: parse.data.service_date,
      service_end_date: parse.data.service_end_date ?? null,
      provider_name: parse.data.provider_name ?? null,
      amount_billed: parse.data.amount_billed,
    })
    .select("*")
    .single();

  if (error || !claim) return { error: "Oops - we could not submit your claim." };

  await supabase.from("notifications").insert({
    user_id: auth.user.id,
    type: "claim_submitted",
    title: "Claim submitted",
    message: `Claim ${claim.claim_number} was submitted successfully.`,
    link: `/claims/${claim.id}`,
  });

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "member",
    actor_email: auth.user.email ?? undefined,
    action: "claim.submitted",
    resource_type: "claim",
    resource_id: claim.id,
  });

  revalidatePath("/claims");
  return { success: true, claim };
}

export async function uploadReceiptAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parse = receiptUploadSchema.safeParse({ claim_id: raw.claim_id, description: raw.description });
  if (!parse.success) return { error: "Oops - please upload a valid receipt." };

  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops - please log in." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Oops - please select a file." };

  const { data, error } = await supabase.storage
    .from("claim-docs")
    .upload(`${auth.user.id}/${parse.data.claim_id}/${Date.now()}-${file.name}`, file, { upsert: true });

  if (error) return { error: "Oops - upload failed." };

  const { data: publicUrl } = supabase.storage.from("claim-docs").getPublicUrl(data.path);

  await supabase.from("claim_receipts").insert({
    claim_id: parse.data.claim_id,
    uploaded_by: auth.user.id,
    file_name: file.name,
    file_url: publicUrl.publicUrl,
    storage_path: data.path,
    file_type: file.type.split("/").pop() ?? "pdf",
    file_size: file.size,
    description: parse.data.description ?? null,
  });

  revalidatePath(`/claims/${parse.data.claim_id}`);
  return { success: true };
}

export async function submitClaimFeedbackAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parse = feedbackSchema.safeParse({
    claim_id: raw.claim_id,
    rating: Number(raw.rating),
    comment: raw.comment,
  });
  if (!parse.success) return { error: "Oops - please share a valid rating." };

  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops - please log in." };

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "member",
    actor_email: auth.user.email ?? undefined,
    action: "claim.feedback",
    resource_type: "claim",
    resource_id: parse.data.claim_id,
    new_values: { rating: parse.data.rating, comment: parse.data.comment ?? "" },
  });

  await supabase.from("notifications").insert({
    user_id: auth.user.id,
    type: "feedback_request",
    title: "Thanks for your feedback",
    message: "We appreciate your insights and will continue to improve.",
  });

  revalidatePath(`/claims/${parse.data.claim_id}`);
  return { success: true };
}

export async function reviewClaimAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parse = claimReviewSchema.safeParse({
    status: raw.status,
    admin_notes: raw.admin_notes,
    rejection_reason: raw.rejection_reason,
  });
  if (!parse.success) return { error: "Oops - review update failed." };

  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Oops - please log in." };

  const claimId = String(raw.claim_id);
  const { data: claim } = await supabase
    .from("claims")
    .update({
      status: parse.data.status,
      admin_notes: parse.data.admin_notes ?? null,
      rejection_reason: parse.data.rejection_reason ?? null,
    })
    .eq("id", claimId)
    .select("*")
    .single();

  await createAuditLog({
    actor_id: auth.user.id,
    actor_role: "admin",
    actor_email: auth.user.email ?? undefined,
    action: "claim.reviewed",
    resource_type: "claim",
    resource_id: claimId,
  });

  revalidatePath(`/admin/claims/${claimId}`);
  return { success: true, claim };
}
