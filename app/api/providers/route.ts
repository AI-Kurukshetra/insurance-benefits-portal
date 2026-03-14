import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { env } from "../../../lib/env";
import { getPagination } from "../_helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { page, limit, from, to } = getPagination(request.url, 12);
    const url = new URL(request.url);
    const type = url.searchParams.get("type");
    const search = url.searchParams.get("search")?.trim();
    const accepting = url.searchParams.get("accepting_new");
    const state = url.searchParams.get("state")?.trim().toUpperCase();

    let query = supabase.from("providers_directory").select("*", { count: "exact" }).eq("is_active", true).order("rating", { ascending: false });
    if (type) query = query.eq("type", type);
    if (accepting) query = query.eq("accepting_new", accepting === "true");
    if (state) query = query.eq("state", state);
    if (search) {
      const escaped = search.replace(/,/g, " ").trim();
      query = query.or(`name.ilike.%${escaped}%,specialty.ilike.%${escaped}%,city.ilike.%${escaped}%`);
    }

    const { data, error, count } = await query.range(from, to);
    if (error) throw error;

    return NextResponse.json({ data, count: count ?? 0, page, limit, hasMore: (count ?? 0) > page * limit });
  } catch (error) {
    console.error("[API providers]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
