import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, getPagination, rateLimitWrite } from "../_helpers";
import { claimSchema } from "../../../lib/validations";

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { page, limit, from, to } = getPagination(request.url, 10);
    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();

    let query = supabase.from("claims").select("*, plan:plans(*)", { count: "exact" }).order("created_at", { ascending: false });
    if (profile?.role !== "admin") {
      query = query.eq("member_id", auth.user.id);
    }
    if (status) query = query.eq("status", status);

    const { data, error, count } = await query.range(from, to);
    if (error) throw error;

    return NextResponse.json({ data, count: count ?? 0, page, limit, hasMore: (count ?? 0) > page * limit });
  } catch (error) {
    console.error("[API claims]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const body = await request.json();
    const validated = await claimSchema.parseAsync(body);

    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("id")
      .eq("id", validated.enrollment_id)
      .eq("member_id", auth.user.id)
      .single();
    if (!enrollment) return NextResponse.json({ error: "Active enrollment required" }, { status: 403 });

    const { data: plan } = await supabase.from("plans").select("type").eq("id", validated.plan_id).single();

    const { data, error } = await supabase
      .from("claims")
      .insert({
        member_id: auth.user.id,
        enrollment_id: validated.enrollment_id,
        plan_id: validated.plan_id,
        plan_type: plan?.type ?? "dental",
        status: "submitted",
        claim_type: validated.claim_type,
        service_date: validated.service_date,
        service_end_date: validated.service_end_date ?? null,
        provider_name: validated.provider_name ?? null,
        amount_billed: validated.amount_billed,
        line_items: validated.line_items ?? [],
      })
      .select("*")
      .single();

    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API claims POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
