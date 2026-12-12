import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Privacy Policy — ShortlistCV (shortlst.cv)",
  description:
    "Privacy policy for ShortlistCV (shortlst.cv): what data we collect, how resumes are processed, and how to request deletion.",
  alternates: { canonical: "https://www.shortlst.cv/privacy" },
};

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-500">
            ShortlistCV (shortlst.cv) · Last updated 12 December 2026
          </p>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              1. Data we collect
            </h2>
            <p>
              We collect your email address (used for magic-link sign-in), the
              resumes and job descriptions you upload, the screening results
              and notes generated from them, and payment references for credit
              purchases. To prevent free-credit abuse we also store a hashed
              device identifier and a hashed IP address when free credits are
              claimed — never the raw values. Card payments are processed by
              Paddle; we do not receive or store your card details.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              2. How resumes are processed
            </h2>
            <p>
              Resume text is sent to the OpenAI API to generate scores,
              strengths, gaps, and recommendations. Your account data,
              screening results, and credit balance are stored in Supabase.
              We use this data only to provide the screening service to you.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              3. We do not sell your data
            </h2>
            <p>
              We do not sell your data or candidate data to anyone. Data is
              shared only with the service providers needed to run
              ShortlistCV (hosting, database, AI processing, and payment
              processing).
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">4. Cookies</h2>
            <p>
              We use only essential cookies needed for sign-in and session
              security. We do not use advertising cookies.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              5. Deletion and contact
            </h2>
            <p>
              You can request deletion of your account and data at any time
              by emailing{" "}
              <a
                href="mailto:support@shortlst.cv"
                className="text-accent font-semibold"
              >
                support@shortlst.cv
              </a>
              . See also our{" "}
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
