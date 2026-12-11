import { Environment, Paddle } from "@paddle/paddle-node-sdk";
import { CREDIT_PACK_DEFAULT } from "./paymentConfig";

export function getPaddleClient() {
  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing PADDLE_API_KEY environment variable.");
  }

  const environment =
    process.env.PADDLE_ENV === "production"
      ? Environment.production
      : Environment.sandbox;

  return new Paddle(apiKey, { environment });
}

export const CREDIT_PACKS: Record<string, { credits: number; label: string }> = {
  [process.env.NEXT_PUBLIC_PADDLE_PRICE_ID_CREDITS || "default"]: {
    credits: CREDIT_PACK_DEFAULT.credits,
    label: CREDIT_PACK_DEFAULT.label,
  },
};
