import { NextResponse } from "next/server";
import { getSupabase } from "../../_helpers";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();

    let query = supabase
      .from("claims")
      .select("*, plan:plans(*)")
      .eq("id", params.id)
      .limit(1);
    if (profile?.role !== "admin") {
      query = query.eq("member_id", auth.user.id);
    }

    const { data: claim, error } = await query.single();
    if (error || !claim) return NextResponse.json({ error: "Claim not found" }, { status: 404 });

    const { data: receipts } = await supabase
      .from("claim_receipts")
      .select("*")
      .eq("claim_id", params.id)
      .order("uploaded_at", { ascending: false });

    return NextResponse.json({ data: { ...claim, receipts: receipts ?? [] } });
  } catch (error) {
    console.error("[API claim detail]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
