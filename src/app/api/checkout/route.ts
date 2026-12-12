import { NextRequest, NextResponse } from "next/server";
import { CREDIT_PLANS, getPlanPriceId } from "@/lib/paymentConfig";
import { getPaddleClient } from "@/lib/paddle";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeEmail } from "@/lib/antiAbuse";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const priceId =
      typeof body?.priceId === "string" && body.priceId.trim()
        ? body.priceId.trim()
        : process.env.NEXT_PUBLIC_PADDLE_PRICE_ID_CREDITS;

    if (!priceId) {
      return NextResponse.json(
        { error: "Missing Paddle Price ID configuration." },
        { status: 500 }
      );
    }

    const pack = CREDIT_PLANS.find(
      (plan) => getPlanPriceId(plan) === priceId
    );
    if (!pack) {
      return NextResponse.json(
        { error: "Unknown credit plan selected." },
        { status: 400 }
      );
    }
    const paddle = getPaddleClient();

    const transaction = await paddle.transactions.create({
      items: [{ priceId, quantity: 1 }],
      customData: {
        email: normalizeEmail(user.email),
        credits: String(pack.credits),
      },
    });

    return NextResponse.json({
      transactionId: transaction.id,
      checkoutUrl: transaction.checkout?.url || null,
      credits: pack.credits,
    });
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    return NextResponse.json(
      { error: "Failed to initialize Paddle checkout." },
      { status: 500 }
    );
  }
}
