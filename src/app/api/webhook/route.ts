import { NextRequest, NextResponse } from "next/server";
import { EventName } from "@paddle/paddle-node-sdk";
import { getPaddleClient } from "@/lib/paddle";
import { getSupabaseAdmin } from "@/lib/supabase";
import { normalizeEmail } from "@/lib/antiAbuse";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("paddle-signature");
  const secretKey = process.env.PADDLE_WEBHOOK_SECRET;

  if (!signature || !secretKey) {
    return NextResponse.json(
      { error: "Missing Paddle webhook signature or secret." },
      { status: 400 }
    );
  }

  let rawBody = "";
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  try {
    const paddle = getPaddleClient();
    const eventData = await paddle.webhooks.unmarshal(
      rawBody,
      secretKey,
      signature
    );

    if (eventData.eventType === EventName.TransactionCompleted) {
      const tx = eventData.data;
      const customData = (tx.customData || {}) as Record<string, string>;

      const email = customData.email ? normalizeEmail(customData.email) : undefined;
      const creditsToAdd = Number.parseInt(customData.credits || "25", 10);

      if (!email || !Number.isFinite(creditsToAdd) || creditsToAdd <= 0) {
        return NextResponse.json(
          { error: "Missing email or credits metadata on transaction." },
          { status: 400 }
        );
      }

      const supabase = getSupabaseAdmin();
      const { data: newBalance, error: rpcError } = await supabase.rpc(
        "add_screening_credits",
        {
          p_email: email,
          p_credits: creditsToAdd,
          p_transaction_id: tx.id,
          p_event_id: eventData.eventId,
        }
      );

      if (rpcError) {
        return NextResponse.json(
          { error: "Database error while crediting wallet." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        received: true,
        transactionId: tx.id,
        credits: newBalance,
      });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook signature or payload." },
      { status: 400 }
    );
  }
}
