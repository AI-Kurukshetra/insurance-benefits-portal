import { NextResponse } from "next/server";
import { getSupabase, getPagination } from "../_helpers";

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { page, limit, from, to } = getPagination(request.url, 10);
    const url = new URL(request.url);
    const unread = url.searchParams.get("unread");

    let query = supabase
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false });
    if (unread === "true") query = query.eq("is_read", false);

    const { data, error, count } = await query.range(from, to);
    if (error) throw error;

    return NextResponse.json({ data, count: count ?? 0, page, limit, hasMore: (count ?? 0) > page * limit });
  } catch (error) {
    console.error("[API notifications]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
