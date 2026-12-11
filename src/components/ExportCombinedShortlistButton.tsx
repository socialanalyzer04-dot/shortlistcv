"use client";

import React from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import type { ScreeningRecord } from "@/types";
import { CombinedShortlistPdf } from "./CombinedShortlistPdf";

interface ExportCombinedShortlistButtonProps {
  candidates: ScreeningRecord[];
  jobDescription?: string;
  scopeLabel?: string;
}

export function ExportCombinedShortlistButton({
  candidates,
  jobDescription,
  scopeLabel,
}: ExportCombinedShortlistButtonProps) {
  const shortlisted = candidates.filter(
    (c) => c.analysis.recommendedNextStep === "shortlist"
  );

  if (shortlisted.length === 0) {
    return null;
  }

  const today = new Date().toISOString().slice(0, 10);
  const fileName = `shortlistcv-${shortlisted.length}-candidates-${today}.pdf`;

  return (
    <PDFDownloadLink
      document={
        <CombinedShortlistPdf
          candidates={shortlisted}
          jobDescription={jobDescription}
          scopeLabel={scopeLabel}
        />
      }
      fileName={fileName}
      className="inline-flex items-center justify-center rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
    >
      {({ loading }) =>
        loading
          ? "Building Shortlist PDF..."
          : `Export Shortlist PDF (${shortlisted.length})`
      }
    </PDFDownloadLink>
  );
}
