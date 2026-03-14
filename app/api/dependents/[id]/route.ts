import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../../_helpers";

const updateSchema = z.object({
  full_name: z.string().min(2).optional(),
  relationship: z.enum(["spouse","child","domestic_partner","parent","other"]).optional(),
  date_of_birth: z.string().optional(),
  gender: z.enum(["male","female","non_binary","prefer_not_to_say"]).optional(),
});

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const body = await request.json();
    const validated = await updateSchema.parseAsync(body);

    const { data, error } = await supabase
      .from("dependents")
      .update(validated)
      .eq("id", params.id)
      .eq("member_id", auth.user.id)
      .select("*")
      .single();
    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API dependents PUT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { error } = await supabase.from("dependents").delete().eq("id", params.id).eq("member_id", auth.user.id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API dependents DELETE]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
