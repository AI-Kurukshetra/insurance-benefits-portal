import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, getPagination, rateLimitWrite } from "../_helpers";
import { uploadDocumentSchema } from "../../../lib/validations";

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { page, limit, from, to } = getPagination(request.url, 10);

    const { data: enrollments } = await supabase.from("enrollments").select("plan_id").eq("member_id", auth.user.id);
    const planIds = (enrollments ?? []).map((e) => e.plan_id);

    const { data: planDocs } = await supabase
      .from("documents")
      .select("*")
      .in("plan_id", planIds.length ? planIds : ["00000000-0000-0000-0000-000000000000"])
      .eq("is_public", true);

    const { data: uploads, error, count } = await supabase
      .from("documents")
      .select("*", { count: "exact" })
      .eq("owner_id", auth.user.id)
      .order("uploaded_at", { ascending: false })
      .range(from, to);
    if (error) throw error;

    return NextResponse.json({ data: { plan_docs: planDocs ?? [], uploads: uploads ?? [] }, count: count ?? 0, page, limit });
  } catch (error) {
    console.error("[API documents]", error);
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

    const form = await request.formData();
    const parsed = uploadDocumentSchema.safeParse({
      name: form.get("name"),
      category: form.get("category"),
    });
    if (!parsed.success) return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });

    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "File required" }, { status: 400 });

    const path = `${auth.user.id}/${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage.from("claim-docs").upload(path, file, { upsert: true });
    if (error) throw error;

    const { data: publicUrl } = supabase.storage.from("claim-docs").getPublicUrl(data.path);

    const { data: doc, error: docError } = await supabase
      .from("documents")
      .insert({
        owner_id: auth.user.id,
        name: parsed.data.name,
        category: parsed.data.category,
        file_url: publicUrl.publicUrl,
        storage_path: data.path,
        file_type: file.type,
        file_size: file.size,
        is_public: false,
      })
      .select("*")
      .single();
    if (docError) throw docError;

    return NextResponse.json({ data: doc }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API documents POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
