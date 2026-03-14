import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../_helpers";
import { addDependentSchema } from "../../../lib/validations";
import { MAX_DEPENDENTS } from "../../../lib/constants";

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data, error } = await supabase.from("dependents").select("*").eq("member_id", auth.user.id);
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API dependents]", error);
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

    const { count } = await supabase
      .from("dependents")
      .select("id", { count: "exact", head: true })
      .eq("member_id", auth.user.id);
    if ((count ?? 0) >= MAX_DEPENDENTS) {
      return NextResponse.json({ error: `Maximum of ${MAX_DEPENDENTS} dependents allowed` }, { status: 400 });
    }

    const body = await request.json();
    const validated = await addDependentSchema.parseAsync(body);

    const { data, error } = await supabase
      .from("dependents")
      .insert({ ...validated, member_id: auth.user.id })
      .select("*")
      .single();
    if (error) throw error;

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API dependents POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
