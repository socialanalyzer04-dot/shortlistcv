import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { CREDIT_PLANS, FREE_CREDITS } from "@/lib/paymentConfig";

export const metadata: Metadata = {
  title: "Pricing — ShortlistCV (shortlst.cv)",
  description:
    "ShortlistCV pricing: 3 free credits, then 10 credits $4, 25 credits $9, 100 credits $29. 1 credit = 1 resume. Card, USDT or UPI.",
  alternates: { canonical: "https://www.shortlst.cv/pricing" },
  openGraph: {
    title: "Pricing — ShortlistCV (shortlst.cv)",
    description:
      "3 free credits on signup. 10 credits $4, 25 credits $9, 100 credits $29. 1 credit = 1 resume screened.",
    url: "https://www.shortlst.cv/pricing",
    images: [{ url: "/logo.svg", width: 512, height: 512, alt: "ShortlistCV logo" }],
  },
};

const BADGES: Record<string, string> = {
  pack_25: "Most popular",
  pack_100: "Best value",
};

export default function PricingPage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/login"
            className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Start Screening
          </Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 py-12 sm:py-16 space-y-8">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Simple pricing, per resume screened
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Every new account starts with{" "}
            <strong>{FREE_CREDITS} free credits</strong> — no card needed.{" "}
            <strong>1 credit screens 1 resume</strong>: batch up to 10 PDFs
            against a job description and get a 0–100 fit score, strengths,
            gaps, a Shortlist / Interview / Reject recommendation, and PDF +
            CSV export.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {CREDIT_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white border rounded-xl p-6 space-y-3 ${
                plan.id === "pack_25"
                  ? "border-accent shadow-sm"
                  : "border-slate-200"
              }`}
            >
              {BADGES[plan.id] ? (
                <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                  {BADGES[plan.id]}
                </span>
              ) : null}
              <h2 className="text-lg font-bold">{plan.credits} credits</h2>
              <p className="text-3xl font-extrabold">
                ${plan.usdPrice}
                <span className="text-sm font-semibold text-slate-500">
                  {" "}
                  / ₹{plan.inrPrice.toLocaleString("en-IN")}
                </span>
              </p>
              <p className="text-sm text-slate-600">
                ${(plan.usdPrice / plan.credits).toFixed(2)} per resume
                screened
              </p>
              <ul className="text-sm text-slate-600 space-y-1.5 leading-relaxed">
                <li>• Batch screening, up to 10 PDFs at a time</li>
                <li>• 0–100 score with strengths and gaps</li>
                <li>• Shortlist PDF and CSV export</li>
                <li>• Paid credits do not expire</li>
              </ul>
              <Link
                href="/login"
                className="inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
              >
                Start free — {FREE_CREDITS} credits
              </Link>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <h2 className="text-base font-bold">Payment methods</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Pay by <strong>card</strong> (processed securely by Paddle),{" "}
            <strong>USDT</strong> (TRC20 or BEP20), or <strong>UPI</strong>{" "}
            (India). Credits are added to your account after payment
            confirmation; manual USDT/UPI payments may take some time to
            verify. See our{" "}
            <Link href="/refund" className="text-accent font-semibold">
              refund policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="text-accent font-semibold">
              terms of service
            </Link>
            .
          </p>
          <p className="text-sm text-slate-600">
            Questions? Email{" "}
            <a
              href="mailto:support@shortlst.cv"
              className="text-accent font-semibold"
            >
              support@shortlst.cv
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
