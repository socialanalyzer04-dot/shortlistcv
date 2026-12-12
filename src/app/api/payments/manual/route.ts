import { NextRequest, NextResponse } from "next/server";
import { CREDIT_PACK_DEFAULT, CREDIT_PLANS } from "@/lib/paymentConfig";
import { getSupabaseAdmin } from "@/lib/supabase";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeEmail } from "@/lib/antiAbuse";

export const runtime = "nodejs";

const VALID_METHODS = new Set(["usdt_trc20", "usdt_bep20", "upi_merchant"]);

export async function GET() {
  const supabaseAuth = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();

  if (!user?.email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("manual_payment_requests")
    .select("*")
    .eq("user_email", normalizeEmail(user.email))
    .order("created_at", { ascending: false })
    .limit(10);

  return NextResponse.json({ requests: data || [] });
}

export async function POST(req: NextRequest) {
  try {
    const supabaseAuth = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const method = typeof body?.method === "string" ? body.method : "";
    const txReference =
      typeof body?.txReference === "string" ? body.txReference.trim() : "";

    if (!VALID_METHODS.has(method)) {
      return NextResponse.json(
        { error: "Invalid payment method selected." },
        { status: 400 }
      );
    }

    if (txReference.length < 8 || txReference.length > 120) {
      return NextResponse.json(
        { error: "Please enter a valid Transaction Hash (TXID) or 12-digit UPI UTR." },
        { status: 400 }
      );
    }

    const plan =
      CREDIT_PLANS.find((p) => p.id === body?.planId) || CREDIT_PACK_DEFAULT;

    const amountLabel =
      method === "upi_merchant"
        ? `₹${plan.inrPrice} INR`
        : `${plan.usdPrice} USDT`;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("manual_payment_requests")
      .insert({
        user_email: normalizeEmail(user.email),
        method,
        amount_label: amountLabel,
        credits_requested: plan.credits,
        tx_reference: txReference,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "This TXID / UTR has already been submitted." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Failed to record payment reference." },
        { status: 500 }
      );
    }

    return NextResponse.json({ request: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
