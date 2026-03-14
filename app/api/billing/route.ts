import { NextResponse } from "next/server";
import { getSupabase, getPagination } from "../_helpers";

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { page, limit, from, to } = getPagination(request.url, 10);
    const { data, error, count } = await supabase
      .from("billing_records")
      .select("*", { count: "exact" })
      .eq("member_id", auth.user.id)
      .order("billing_period_start", { ascending: false })
      .range(from, to);
    if (error) throw error;

    return NextResponse.json({ data, count: count ?? 0, page, limit, hasMore: (count ?? 0) > page * limit });
  } catch (error) {
    console.error("[API billing]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
