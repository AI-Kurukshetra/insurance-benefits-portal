import { NextResponse } from "next/server";
import { getSupabase, rateLimitWrite } from "../../../_helpers";

export async function PATCH(_: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data, error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", params.id)
      .eq("user_id", auth.user.id)
      .select("*")
      .single();
    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API notifications read]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
