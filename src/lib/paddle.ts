import { Environment, Paddle } from "@paddle/paddle-node-sdk";
import { CREDIT_PLANS, getPlanPriceId } from "./paymentConfig";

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

export const CREDIT_PACKS: Record<string, { credits: number; label: string }> =
  Object.fromEntries(
    CREDIT_PLANS.filter((plan) => getPlanPriceId(plan)).map((plan) => [
      getPlanPriceId(plan),
      { credits: plan.credits, label: plan.label },
    ])
  );
