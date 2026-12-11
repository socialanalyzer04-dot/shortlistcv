import { NextRequest, NextResponse } from "next/server";
import { CREDIT_PACKS, getPaddleClient } from "@/lib/paddle";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

    const pack = CREDIT_PACKS[priceId] || {
      credits: 25,
      label: "25 CV Screening Credits",
    };
    const paddle = getPaddleClient();

    const transaction = await paddle.transactions.create({
      items: [{ priceId, quantity: 1 }],
      customData: {
        email: user.email.toLowerCase(),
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
