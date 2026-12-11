"use client";

import React from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import type { AnalyzeApiResponse } from "@/types";
import { ScreeningSummaryPdf } from "./ScreeningSummaryPdf";

interface ExportSummaryPdfButtonProps {
  data: AnalyzeApiResponse;
  jobDescription?: string;
}

export function ExportSummaryPdfButton({
  data,
  jobDescription,
}: ExportSummaryPdfButtonProps) {
  const safeName = (data.analysis.candidateName || data.meta.fileName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return (
    <PDFDownloadLink
      document={
        <ScreeningSummaryPdf data={data} jobDescription={jobDescription} />
      }
      fileName={`${safeName || "candidate"}-screening-summary.pdf`}
      className="inline-flex items-center justify-center rounded-lg border border-accent bg-white px-4 py-2 text-xs font-semibold text-accent hover:bg-blue-50 transition-colors"
    >
      {({ loading }) => (loading ? "Preparing PDF..." : "Export PDF Summary")}
    </PDFDownloadLink>
  );
}
