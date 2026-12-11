"use client";

import React, { useState } from "react";
import {
  CREDIT_PLANS,
  CREDIT_PACK_DEFAULT,
  PAYMENT_DESTINATIONS,
  getPlanPriceId,
} from "@/lib/paymentConfig";

interface BuyCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartPaddleCheckout: (priceId: string) => Promise<void>;
  isPaddleLoading: boolean;
}

type TabMethod = "paddle" | "usdt_trc20" | "usdt_bep20" | "upi_merchant";

export function BuyCreditsModal({
  isOpen,
  onClose,
  onStartPaddleCheckout,
  isPaddleLoading,
}: BuyCreditsModalProps) {
  const [tab, setTab] = useState<TabMethod>("paddle");
  const [selectedPlan, setSelectedPlan] = useState(CREDIT_PACK_DEFAULT);
  const [txRef, setTxRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyText = async (value: string) => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitReference = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (tab === "paddle") return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: tab,
          txReference: txRef.trim(),
          planId: selectedPlan.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Could not submit payment reference.");
        return;
      }
      setTxRef("");
      setStatusMsg(
        "Submitted! Credits will be added once your TXID / UTR is verified."
      );
    } catch {
      setErrorMsg("Network error while submitting payment proof.");
    } finally {
      setSubmitting(false);
    }
  };

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    PAYMENT_DESTINATIONS.upi_merchant.upiId
  )}&pn=${encodeURIComponent(
    PAYMENT_DESTINATIONS.upi_merchant.payeeName
  )}&am=${selectedPlan.inrPrice}&cu=INR`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buy Screening Credits"
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-accent">
              +{selectedPlan.credits} Screening Credits
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              Choose a Plan
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-accent hover:text-accent"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {CREDIT_PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => {
                setSelectedPlan(plan);
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              className={`py-2.5 px-2 rounded-lg border text-center transition-colors ${
                selectedPlan.id === plan.id
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-slate-700 border-slate-200 hover:border-accent"
              }`}
            >
              <span className="block text-sm font-bold">
                {plan.credits} credits
              </span>
              <span className="block text-xs font-semibold opacity-90">
                ${plan.usdPrice} · ₹{plan.inrPrice}
              </span>
              {plan.id === "pack_100" && (
                <span className="block text-[10px] font-semibold opacity-90">
                  Best value
                </span>
              )}
              {plan.id === "pack_25" && (
                <span className="block text-[10px] font-semibold opacity-90">
                  Most popular
                </span>
              )}
            </button>
          ))}
        </div>

        <h3 className="text-sm font-bold text-slate-900">
          Choose Payment Method
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: "paddle", label: `Card ($${selectedPlan.usdPrice})` },
            { id: "usdt_trc20", label: "USDT TRC20" },
            { id: "usdt_bep20", label: "USDT BEP20" },
            { id: "upi_merchant", label: `UPI (₹${selectedPlan.inrPrice})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as TabMethod);
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              className={`py-2 px-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                tab === item.id
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-slate-700 border-slate-200 hover:border-accent"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "paddle" ? (
          <div className="space-y-4 border border-slate-200 rounded-lg p-4 bg-slate-50/60">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-900">
                Global Card / Apple Pay / Google Pay
              </span>
              <span className="text-lg font-extrabold text-accent">
                ${selectedPlan.usdPrice}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Instant automatic credit top-up via Paddle global checkout.
              {selectedPlan.id === "pack_100"
                ? " Best value — $0.29 per resume."
                : selectedPlan.id === "pack_10"
                  ? " $0.40 per resume."
                  : " $0.36 per resume."}
            </p>
            <button
              type="button"
              onClick={() => onStartPaddleCheckout(getPlanPriceId(selectedPlan))}
              disabled={isPaddleLoading}
              className="w-full bg-accent text-white text-sm font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-600 disabled:opacity-60"
            >
              {isPaddleLoading
                ? "Opening Checkout..."
                : `Pay $${selectedPlan.usdPrice} & Get ${selectedPlan.credits} Credits`}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitReference} className="space-y-4">
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/60 space-y-2.5">
              <p className="text-xs font-semibold text-slate-800">
                {PAYMENT_DESTINATIONS[tab].label}
              </p>
              <p className="text-xs text-slate-500">
                {tab === "upi_merchant"
                  ? `Pay ₹${selectedPlan.inrPrice} via any UPI app (GPay, PhonePe, Paytm, Airtel)`
                  : `Send exact ${selectedPlan.usdPrice} USDT on ${
                      tab === "usdt_trc20" ? "TRC20" : "BEP20"
                    } network only`}
              </p>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2">
                <code className="text-xs text-slate-900 break-all">
                  {tab === "upi_merchant"
                    ? PAYMENT_DESTINATIONS.upi_merchant.upiId ||
                      "Set NEXT_PUBLIC_MERCHANT_UPI_ID"
                    : PAYMENT_DESTINATIONS[tab].address ||
                      "Set USDT wallet address in .env"}
                </code>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      tab === "upi_merchant"
                        ? PAYMENT_DESTINATIONS.upi_merchant.upiId
                        : PAYMENT_DESTINATIONS[tab].address
                    )
                  }
                  className="shrink-0 rounded bg-blue-50 px-2.5 py-1 text-xs font-semibold text-accent hover:bg-blue-100"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              {tab === "upi_merchant" &&
                PAYMENT_DESTINATIONS.upi_merchant.upiId && (
                  <a
                    href={upiDeepLink}
                    className="inline-block text-xs font-semibold text-accent hover:underline"
                  >
                    Open UPI App directly (₹{selectedPlan.inrPrice}) ↗
                  </a>
                )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="txRef"
                className="block text-xs font-semibold text-slate-800"
              >
                {tab === "upi_merchant"
                  ? "Enter 12-Digit UPI UTR / Reference Number"
                  : "Enter Blockchain Transaction Hash (TXID)"}
              </label>
              <input
                id="txRef"
                type="text"
                required
                value={txRef}
                onChange={(e) => setTxRef(e.target.value)}
                placeholder={
                  tab === "upi_merchant"
                    ? "e.g., 434512987654"
                    : "e.g., 9f84c2e1... (Binance / Wallet TXID)"
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent"
              />
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-slate-900 bg-slate-100 border border-slate-300 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            {statusMsg && (
              <p className="text-xs font-semibold text-accent bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                {statusMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent text-white text-sm font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-600 disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Payment Reference"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
