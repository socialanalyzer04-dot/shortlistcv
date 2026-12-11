"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback`;

      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: normalized,
        options: {
          emailRedirectTo: redirectTo,
        },
      });

      if (otpError) {
        setError(otpError.message);
        return;
      }

      setSent(true);
    } catch {
      setError("Unable to send magic link. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 text-slate-900 flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-bold text-base tracking-tight"
          >
            <Image src="/logo.svg" alt="ShortlistCV logo" width={32} height={32} className="rounded-lg" />
            <span>shortlistcv</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            Sign in to your workspace
          </h1>
          <p className="text-sm text-slate-600">
            We&apos;ll email you a one-click magic link—no password required.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          {sent ? (
            <div className="space-y-3 text-center">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-blue-50 text-accent">
                Check Your Inbox
              </span>
              <p className="text-sm text-slate-800">
                We sent a sign-in link to{" "}
                <span className="font-semibold">{email.trim()}</span>.
              </p>
              <p className="text-xs text-slate-500">
                Open the link on this device to access your dashboard and screening credits.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setEmail("");
                }}
                className="mt-2 text-xs font-semibold text-accent hover:underline"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendMagicLink} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Work Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="w-full bg-accent text-white font-semibold text-sm py-3 px-4 rounded-lg hover:bg-blue-600 disabled:opacity-60 transition-colors"
              >
                {isSending ? "Sending Magic Link..." : "Send Magic Link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
