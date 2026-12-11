import type { ScreeningRecord } from "@/types";

function sanitizeCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
]/.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCandidatesCsv(records: ScreeningRecord[]): string {
  const headers = [
    "Rank",
    "Candidate Name",
    "Email",
    "Match Score",
    "Disposition",
    "Resume File",
    "Pages",
    "Screened Date",
    "Recruiter Notes",
    "Summary",
  ];

  const rows = records.map((record, index) => {
    const disposition =
      record.analysis.recommendedNextStep === "shortlist"
        ? "Shortlist"
        : record.analysis.recommendedNextStep === "interview"
        ? "Interview"
        : "Reject";

    return [
      sanitizeCell(index + 1),
      sanitizeCell(record.analysis.candidateName || "Unknown Candidate"),
      sanitizeCell(record.analysis.email || ""),
      sanitizeCell(`${record.analysis.matchScore}/100`),
      sanitizeCell(disposition),
      sanitizeCell(record.meta.fileName),
      sanitizeCell(record.meta.totalPages),
      sanitizeCell(new Date(record.createdAt).toISOString().slice(0, 10)),
      sanitizeCell(record.recruiterNotes || ""),
      sanitizeCell(record.analysis.summary),
    ].join(",");
  });

  return "﻿" + [headers.map(sanitizeCell).join(","), ...rows].join("
");
}

export function downloadCsvFile(csvContent: string, fileName: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
