import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../../_helpers";

const patchSchema = z.object({ is_active: z.boolean() });

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.from("plans").select("*").eq("id", params.id).single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API plans/id]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    if (profile?.role !== "admin") return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });

    const body = await request.json();
    const { data, error } = await supabase.from("plans").update(body).eq("id", params.id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API plans PUT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    if (profile?.role !== "admin") return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });

    const body = await request.json();
    const validated = await patchSchema.parseAsync(body);
    const { data, error } = await supabase.from("plans").update(validated).eq("id", params.id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API plans PATCH]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
