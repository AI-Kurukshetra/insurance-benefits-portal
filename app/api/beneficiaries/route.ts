import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../_helpers";
import { addBeneficiarySchema } from "../../../lib/validations";

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data, error } = await supabase.from("beneficiaries").select("*").eq("member_id", auth.user.id);
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API beneficiaries]", error);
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
    const validated = await addBeneficiarySchema.parseAsync(body);

    const { data: existing } = await supabase.from("beneficiaries").select("percentage").eq("member_id", auth.user.id);
    const total = (existing ?? []).reduce((sum, item) => sum + Number(item.percentage), 0) + Number(validated.percentage);
    if (total > 100) return NextResponse.json({ error: "Beneficiaries must total 100%" }, { status: 400 });

    const { data, error } = await supabase
      .from("beneficiaries")
      .insert({ ...validated, member_id: auth.user.id })
      .select("*")
      .single();
    if (error) throw error;

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API beneficiaries POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
