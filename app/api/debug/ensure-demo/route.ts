import { NextResponse } from "next/server";

function isDemoModeEnabled() {
  return process.env.ENABLE_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";
}

export async function POST() {
  if (!isDemoModeEnabled()) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  try {
    const { supabaseAdmin } = await import("../../../../lib/supabase/admin");
    const demoId = "00000000-0000-0000-0000-000000000001";
    const profile = {
      id: demoId,
      email: "demo@beamcare.test",
      full_name: "Demo User",
      role: "member",
      avatar_url: null,
    };

    const { error } = await supabaseAdmin.from("profiles").upsert(profile);
    if (error) {
      console.error("Failed to upsert demo profile:", error);
      return NextResponse.json({ error: "Failed to upsert demo profile" }, { status: 500 });
    }

    const response = NextResponse.json({ data: profile });
    response.cookies.set({
      name: "demo_session",
      value: demoId,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
    });
    return response;
  } catch (error) {
    console.error("Error ensuring demo profile", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
