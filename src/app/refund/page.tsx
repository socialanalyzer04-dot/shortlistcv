import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Refund Policy — ShortlistCV (shortlst.cv)",
  description:
    "Refund policy for ShortlistCV (shortlst.cv): full refund within 14 days on unused credits.",
  alternates: { canonical: "https://www.shortlst.cv/refund" },
};

export default function RefundPage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/pricing"
            className="text-xs font-medium text-slate-600 hover:text-accent"
          >
            Pricing
          </Link>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Refund Policy
          </h1>
          <p className="text-sm text-slate-500">
            ShortlistCV (shortlst.cv) · Last updated 12 December 2026
          </p>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              14-day refund on unused credits
            </h2>
            <p>
              If you buy a credit pack and have not used the credits, you can
              request a full refund within <strong>14 days</strong> of
              purchase. If you have used part of a pack, we refund the unused
              credits pro-rata within the same 14-day window.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              How refunds are paid
            </h2>
            <p>
              Card payments are refunded to the original payment method
              through Paddle. USDT payments are refunded to the same wallet
              address, and UPI payments to the same UPI ID. Free credits have
              no cash value and cannot be refunded.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              How to request a refund
            </h2>
            <p>
              Email{" "}
              <a
                href="mailto:support@shortlst.cv"
                className="text-accent font-semibold"
              >
                support@shortlst.cv
              </a>{" "}
              from your account email with your payment reference, and we
              will process eligible refunds promptly. See our{" "}
              <Link href="/pricing" className="text-accent font-semibold">
                pricing page
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="text-accent font-semibold">
                terms of service
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
