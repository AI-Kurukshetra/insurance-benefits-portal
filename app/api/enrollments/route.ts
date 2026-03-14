import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../_helpers";
import { enrollSchema } from "../../../lib/validations";
import { createAuditLog } from "../../../lib/audit";
import {
  LOCAL_AUTH_COOKIE,
  LOCAL_ENROLLMENTS_COOKIE,
  deserializeCookieValue,
  serializeCookieValue,
  sessionCookieOptions,
  type LocalAuthSession,
} from "../../../lib/local-session";
import type { EnrollmentWithPlan, Plan } from "../../../lib/types";

interface LocalEnrollmentRecord {
  id: string;
  member_id: string;
  plan_id: string;
  group_id: null;
  coverage_type: "individual" | "employee_spouse" | "employee_children" | "family";
  status: "active";
  enrolled_at: string;
  effective_date: string;
  termination_date: null;
  expires_at: null;
  premium_amount: number;
  deductible_used: number;
  oop_used: number;
  enrollment_period: "open";
  qualifying_event_type: null;
  is_primary_insurance: true;
  other_insurance_name: null;
  auto_renew: true;
  notes: null;
}

function loadLocalSession() {
  return deserializeCookieValue<LocalAuthSession>(cookies().get(LOCAL_AUTH_COOKIE)?.value);
}

function normalizeLocalEnrollment(record: LocalEnrollmentRecord & { [key: string]: unknown }): LocalEnrollmentRecord {
  return {
    id: String(record.id),
    member_id: String(record.member_id),
    plan_id: String(record.plan_id),
    group_id: null,
    coverage_type: record.coverage_type,
    status: "active",
    enrolled_at: String(record.enrolled_at),
    effective_date: String(record.effective_date),
    termination_date: null,
    expires_at: null,
    premium_amount: Number(record.premium_amount ?? 0),
    deductible_used: Number(record.deductible_used ?? 0),
    oop_used: Number(record.oop_used ?? 0),
    enrollment_period: "open",
    qualifying_event_type: null,
    is_primary_insurance: true,
    other_insurance_name: null,
    auto_renew: true,
    notes: null,
  };
}

function loadLocalEnrollments() {
  const records = deserializeCookieValue<Array<LocalEnrollmentRecord & { [key: string]: unknown }>>(cookies().get(LOCAL_ENROLLMENTS_COOKIE)?.value) ?? [];
  return records.map(normalizeLocalEnrollment);
}

function createLocalEnrollmentId() {
  return `enrollment_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function createFallbackPlan(planId: string): Plan {
  const timestamp = new Date().toISOString();
  return {
    id: planId,
    name: "Selected plan",
    slug: planId,
    type: "supplemental",
    tier: "standard",
    coverage_network: "BeamCare network",
    description: "Plan details are temporarily unavailable.",
    short_description: "Plan details are temporarily unavailable.",
    coverage_details: {},
    highlights: ["Coverage selected", "Stored in your account"],
    premium_individual: 0,
    premium_family: 0,
    duration_months: 12,
    waiting_period_days: 0,
    max_coverage: null,
    deductible: 0,
    out_of_pocket_max: 0,
    network_size: null,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: false,
    sort_order: 0,
    tags: [],
    recommendation_score: 0,
    created_by: null,
    created_at: timestamp,
    updated_at: timestamp,
  };
}

async function hydrateLocalEnrollments(supabase: ReturnType<typeof getSupabase>, enrollments: LocalEnrollmentRecord[]): Promise<EnrollmentWithPlan[]> {
  if (enrollments.length === 0) return [];

  const planIds = Array.from(new Set(enrollments.map((item) => item.plan_id)));
  const { data: plans } = await supabase.from("plans").select("*").in("id", planIds);
  const planById = new Map((plans ?? []).map((plan) => [plan.id, plan as Plan]));

  return enrollments.map((enrollment) => ({
    ...enrollment,
    plan: planById.get(enrollment.plan_id) ?? createFallbackPlan(enrollment.plan_id),
  }));
}

function attachLocalEnrollments(response: NextResponse, enrollments: LocalEnrollmentRecord[]) {
  response.cookies.set({
    name: LOCAL_ENROLLMENTS_COOKIE,
    value: serializeCookieValue(enrollments),
    ...sessionCookieOptions(),
  });
  return response;
}

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();

    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    if (authError || !auth.user) {
      const localSession = loadLocalSession();
      if (!localSession) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

      const allRecords = loadLocalEnrollments();
      let records = allRecords.filter((item) => item.member_id === localSession.id);
      if (status) records = records.filter((item) => item.status === status);
      records.sort((a, b) => (a.enrolled_at < b.enrolled_at ? 1 : -1));

      const data = await hydrateLocalEnrollments(supabase, records);
      const response = NextResponse.json({ data });
      return attachLocalEnrollments(response, allRecords);
    }

    let query = supabase.from("enrollments").select("*, plan:plans(*)").eq("member_id", auth.user.id);
    if (status) query = query.eq("status", status);

    const { data, error } = await query.order("enrolled_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API enrollments]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();

    const body = await request.json();
    const validated = await enrollSchema.parseAsync(body);

    if (authError || !auth.user) {
      const localSession = loadLocalSession();
      if (!localSession) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

      const { data: plan } = await supabase
        .from("plans")
        .select("*")
        .eq("id", validated.plan_id)
        .single();

      if (!plan || !plan.is_active) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
      }

      const current = loadLocalEnrollments();
      const existing = current.find((item) => item.member_id === localSession.id && item.plan_id === validated.plan_id && item.status === "active");
      if (existing) {
        return NextResponse.json({ error: "You are already enrolled in this plan." }, { status: 409 });
      }

      const premium = ["family", "employee_children", "employee_spouse"].includes(validated.coverage_type)
        ? Number(plan.premium_family)
        : Number(plan.premium_individual);

      const now = new Date();
      const enrollment: LocalEnrollmentRecord = {
        id: createLocalEnrollmentId(),
        member_id: localSession.id,
        plan_id: validated.plan_id,
        group_id: null,
        coverage_type: validated.coverage_type,
        status: "active",
        enrolled_at: now.toISOString(),
        effective_date: now.toISOString().slice(0, 10),
        termination_date: null,
        expires_at: null,
        premium_amount: premium,
        deductible_used: 0,
        oop_used: 0,
        enrollment_period: "open",
        qualifying_event_type: null,
        is_primary_insurance: true,
        other_insurance_name: null,
        auto_renew: true,
        notes: null,
      };

      const next = [...current, enrollment];
      const [hydratedEnrollment] = await hydrateLocalEnrollments(supabase, [enrollment]);
      const response = NextResponse.json({ data: hydratedEnrollment }, { status: 201 });
      return attachLocalEnrollments(response, next);
    }

    const { data: plan } = await supabase
      .from("plans")
      .select("id,name,premium_individual,premium_family,is_active")
      .eq("id", validated.plan_id)
      .single();

    if (!plan || !plan.is_active) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const { data: existing } = await supabase
      .from("enrollments")
      .select("id,status")
      .eq("member_id", auth.user.id)
      .eq("plan_id", validated.plan_id)
      .in("status", ["active", "pending"])
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: "You are already enrolled in this plan." }, { status: 409 });
    }

    const premium = ["family", "employee_children", "employee_spouse"].includes(validated.coverage_type)
      ? Number(plan.premium_family)
      : Number(plan.premium_individual);

    const { data, error } = await supabase
      .from("enrollments")
      .insert({
        member_id: auth.user.id,
        plan_id: validated.plan_id,
        coverage_type: validated.coverage_type,
        premium_amount: premium,
        status: "active",
      })
      .select("*, plan:plans(*)")
      .single();

    if (error) throw error;

    await supabase.from("billing_records").insert({
      member_id: auth.user.id,
      enrollment_id: data.id,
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
      resource_id: data.id,
    });

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API enrollments POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}