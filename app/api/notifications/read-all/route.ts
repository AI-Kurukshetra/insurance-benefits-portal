import { NextResponse } from "next/server";
import { getSupabase, rateLimitWrite } from "../../_helpers";

export async function PATCH() {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", auth.user.id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API notifications read-all]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
