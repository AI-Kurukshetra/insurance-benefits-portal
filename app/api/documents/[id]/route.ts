import { NextResponse } from "next/server";
import { getSupabase, rateLimitWrite } from "../../_helpers";

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: doc } = await supabase.from("documents").select("*").eq("id", params.id).single();
    if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
    if (doc.owner_id !== auth.user.id) return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });

    if (doc.storage_path) {
      await supabase.storage.from("claim-docs").remove([doc.storage_path]);
    }

    await supabase.from("documents").delete().eq("id", params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API documents DELETE]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
