import { NextResponse } from "next/server";
import { getSupabase } from "../../_helpers";

function seedScore(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const base = Math.abs(hash % 1000);
  return 200 + (base % 800);
}

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const score = seedScore(auth.user.id);
    return NextResponse.json({ data: { score, trend: "up", last_updated: new Date().toISOString() } });
  } catch (error) {
    console.error("[API wellness score]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
