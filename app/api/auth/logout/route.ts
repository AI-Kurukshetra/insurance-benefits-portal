import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../../lib/supabase/server";
import { LOCAL_AUTH_COOKIE, LOCAL_ENROLLMENTS_COOKIE, sessionCookieOptions } from "../../../../lib/local-session";

export async function POST() {
  try {
    const supabase = createSupabaseServerClient();
    await supabase.auth.signOut();

    const response = NextResponse.json({ success: true });
    response.cookies.set({ name: LOCAL_AUTH_COOKIE, value: "", ...sessionCookieOptions(0), maxAge: 0 });
    response.cookies.set({ name: LOCAL_ENROLLMENTS_COOKIE, value: "", ...sessionCookieOptions(0), maxAge: 0 });
    return response;
  } catch (err) {
    console.error("Logout error", err);
    return NextResponse.json({ error: "Logout failed" }, { status: 500 });
  }
}
