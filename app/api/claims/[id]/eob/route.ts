import { NextResponse } from "next/server";
import { getSupabase } from "../../../_helpers";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { data: claim } = await supabase
      .from("claims")
      .select("*, plan:plans(*)")
      .eq("id", params.id)
      .eq("member_id", auth.user.id)
      .single();

    if (!claim) return NextResponse.json({ error: "Claim not found" }, { status: 404 });

    const eob = {
      claim_number: claim.claim_number,
      service_date: claim.service_date,
      plan_name: claim.plan?.name ?? "",
      amount_billed: claim.amount_billed,
      amount_covered: claim.amount_covered ?? 0,
      member_liability: claim.member_liability ?? 0,
      line_items: claim.line_items ?? [],
      status: claim.status,
    };

    return NextResponse.json({ data: eob });
  } catch (error) {
    console.error("[API claims eob]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
