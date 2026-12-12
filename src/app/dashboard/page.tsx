"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BuyCreditsModal } from "@/components/BuyCreditsModal";
import { BrandLogo } from "@/components/BrandLogo";
import { ExportCsvButton } from "@/components/ExportCsvButton";
import { OPEN_SUPPORT_EVENT } from "@/components/FloatingSupportDrawer";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getDeviceFingerprint } from "@/lib/deviceFingerprint";
import type { BatchFailure, DispositionType, ScreeningRecord } from "@/types";

const ExportSummaryPdfButton = dynamic(
  () =>
    import("@/components/ExportSummaryPdfButton").then(
      (mod) => mod.ExportSummaryPdfButton
    ),
  {
    ssr: false,
    loading: () => (
      <span className="inline-flex items-center rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-400">
        Loading PDF...
      </span>
    ),
  }
);

const ExportCombinedShortlistButton = dynamic(
  () =>
    import("@/components/ExportCombinedShortlistButton").then(
      (mod) => mod.ExportCombinedShortlistButton
    ),
  {
    ssr: false,
    loading: () => (
      <span className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-400">
        Loading PDF...
      </span>
    ),
  }
);

const DISPOSITION_LABEL: Record<DispositionType, string> = {
  shortlist: "Shortlist",
  interview: "Interview",
  reject: "Pass / Reject",
};

type DispositionFilter = "all" | DispositionType;

const FILTER_OPTIONS: { value: DispositionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "shortlist", label: "Shortlist" },
  { value: "interview", label: "Interview" },
  { value: "reject", label: "Reject" },
];

type HistorySortOption =
  | "date_desc"
  | "date_asc"
  | "score_desc"
  | "score_asc";

const HISTORY_SORT_OPTIONS: { value: HistorySortOption; label: string }[] = [
  { value: "date_desc", label: "Newest First" },
  { value: "score_desc", label: "Highest Score" },
  { value: "score_asc", label: "Lowest Score" },
  { value: "date_asc", label: "Oldest First" },
];

const MAX_FILES = 10;

function DispositionFilterTabs({
  activeFilter,
  onChange,
  items,
}: {
  activeFilter: DispositionFilter;
  onChange: (next: DispositionFilter) => void;
  items: ScreeningRecord[];
}) {
  const counts: Record<DispositionFilter, number> = {
    all: items.length,
    shortlist: items.filter((i) => i.analysis.recommendedNextStep === "shortlist")
      .length,
    interview: items.filter((i) => i.analysis.recommendedNextStep === "interview")
      .length,
    reject: items.filter((i) => i.analysis.recommendedNextStep === "reject")
      .length,
  };

  return (
    <div
      role="tablist"
      aria-label="Filter by disposition"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {FILTER_OPTIONS.map((tab) => {
        const isActive = activeFilter === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              isActive
                ? "bg-accent text-white border-accent"
                : "bg-white text-slate-700 border-slate-200 hover:border-accent hover:text-accent"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {counts[tab.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [credits, setCredits] = useState<number>(3);
  const [isBuying, setIsBuying] = useState(false);
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);

  const [jobDescription, setJobDescription] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [batchRanked, setBatchRanked] = useState<ScreeningRecord[]>([]);
  const [batchFailures, setBatchFailures] = useState<BatchFailure[]>([]);
  const [selectedCandidate, setSelectedCandidate] =
    useState<ScreeningRecord | null>(null);
  const [history, setHistory] = useState<ScreeningRecord[]>([]);

  const [batchFilter, setBatchFilter] = useState<DispositionFilter>("all");
  const [historyFilter, setHistoryFilter] = useState<DispositionFilter>("all");
  const [historySearch, setHistorySearch] = useState("");
  const [historySort, setHistorySort] = useState<HistorySortOption>("date_desc");

  const [draftDisposition, setDraftDisposition] =
    useState<DispositionType>("shortlist");
  const [draftNotes, setDraftNotes] = useState("");
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data }) => {
      if (active) setUserEmail(data.user?.email ?? null);
    });

    getDeviceFingerprint()
      .then((fp) => fetch(fp ? `/api/credits?fp=${fp}` : "/api/credits"))
      .then((res) => res.json())
      .then((data) => {
        if (active && typeof data?.credits === "number") {
          setCredits(data.credits);
        }
      })
      .catch(() => {});

    async function loadHistory() {
      try {
        const res = await fetch("/api/analyze");
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.screenings)) {
          setHistory(data.screenings);
          if (data.screenings.length > 0) {
            setSelectedCandidate(data.screenings[0]);
          }
        }
      } catch {
        // Ignore initial history errors
      } finally {
        if (active) setIsLoadingHistory(false);
      }
    }

    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCandidate) return;
    setDraftDisposition(selectedCandidate.analysis.recommendedNextStep);
    setDraftNotes(selectedCandidate.recruiterNotes || "");
    setReviewFeedback(null);
  }, [selectedCandidate?.id]);

  const filteredBatch = useMemo(() => {
    if (batchFilter === "all") return batchRanked;
    return batchRanked.filter(
      (item) => item.analysis.recommendedNextStep === batchFilter
    );
  }, [batchRanked, batchFilter]);

  const filteredHistory = useMemo(() => {
    const query = historySearch.trim().toLowerCase();

    const matches = history.filter((item) => {
      if (
        historyFilter !== "all" &&
        item.analysis.recommendedNextStep !== historyFilter
      ) {
        return false;
      }

      if (!query) return true;

      const name = (item.analysis.candidateName || "").toLowerCase();
      const email = (item.analysis.email || "").toLowerCase();
      const fileName = item.meta.fileName.toLowerCase();
      const notes = (item.recruiterNotes || "").toLowerCase();

      return (
        name.includes(query) ||
        email.includes(query) ||
        fileName.includes(query) ||
        notes.includes(query)
      );
    });

    return [...matches].sort((a, b) => {
      switch (historySort) {
        case "score_desc":
          return b.analysis.matchScore - a.analysis.matchScore;
        case "score_asc":
          return a.analysis.matchScore - b.analysis.matchScore;
        case "date_asc":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "date_desc":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [history, historyFilter, historySearch, historySort]);

  const addFiles = (incoming: FileList | File[]) => {
    setError(null);
    const list = Array.from(incoming);
    if (list.length === 0) return;

    const validNext: File[] = [...selectedFiles];
    const rejectedMessages: string[] = [];

    for (const file of list) {
      if (validNext.length >= MAX_FILES) {
        rejectedMessages.push(`Max ${MAX_FILES} PDFs per batch.`);
        break;
      }

      const isPdf =
        file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        rejectedMessages.push(`${file.name}: only PDF files are allowed.`);
        continue;
      }

      if (file.size === 0 || file.size > 10 * 1024 * 1024) {
        rejectedMessages.push(`${file.name}: must be non-empty and under 10 MB.`);
        continue;
      }

      const duplicate = validNext.some(
        (f) => f.name === file.name && f.size === file.size
      );
      if (!duplicate) {
        validNext.push(file);
      }
    }

    setSelectedFiles(validNext);
    if (rejectedMessages.length > 0) {
      setError(rejectedMessages[0]);
    }
  };

  const removeFileAt = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBatchFailures([]);

    if (credits <= 0) {
      setError(
        "You have 0 screening credits left. Click '+25 Credits' in the top bar to top up."
      );
      return;
    }

    if (selectedFiles.length === 0) {
      setError("Please upload at least one candidate PDF resume.");
      return;
    }

    if (jobDescription.trim().length < 10) {
      setError("Please enter at least 10 characters of job requirements.");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("jobDescription", jobDescription.trim());
      const deviceFingerprint = await getDeviceFingerprint();
      if (deviceFingerprint) {
        formData.append("deviceFingerprint", deviceFingerprint);
      }
      for (const file of selectedFiles) {
        formData.append("files", file);
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (typeof data?.remainingCredits === "number") {
        setCredits(data.remainingCredits);
      }

      if (!response.ok) {
        setError(data?.error || "Failed to analyze resumes.");
        return;
      }

      const ranked: ScreeningRecord[] = Array.isArray(data.results)
        ? data.results
        : [];
      const failures: BatchFailure[] = Array.isArray(data.failures)
        ? data.failures
        : [];

      setBatchRanked(ranked);
      setBatchFailures(failures);
      setBatchFilter("all");

      if (ranked.length > 0) {
        setSelectedCandidate(ranked[0]);
        setHistory((prev) => {
          const newIds = new Set(ranked.map((r) => r.id));
          return [...ranked, ...prev.filter((item) => !newIds.has(item.id))];
        });
      }

      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch {
      setError("Network error while analyzing resumes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartPaddleCheckout = async (priceId?: string) => {
    setIsBuying(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(priceId ? { priceId } : {}),
      });
      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        setError(data?.error || "Could not start Paddle checkout.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Network error while opening Paddle checkout.");
    } finally {
      setIsBuying(false);
    }
  };

  const handleOpenSupport = () => {
    window.dispatchEvent(new Event(OPEN_SUPPORT_EVENT));
    const footerEl = document.getElementById("support");
    if (footerEl) {
      footerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const applyUpdatedScreening = (updated: ScreeningRecord) => {
    setSelectedCandidate(updated);
    setBatchRanked((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setHistory((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleSaveReview = async (overrideDisposition?: DispositionType) => {
    if (!selectedCandidate) return;

    const targetDisposition = overrideDisposition ?? draftDisposition;
    setIsSavingReview(true);
    setReviewFeedback(null);
    setError(null);

    try {
      const res = await fetch(`/api/analyze/${selectedCandidate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendedNextStep: targetDisposition,
          recruiterNotes: draftNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.screening) {
        setError(data?.error || "Failed to save recruiter decision.");
        return;
      }

      applyUpdatedScreening(data.screening as ScreeningRecord);
      setDraftDisposition(targetDisposition);
      setReviewFeedback("Saved");
    } catch {
      setError("Network error while saving recruiter review.");
    } finally {
      setIsSavingReview(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 min-h-14 py-2 flex flex-wrap items-center justify-between gap-2">
          <BrandLogo />

          <div className="flex items-center gap-2 sm:gap-3">
            {userEmail && (
              <span className="hidden md:inline text-xs text-slate-500 truncate max-w-[180px]">
                {userEmail}
              </span>
            )}
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-accent">
              {credits} {credits === 1 ? "credit" : "credits"}
            </span>
            <button
              type="button"
              onClick={() => setIsBuyModalOpen(true)}
              className="text-xs font-semibold bg-accent text-white px-3 py-1.5 rounded-lg hover:bg-blue-600 transition-colors"
            >
              +25 Credits
            </button>
            <button
              type="button"
              onClick={handleOpenSupport}
              className="text-xs font-semibold border border-slate-200 bg-white text-slate-700 px-2.5 py-1.5 rounded-lg hover:border-accent hover:text-accent transition-colors"
            >
              Support
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <BuyCreditsModal
        isOpen={isBuyModalOpen}
        onClose={() => setIsBuyModalOpen(false)}
        onStartPaddleCheckout={handleStartPaddleCheckout}
        isPaddleLoading={isBuying}
      />

      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Batch Resume Screener &amp; Ranker
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Upload up to {MAX_FILES} PDF resumes against one job description and rank candidates automatically.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="jobDescription"
              className="block text-sm font-semibold text-slate-800"
            >
              Job Requirements
            </label>
            <textarea
              id="jobDescription"
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer with 4+ years of React, TypeScript, Next.js, and REST/GraphQL API experience..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-slate-800">
                Candidate Resumes (PDFs)
              </label>
              <span className="text-xs text-slate-500">
                {selectedFiles.length}/{MAX_FILES} selected
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? "border-accent bg-blue-50/50"
                  : selectedFiles.length > 0
                  ? "border-accent bg-slate-50"
                  : "border-slate-300 bg-slate-50/60 hover:border-accent"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                }}
                className="hidden"
              />

              <p className="text-sm font-medium text-slate-800">
                Tap to select multiple PDFs or drag &amp; drop here
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Up to {MAX_FILES} text-based PDFs · 10 MB max per file · 1 credit per analyzed resume
              </p>
            </div>

            {selectedFiles.length > 0 && (
              <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/50 mt-3">
                {selectedFiles.map((file, index) => (
                  <li
                    key={`${file.name}-${file.size}-${index}`}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFileAt(index)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 shrink-0"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900">
              <span className="font-semibold">Error: </span>
              {error}
            </div>
          )}

          {batchFailures.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Skipped / Failed Files ({batchFailures.length})
              </p>
              <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
                {batchFailures.map((fail, idx) => (
                  <li key={idx}>
                    <span className="font-medium text-slate-800">
                      {fail.fileName}:
                    </span>{" "}
                    {fail.error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="submit"
              disabled={isLoading || credits <= 0}
              className="w-full sm:w-auto flex-1 bg-accent text-white font-semibold text-sm py-3 px-5 rounded-lg hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {credits <= 0
                ? "Out of Credits — Top Up Above"
                : isLoading
                ? `Analyzing ${selectedFiles.length || ""} Resume${
                    selectedFiles.length === 1 ? "" : "s"
                  }...`
                : `Analyze & Rank (${
                    selectedFiles.length > 0
                      ? `${selectedFiles.length} credit${
                          selectedFiles.length === 1 ? "" : "s"
                        }`
                      : "1 credit/PDF"
                  })`}
            </button>

            {selectedFiles.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFiles([]);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                disabled={isLoading}
                className="w-full sm:w-auto border border-slate-300 bg-white text-slate-700 font-medium text-sm py-3 px-5 rounded-lg hover:bg-slate-50 disabled:opacity-60 transition-colors"
              >
                Clear Queue
              </button>
            )}
          </div>
        </form>

        {batchRanked.length > 0 && (
          <section
            aria-label="Ranked Candidates"
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-blue-50 text-accent mb-1">
                  Batch Ranking
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  Ranked Shortlist ({filteredBatch.length} of {batchRanked.length})
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <ExportCsvButton
                  records={filteredBatch}
                  filePrefix={`shortlistcv-batch-${batchFilter}`}
                />
                <ExportCombinedShortlistButton
                  candidates={batchRanked}
                  jobDescription={jobDescription}
                  scopeLabel="Current Batch"
                />
                <span className="text-xs text-slate-500">Highest score first</span>
              </div>
            </div>

            <DispositionFilterTabs
              activeFilter={batchFilter}
              onChange={setBatchFilter}
              items={batchRanked}
            />

            {filteredBatch.length === 0 ? (
              <div className="border border-slate-200 rounded-lg p-6 text-center space-y-2 bg-slate-50/50">
                <p className="text-sm text-slate-600">
                  No batch candidates in the{" "}
                  <span className="font-semibold capitalize">{batchFilter}</span> bucket.
                </p>
                <button
                  type="button"
                  onClick={() => setBatchFilter("all")}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Show all batch candidates
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                {filteredBatch.map((item) => {
                  const originalRank =
                    batchRanked.findIndex((entry) => entry.id === item.id) + 1;
                  const isSelected = selectedCandidate?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedCandidate(item)}
                      className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                        isSelected
                          ? "bg-blue-50/70"
                          : "bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-xs font-extrabold ${
                            originalRank === 1
                              ? "bg-accent text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          #{originalRank}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.analysis.candidateName || item.meta.fileName}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {DISPOSITION_LABEL[item.analysis.recommendedNextStep]} ·{" "}
                            {item.meta.fileName}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-sm sm:text-base font-extrabold text-accent">
                        {item.analysis.matchScore}/100
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {selectedCandidate && (
          <section
            aria-label="Candidate Detail"
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="space-y-1">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-blue-50 text-accent">
                  {DISPOSITION_LABEL[selectedCandidate.analysis.recommendedNextStep]}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 pt-1">
                  {selectedCandidate.analysis.candidateName || "Candidate"}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedCandidate.analysis.email
                    ? `${selectedCandidate.analysis.email} · `
                    : ""}
                  {selectedCandidate.meta.fileName} (
                  {selectedCandidate.meta.totalPages}{" "}
                  {selectedCandidate.meta.totalPages === 1 ? "page" : "pages"})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <ExportSummaryPdfButton
                  data={selectedCandidate}
                  jobDescription={
                    selectedCandidate.jobDescription || jobDescription
                  }
                />

                <div className="flex sm:flex-col items-baseline sm:items-end justify-between border border-slate-200 rounded-lg px-4 py-3 bg-slate-50">
                  <span className="text-xs font-medium text-slate-500">
                    Match Score
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-accent">
                    {selectedCandidate.analysis.matchScore}
                    <span className="text-sm font-semibold text-slate-400">
                      /100
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${selectedCandidate.analysis.matchScore}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Assessment Summary
              </h3>
              <p className="text-sm leading-relaxed text-slate-800">
                {selectedCandidate.analysis.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="border border-slate-200 rounded-lg p-4 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Key Strengths
                </h3>
                {selectedCandidate.analysis.strengths.length > 0 ? (
                  <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4">
                    {selectedCandidate.analysis.strengths.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">
                    No specific strengths highlighted.
                  </p>
                )}
              </div>

              <div className="border border-slate-200 rounded-lg p-4 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Gaps &amp; Risks
                </h3>
                {selectedCandidate.analysis.gaps.length > 0 ? (
                  <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4">
                    {selectedCandidate.analysis.gaps.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">
                    No major gaps identified.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Recruiter Decision &amp; Notes
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Override the AI recommendation or record interview notes.
                  </p>
                </div>

                {reviewFeedback && (
                  <span className="text-xs font-semibold text-accent">
                    {reviewFeedback}
                  </span>
                )}
              </div>

              <div
                role="group"
                aria-label="Override candidate disposition"
                className="grid grid-cols-3 gap-2"
              >
                {(["shortlist", "interview", "reject"] as const).map(
                  (option) => {
                    const isSelected = draftDisposition === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={isSavingReview}
                        onClick={() => {
                          setDraftDisposition(option);
                          handleSaveReview(option);
                        }}
                        className={`py-2.5 px-3 rounded-lg border text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 ${
                          isSelected
                            ? "bg-accent text-white border-accent"
                            : "bg-white text-slate-700 border-slate-300 hover:border-accent hover:text-accent"
                        }`}
                      >
                        {DISPOSITION_LABEL[option]}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="recruiterNotes"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Recruiter Notes
                </label>
                <textarea
                  id="recruiterNotes"
                  rows={3}
                  value={draftNotes}
                  onChange={(e) => {
                    setDraftNotes(e.target.value);
                    if (reviewFeedback) setReviewFeedback(null);
                  }}
                  placeholder="Add phone screen takeaways, notice period, salary expectations, or hiring manager feedback..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent"
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {draftNotes.length}/4000
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSaveReview()}
                    disabled={
                      isSavingReview ||
                      (draftNotes === (selectedCandidate.recruiterNotes || "") &&
                        draftDisposition ===
                          selectedCandidate.analysis.recommendedNextStep)
                    }
                    className="bg-accent text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSavingReview ? "Saving..." : "Save Notes"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        <section
          aria-label="Recent Screenings"
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Saved Screenings ({filteredHistory.length} of {history.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <ExportCsvButton
                records={filteredHistory}
                filePrefix={`shortlistcv-history-${historyFilter}`}
              />
              <ExportCombinedShortlistButton
                candidates={history}
                scopeLabel="Saved Screenings"
              />
            </div>
          </div>

          {!isLoadingHistory && history.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <input
                    type="search"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search by candidate name, email, or PDF file..."
                    aria-label="Search saved screenings"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 pr-14 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent"
                  />
                  {historySearch && (
                    <button
                      type="button"
                      onClick={() => setHistorySearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-accent hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="sm:w-44">
                  <label htmlFor="historySort" className="sr-only">
                    Sort saved screenings
                  </label>
                  <select
                    id="historySort"
                    value={historySort}
                    onChange={(e) =>
                      setHistorySort(e.target.value as HistorySortOption)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-accent"
                  >
                    {HISTORY_SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <DispositionFilterTabs
                activeFilter={historyFilter}
                onChange={setHistoryFilter}
                items={history}
              />
            </div>
          )}

          {isLoadingHistory ? (
            <p className="text-sm text-slate-500">Loading saved candidates...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-slate-500">
              No saved screenings yet. Upload one or more PDFs above to get started.
            </p>
          ) : filteredHistory.length === 0 ? (
            <div className="border border-slate-200 rounded-lg p-6 text-center space-y-2 bg-slate-50/50">
              <p className="text-sm text-slate-600">
                No saved screenings match your current filters
                {historySearch.trim() ? ` for "${historySearch.trim()}"` : ""}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setHistoryFilter("all");
                  setHistorySearch("");
                  setHistorySort("date_desc");
                }}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Reset search &amp; filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {filteredHistory.map((item) => {
                const isSelected = selectedCandidate?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedCandidate(item);
                      setJobDescription(item.jobDescription);
                    }}
                    className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                      isSelected ? "bg-blue-50/60" : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {item.analysis.candidateName || item.meta.fileName}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {DISPOSITION_LABEL[item.analysis.recommendedNextStep]} ·{" "}
                        {item.analysis.email ? `${item.analysis.email} · ` : ""}
                        {item.meta.fileName} ·{" "}
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-extrabold text-accent">
                      {item.analysis.matchScore}/100
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
