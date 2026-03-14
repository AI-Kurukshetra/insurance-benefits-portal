import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../_helpers";

const perkSchema = z.object({ perk_type: z.string().min(2) });

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data, error } = await supabase.from("wellness_perks").select("*").eq("member_id", auth.user.id);
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API wellness]", error);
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
    const validated = await perkSchema.parseAsync(body);

    const { data, error } = await supabase
      .from("wellness_perks")
      .insert({
        member_id: auth.user.id,
        perk_type: validated.perk_type,
        title: "Wellness perk",
        status: "claimed",
        points_required: 0,
        claimed_at: new Date().toISOString(),
      })
      .select("*")
      .single();
    if (error) throw error;

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API wellness POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
