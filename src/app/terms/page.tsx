import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Terms of Service — ShortlistCV (shortlst.cv)",
  description:
    "Terms of service for ShortlistCV (shortlst.cv), the AI resume screening and candidate ranking service.",
  alternates: { canonical: "https://www.shortlst.cv/terms" },
};

export default function TermsPage() {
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
            Terms of Service
          </h1>
          <p className="text-sm text-slate-500">
            ShortlistCV (shortlst.cv) · Last updated 12 December 2026
          </p>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. The service</h2>
            <p>
              ShortlistCV is an AI resume screening service. You upload
              candidate resumes (PDF) and a job description, and the service
              returns a 0–100 fit score, strengths, gaps, and a Shortlist /
              Interview / Reject recommendation for each candidate. Results
              are decision support only — the final hiring decision is always
              yours.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. Credits</h2>
            <p>
              Screening uses credits: 1 credit screens 1 resume. New accounts
              receive 3 free credits. Free credits are non-transferable and
              have no cash value. Paid credits do not expire. We may suspend
              accounts that misuse the service, including attempts to abuse
              free credits, upload illegal content, or overload the service.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Payments</h2>
            <p>
              Current prices are shown on our{" "}
              <Link href="/pricing" className="text-accent font-semibold">
                pricing page
              </Link>
              . Card payments are processed by Paddle as merchant of record.
              USDT (TRC20/BEP20) and UPI payments are manual: credits are
              added after we verify your payment. Refunds are handled under
              our{" "}
              <Link href="/refund" className="text-accent font-semibold">
                refund policy
              </Link>
              .
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              4. Your responsibilities
            </h2>
            <p>
              You must have the right to upload the candidate resumes you
              submit, and you are responsible for how you use screening
              results in your hiring process, including compliance with
              applicable employment and data-protection laws. Do not upload
              illegal content or content you do not have permission to
              process.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              5. Availability and liability
            </h2>
            <p>
              We aim to keep the service available and accurate, but AI
              scores can be wrong and the service may occasionally be
              unavailable. To the maximum extent permitted by law, our total
              liability is limited to the amount you paid us in the 3 months
              before the claim.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">6. Contact</h2>
            <p>
              ShortlistCV (shortlst.cv). For any question about these terms,
              email{" "}
              <a
                href="mailto:support@shortlst.cv"
                className="text-accent font-semibold"
              >
                support@shortlst.cv
              </a>
              . See also our{" "}
              <Link href="/privacy" className="text-accent font-semibold">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
