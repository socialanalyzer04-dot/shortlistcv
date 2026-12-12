import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FREE_CREDITS } from "@/lib/paymentConfig";

// Anti-abuse for free credits (added 12 Dec 2026 at owner's request):
// one device / one internet connection should not collect the free
// credits again and again with different email addresses.

const MAX_FREE_CLAIMS_PER_IP_30D = 3;

/**
 * Normalise an email so Gmail tricks map to one identity:
 * a.b@gmail.com, ab+1@gmail.com and ab@googlemail.com are all ab@gmail.com.
 */
export function normalizeEmail(email: string): string {
  const cleaned = email.trim().toLowerCase();
  const at = cleaned.lastIndexOf("@");
  if (at <= 0) return cleaned;
  let local = cleaned.slice(0, at);
  let domain = cleaned.slice(at + 1);
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.split("+")[0].replace(/\./g, "");
    domain = "gmail.com";
  }
  return `${local}@${domain}`;
}

function hashValue(value: string): string {
  return createHash("sha256")
    .update(`shortlistcv:${value}`)
    .digest("hex");
}

export function getClientIpHash(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim();
  if (!ip) return null;
  return hashValue(`ip:${ip}`);
}

export function sanitizeFingerprint(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase();
  // Client sends a SHA-256 hex digest; anything else is ignored.
  return /^[a-f0-9]{64}$/.test(cleaned) ? cleaned : null;
}

/**
 * Make sure a wallet exists for this (already normalised) email.
 * New wallets get FREE_CREDITS unless the same device already claimed
 * free credits with another email, or this IP already claimed them
 * MAX_FREE_CLAIMS_PER_IP_30D times in the last 30 days — then the new
 * wallet starts at 0 (buying credits still works normally).
 * Fails open if the claims table is unavailable, so the site never breaks.
 */
export async function ensureWallet(
  supabase: SupabaseClient,
  normalizedEmail: string,
  fingerprintHash: string | null,
  ipHash: string | null
): Promise<number> {
  const { data: existing } = await supabase
    .from("credit_wallets")
    .select("credits")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existing && typeof existing.credits === "number") {
    return existing.credits;
  }

  let freeCredits = FREE_CREDITS;
  try {
    if (fingerprintHash) {
      const { data: deviceClaims } = await supabase
        .from("free_credit_claims")
        .select("email")
        .eq("fingerprint_hash", fingerprintHash)
        .neq("email", normalizedEmail)
        .limit(1);
      if (deviceClaims && deviceClaims.length > 0) {
        freeCredits = 0;
      }
    }

    if (freeCredits > 0 && ipHash) {
      const since = new Date(
        Date.now() - 30 * 24 * 60 * 60 * 1000
      ).toISOString();
      const { data: ipClaims } = await supabase
        .from("free_credit_claims")
        .select("email")
        .eq("ip_hash", ipHash)
        .neq("email", normalizedEmail)
        .gte("created_at", since)
        .limit(MAX_FREE_CLAIMS_PER_IP_30D);
      if (ipClaims && ipClaims.length >= MAX_FREE_CLAIMS_PER_IP_30D) {
        freeCredits = 0;
      }
    }
  } catch {
    // Claims table missing/unavailable: fail open with normal free credits.
    freeCredits = FREE_CREDITS;
  }

  const { data: inserted } = await supabase
    .from("credit_wallets")
    .upsert(
      { email: normalizedEmail, credits: freeCredits },
      { onConflict: "email", ignoreDuplicates: true }
    )
    .select("credits")
    .maybeSingle();

  if (freeCredits > 0) {
    // Record the claim so this device/IP cannot claim again with a new email.
    await supabase
      .from("free_credit_claims")
      .upsert(
        {
          email: normalizedEmail,
          fingerprint_hash: fingerprintHash,
          ip_hash: ipHash,
        },
        { onConflict: "email", ignoreDuplicates: true }
      )
      .then(
        () => undefined,
        () => undefined
      );
  }

  if (inserted && typeof inserted.credits === "number") {
    return inserted.credits;
  }

  const { data: wallet } = await supabase
    .from("credit_wallets")
    .select("credits")
    .eq("email", normalizedEmail)
    .maybeSingle();
  return typeof wallet?.credits === "number" ? wallet.credits : freeCredits;
}
