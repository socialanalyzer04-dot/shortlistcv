import React from "react";
import Link from "next/link";
import { BRAND_EST_YEAR } from "@/lib/support";
import { BrandLogo } from "@/components/BrandLogo";
import { InstallAppButton } from "@/components/InstallAppButton";

const FEATURES = [
  {
    title: "Batch PDF Screening & Ranking",
    desc: "Upload multiple PDF resumes against a single job description and rank every candidate from 0 to 100 with strengths and gaps.",
  },
  {
    title: "Disposition Filters & Recruiter Notes",
    desc: "Filter candidates by All, Shortlist, Interview, or Reject, override AI recommendations, and save private interview notes.",
  },
  {
    title: "Combined Shortlist PDF & CSV Export",
    desc: "Download clean individual or combined shortlist PDFs and spreadsheet-safe CSV reports in one click.",
  },
  {
    title: "Global & India-Ready Billing",
    desc: "Buy screening credits globally via card/wallets or pay via USDT and Indian UPI—with starter credits on signup.",
  },
];

const FAQS = [
  {
    q: "How does ShortlistCV rank candidate resumes?",
    a: "ShortlistCV extracts text from candidate PDFs, compares skills and experience against your job requirements, assigns a 0–100 fit score, and highlights strengths, gaps, and a recommended next step.",
  },
  {
    q: "Can hiring teams in India and globally both use shortlst.cv?",
    a: "Yes. Recruiters and founders worldwide and in India can sign in with a magic link, screen resumes in batches, and top up credits seamlessly.",
  },
  {
    q: "Can I export shortlisted candidates for my hiring manager?",
    a: "Yes. You can export a combined Shortlist PDF report or download a CSV containing candidate scores, contact details, dispositions, and notes.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <BrandLogo />

          <div className="flex items-center gap-3">
            <a
              href="#features"
              className="hidden sm:inline text-xs font-medium text-slate-600 hover:text-accent"
            >
              Features
            </a>
            <a
              href="#faq"
              className="hidden sm:inline text-xs font-medium text-slate-600 hover:text-accent"
            >
              FAQ
            </a>
            <Link
              href="/pricing"
              className="hidden sm:inline text-xs font-medium text-slate-600 hover:text-accent"
            >
              Pricing
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
            >
              Start Screening
            </Link>
            <InstallAppButton />
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 py-12 sm:py-16 space-y-6">
        <div className="inline-flex items-center gap-2 rounded-md bg-blue-50 px-3 py-1 text-xs font-semibold text-accent">
          <span>AI Resume Screening SaaS · Est. {BRAND_EST_YEAR}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 max-w-3xl leading-tight">
          Screen and rank candidate resumes faster with{" "}
          <span className="text-accent">ShortlistCV</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          Upload candidate PDFs against any job role on{" "}
          <strong className="font-semibold text-slate-900">shortlst.cv</strong>{" "}
          to score fit, spot skill gaps, filter shortlists, and export clean
          PDF or CSV reports for global and Indian hiring workflows.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/login"
            className="rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Open Workspace Free
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-accent hover:text-accent transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      </section>

      <section
        id="features"
        className="max-w-5xl mx-auto px-4 py-10 border-t border-slate-200 space-y-6"
      >
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Built for Fast, Structured Resume Shortlisting
          </h2>
          <p className="text-sm text-slate-600">
            Everything you need to go from raw PDF resumes to a ranked interview shortlist.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map((item) => (
            <div
              key={item.title}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
            >
              <h3 className="text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="faq"
        className="max-w-5xl mx-auto px-4 py-10 border-t border-slate-200 space-y-5"
      >
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5"
            >
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {faq.q}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
