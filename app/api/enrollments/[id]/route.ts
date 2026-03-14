import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../../_helpers";

const patchSchema = z.object({ status: z.enum(["cancelled", "suspended"]).default("cancelled"), reason: z.string().optional() });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const body = await request.json();
    const validated = await patchSchema.parseAsync(body);

    const { data, error } = await supabase
      .from("enrollments")
      .update({ status: validated.status, termination_date: new Date().toISOString().slice(0, 10), notes: validated.reason ?? null })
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
    console.error("[API enrollments PATCH]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
