import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ensureWallet,
  getClientIpHash,
  normalizeEmail,
  sanitizeFingerprint,
} from "@/lib/antiAbuse";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const supabaseAuth = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();

  if (!user?.email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const credits = await ensureWallet(
    supabase,
    normalizeEmail(user.email),
    sanitizeFingerprint(req.nextUrl.searchParams.get("fp")),
    getClientIpHash(req.headers)
  );

  return NextResponse.json({
    email: user.email,
    credits,
  });
}
