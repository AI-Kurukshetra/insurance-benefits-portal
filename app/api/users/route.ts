import { NextResponse } from "next/server";
import { getSupabase, getPagination } from "../_helpers";

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    if (profile?.role !== "admin" && profile?.role !== "employer") {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const { page, limit, from, to } = getPagination(request.url, 10);
    const url = new URL(request.url);
    const search = url.searchParams.get("search");

    let query = supabase.from("profiles").select("*", { count: "exact" }).order("created_at", { ascending: false });
    if (profile?.role === "employer") {
      query = query.eq("role", "member");
    }
    if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);

    const { data, error, count } = await query.range(from, to);
    if (error) throw error;

    return NextResponse.json({ data, count: count ?? 0, page, limit, hasMore: (count ?? 0) > page * limit });
  } catch (error) {
    console.error("[API users]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
