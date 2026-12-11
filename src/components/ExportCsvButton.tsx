"use client";

import React from "react";
import { buildCandidatesCsv, downloadCsvFile } from "@/lib/csv";
import type { ScreeningRecord } from "@/types";

interface ExportCsvButtonProps {
  records: ScreeningRecord[];
  filePrefix?: string;
}

export function ExportCsvButton({
  records,
  filePrefix = "shortlistcv-candidates",
}: ExportCsvButtonProps) {
  if (records.length === 0) {
    return null;
  }

  const handleExport = () => {
    const today = new Date().toISOString().slice(0, 10);
    const csv = buildCandidatesCsv(records);
    downloadCsvFile(csv, `${filePrefix}-${today}.csv`);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className="inline-flex items-center justify-center rounded-lg border border-accent bg-white px-3.5 py-2 text-xs font-semibold text-accent hover:bg-blue-50 transition-colors"
    >
      Export CSV ({records.length})
    </button>
  );
}
