import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase, rateLimitWrite } from "../_helpers";
import { MAX_RECEIPTS_PER_CLAIM } from "../../../lib/constants";

const receiptSchema = z.object({
  claim_id: z.string().uuid(),
  description: z.string().optional(),
});

const MAGIC: Record<string, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46],
  jpg: [0xff, 0xd8, 0xff],
  jpeg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
  webp: [0x52, 0x49, 0x46, 0x46],
};

async function detectType(file: File) {
  const buffer = await file.arrayBuffer();
  const bytes = Array.from(new Uint8Array(buffer).slice(0, 4));
  const match = Object.entries(MAGIC).find(([, sig]) => sig.every((b, i) => bytes[i] === b));
  return match?.[0] ?? "unknown";
}

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const url = new URL(request.url);
    const claimId = url.searchParams.get("claim_id");
    if (!claimId) return NextResponse.json({ error: "claim_id required" }, { status: 400 });

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();

    let claimQuery = supabase.from("claims").select("id,member_id").eq("id", claimId);
    if (profile?.role !== "admin") claimQuery = claimQuery.eq("member_id", auth.user.id);
    const { data: claim } = await claimQuery.single();
    if (!claim) return NextResponse.json({ error: "Claim not found" }, { status: 404 });

    const { data, error } = await supabase
      .from("claim_receipts")
      .select("*")
      .eq("claim_id", claimId)
      .order("uploaded_at", { ascending: false });
    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[API receipts GET]", error);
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
    const parsed = receiptSchema.safeParse({
      claim_id: form.get("claim_id"),
      description: form.get("description") ?? undefined,
    });
    if (!parsed.success) return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });

    const { count } = await supabase
      .from("claim_receipts")
      .select("id", { count: "exact", head: true })
      .eq("claim_id", parsed.data.claim_id);
    if ((count ?? 0) >= MAX_RECEIPTS_PER_CLAIM) {
      return NextResponse.json({ error: `Maximum of ${MAX_RECEIPTS_PER_CLAIM} receipts allowed` }, { status: 400 });
    }

    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "File required" }, { status: 400 });

    const detected = await detectType(file);
    if (!Object.keys(MAGIC).includes(detected)) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });

    const { data: claim } = await supabase
      .from("claims")
      .select("id")
      .eq("id", parsed.data.claim_id)
      .eq("member_id", auth.user.id)
      .single();
    if (!claim) return NextResponse.json({ error: "Claim not found" }, { status: 404 });

    const path = `${auth.user.id}/${parsed.data.claim_id}/${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage.from("claim-docs").upload(path, file, { upsert: true });
    if (error) throw error;

    const { data: publicUrl } = supabase.storage.from("claim-docs").getPublicUrl(data.path);

    const { data: receipt, error: receiptError } = await supabase
      .from("claim_receipts")
      .insert({
        claim_id: parsed.data.claim_id,
        uploaded_by: auth.user.id,
        file_name: file.name,
        file_url: publicUrl.publicUrl,
        storage_path: data.path,
        file_type: detected,
        file_size: file.size,
        description: parsed.data.description ?? null,
      })
      .select("*")
      .single();
    if (receiptError) throw receiptError;

    return NextResponse.json({ data: receipt }, { status: 201 });
  } catch (error) {
    console.error("[API receipts POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
