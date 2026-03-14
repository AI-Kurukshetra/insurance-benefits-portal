import { NextResponse } from "next/server";
import { z } from "zod";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabase, rateLimitWrite } from "../_helpers";
import { updateProfileSchema } from "../../../lib/validations";
import { LOCAL_AUTH_COOKIE, buildLocalProfile, deserializeCookieValue, type LocalAuthSession } from "../../../lib/local-session";

function isDemoModeEnabled() {
  return process.env.ENABLE_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";
}

function loadLocalSession() {
  return deserializeCookieValue<LocalAuthSession>(cookies().get(LOCAL_AUTH_COOKIE)?.value);
}

async function loadDemoProfile() {
  if (!isDemoModeEnabled()) return null;

  const demoId = cookies().get("demo_session")?.value;
  if (!demoId) return null;

  try {
    const { supabaseAdmin } = await import("../../../lib/supabase/admin");
    const { data, error } = await supabaseAdmin.from("profiles").select("*").eq("id", demoId).maybeSingle();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("[API profile] Failed to load demo profile", error);
    return null;
  }
}

async function ensureProfileFromAuthUser(user: User) {
  try {
    const { supabaseAdmin } = await import("../../../lib/supabase/admin");
    await supabaseAdmin.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? "",
        full_name: typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "",
        role: typeof user.user_metadata?.role === "string" ? user.user_metadata.role : "member",
      },
      { onConflict: "id" }
    );
  } catch (error) {
    console.error("[API profile] Failed to repair missing profile", error);
  }
}

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();

    if (authError || !auth.user) {
      const localSession = loadLocalSession();
      if (localSession) return NextResponse.json({ data: buildLocalProfile(localSession) });

      const demoProfile = await loadDemoProfile();
      if (demoProfile) return NextResponse.json({ data: demoProfile });
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    let { data, error } = await supabase.from("profiles").select("*").eq("id", auth.user.id).maybeSingle();

    if (!data) {
      await ensureProfileFromAuthUser(auth.user);
      const repaired = await supabase.from("profiles").select("*").eq("id", auth.user.id).maybeSingle();
      data = repaired.data;
      error = repaired.error;
    }

    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API profile]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const limit = rateLimitWrite();
    if (!limit.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const body = await request.json();
    const validated = await updateProfileSchema.parseAsync(body);

    const { data, error } = await supabase
      .from("profiles")
      .update(validated)
      .eq("id", auth.user.id)
      .select("*")
      .single();
    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 400 });
    }
    console.error("[API profile PUT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}