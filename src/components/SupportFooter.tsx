import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BRAND_EST_YEAR, SUPPORT_CHANNELS } from "@/lib/support";

export function SupportFooter() {
  return (
    <footer id="support" className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Customer Support &amp; Community
            </h2>
            <p className="text-xs text-slate-500">
              Need help with credits, billing, or resume parsing? Reach out anytime.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {SUPPORT_CHANNELS.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target={channel.id === "gmail" ? undefined : "_blank"}
                rel={channel.id === "gmail" ? undefined : "noopener noreferrer"}
                className="group rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 hover:border-accent hover:bg-blue-50/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 group-hover:text-accent">
                    {channel.label}
                  </span>
                  <span className="text-[11px] font-semibold text-accent">
                    ↗
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {channel.handle}
                </p>
              </a>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Image src="/logo.svg" alt="ShortlistCV logo" width={20} height={20} className="rounded" />
            <Link href="/" className="font-bold text-slate-800">
              shortlistcv
            </Link>
            <span>· Est. {BRAND_EST_YEAR}</span>
          </div>

          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/pricing" className="font-semibold text-slate-700 hover:text-accent">
              Pricing
            </Link>
            <Link href="/terms" className="hover:text-accent">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-accent">
              Privacy
            </Link>
            <Link href="/refund" className="hover:text-accent">
              Refund Policy
            </Link>
          </nav>

          <p>© {BRAND_EST_YEAR}–2024 ShortlistCV Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
