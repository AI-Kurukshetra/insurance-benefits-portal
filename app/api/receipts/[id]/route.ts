import { NextResponse } from "next/server";
import { getSupabase, rateLimitWrite } from "../../_helpers";

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: receipt } = await supabase.from("claim_receipts").select("*").eq("id", params.id).single();
    if (!receipt) return NextResponse.json({ error: "Receipt not found" }, { status: 404 });

    const { data: claim } = await supabase.from("claims").select("member_id").eq("id", receipt.claim_id).single();
    if (claim?.member_id !== auth.user.id) return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });

    if (receipt.storage_path) {
      await supabase.storage.from("claim-docs").remove([receipt.storage_path]);
    }

    await supabase.from("claim_receipts").delete().eq("id", params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API receipts DELETE]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
