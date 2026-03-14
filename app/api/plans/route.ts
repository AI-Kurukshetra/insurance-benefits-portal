import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../_helpers";
import { createPlanSchema } from "../../../lib/validations";

const querySchema = z.object({
  type: z.string().optional(),
  search: z.string().optional(),
  featured: z.string().optional(),
  active: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parse = querySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    const { type, search, featured, active } = parse.success ? parse.data : {};

    const supabase = getSupabase();
    let query = supabase.from("plans").select("*").order("sort_order", { ascending: true });
    if (type) query = query.eq("type", type);
    if (active !== undefined) query = query.eq("is_active", active === "true");
    if (featured !== undefined) query = query.eq("is_featured", featured === "true");
    if (search) query = query.ilike("name", `%${search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API plans]", error);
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

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    if (profile?.role !== "admin") return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });

    const body = await request.json();
    const validated = await createPlanSchema.parseAsync(body);
    const { data, error } = await supabase.from("plans").insert(validated).select("*").single();
    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API plans POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
