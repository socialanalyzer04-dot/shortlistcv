"use client";

import React, { useEffect, useState } from "react";
import { BRAND_EST_YEAR, SUPPORT_CHANNELS } from "@/lib/support";

export const OPEN_SUPPORT_EVENT = "shortlistcv:open-support";

export function FloatingSupportDrawer() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_SUPPORT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_SUPPORT_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px]"
        />
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ShortlistCV Customer Support"
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-accent" />
                <h2 className="text-sm font-bold text-slate-900">
                  ShortlistCV Support
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Choose a channel for credits, billing, or resume help.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close support drawer"
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-accent hover:text-accent transition-colors"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto pr-0.5">
            {SUPPORT_CHANNELS.map((channel) => {
              const isMail = channel.id === "gmail";
              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={isMail ? undefined : "_blank"}
                  rel={isMail ? undefined : "noopener noreferrer"}
                  onClick={() => setIsOpen(false)}
                  className="group flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5 hover:border-accent hover:bg-blue-50/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-accent truncate">
                      {channel.label}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {channel.handle}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-accent">
                    ↗
                  </span>
                </a>
              );
            })}
          </div>

          <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
            <span>shortlistcv · Est. {BRAND_EST_YEAR}</span>
            <span>Tap ESC or outside to close</span>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close support menu" : "Open support menu"}
        className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-xs sm:text-sm font-semibold text-white border border-accent hover:bg-blue-600 transition-colors"
      >
        <span className="inline-block w-2 h-2 rounded-full bg-white" />
        <span>{isOpen ? "Close Help" : "Support"}</span>
      </button>
    </>
  );
}
