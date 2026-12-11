import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const supabaseAuth = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!user?.email || !adminEmail || user.email.trim().toLowerCase() !== adminEmail) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const requestId = typeof body?.requestId === "string" ? body.requestId : "";
  if (!requestId) {
    return NextResponse.json({ error: "Missing requestId." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: newBalance, error } = await supabase.rpc(
    "approve_manual_payment",
    { p_request_id: requestId }
  );

  if (error || typeof newBalance !== "number" || newBalance < 0) {
    return NextResponse.json(
      { error: "Payment request not found or already processed." },
      { status: 400 }
    );
  }

  return NextResponse.json({ approved: true, newBalance });
}
