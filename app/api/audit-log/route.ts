import { NextResponse } from "next/server";
import { getSupabase, getPagination } from "../_helpers";

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    if (profile?.role !== "admin") return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });

    const { page, limit, from, to } = getPagination(request.url, 20);
    const url = new URL(request.url);
    const action = url.searchParams.get("action");
    const resource = url.searchParams.get("resource");

    let query = supabase.from("audit_log").select("*", { count: "exact" }).order("created_at", { ascending: false });
    if (action) query = query.eq("action", action);
    if (resource) query = query.eq("resource_type", resource);

    const { data, error, count } = await query.range(from, to);
    if (error) throw error;

    return NextResponse.json({ data, count: count ?? 0, page, limit, hasMore: (count ?? 0) > page * limit });
  } catch (error) {
    console.error("[API audit-log]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
