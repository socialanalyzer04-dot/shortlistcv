"use client";

import React from "react";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { AnalyzeApiResponse } from "@/types";

const ACCENT = "#3b82f6";
const INK = "#0f172a";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";
const SURFACE = "#f8fafc";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    paddingBottom: 52,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: INK,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 14,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  brandDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ACCENT,
  },
  brandName: {
    fontSize: 14,
    fontWeight: "bold",
    color: INK,
  },
  headerMeta: {
    fontSize: 8.5,
    color: MUTED,
  },
  topSummaryCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    backgroundColor: SURFACE,
    marginBottom: 18,
  },
  candidateInfo: {
    flex: 1,
    paddingRight: 16,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#eff6ff",
    color: ACCENT,
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 6,
  },
  candidateName: {
    fontSize: 16,
    fontWeight: "bold",
    color: INK,
    marginBottom: 4,
  },
  subMeta: {
    fontSize: 8.5,
    color: MUTED,
  },
  scoreBox: {
    minWidth: 82,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    backgroundColor: "#ffffff",
    alignItems: "center",
  },
  scoreLabel: {
    fontSize: 8,
    color: MUTED,
    marginBottom: 2,
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: ACCENT,
  },
  scoreMax: {
    fontSize: 10,
    color: MUTED,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 8.5,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: MUTED,
    marginBottom: 6,
  },
  accentSectionTitle: {
    fontSize: 8.5,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: ACCENT,
    marginBottom: 6,
  },
  bodyText: {
    fontSize: 9.5,
    lineHeight: 1.45,
    color: INK,
  },
  jdBox: {
    padding: 12,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    backgroundColor: SURFACE,
  },
  twoCol: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  colCard: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
  },
  bulletItem: {
    flexDirection: "row",
    marginBottom: 5,
  },
  bulletDot: {
    width: 10,
    fontSize: 9.5,
    color: MUTED,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.4,
    color: INK,
  },
  emptyText: {
    fontSize: 9,
    color: MUTED,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: MUTED,
  },
});

const DISPOSITION_LABEL: Record<"shortlist" | "interview" | "reject", string> = {
  shortlist: "Shortlist",
  interview: "Interview",
  reject: "Pass / Reject",
};

interface ScreeningSummaryPdfProps {
  data: AnalyzeApiResponse;
  jobDescription?: string;
}

export function ScreeningSummaryPdf({
  data,
  jobDescription,
}: ScreeningSummaryPdfProps) {
  const { analysis, meta } = data;
  const generatedDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Document title={`ShortlistCV - ${analysis.candidateName || meta.fileName}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot} />
            <Text style={styles.brandName}>shortlistcv</Text>
          </View>
          <Text style={styles.headerMeta}>
            Candidate Screening Summary · {generatedDate}
          </Text>
        </View>

        <View style={styles.topSummaryCard}>
          <View style={styles.candidateInfo}>
            <Text style={styles.badge}>
              {DISPOSITION_LABEL[analysis.recommendedNextStep]}
            </Text>
            <Text style={styles.candidateName}>
              {analysis.candidateName || "Candidate"}
            </Text>
            <Text style={styles.subMeta}>
              {analysis.email ? `${analysis.email} · ` : ""}
              {meta.fileName} ({meta.totalPages}{" "}
              {meta.totalPages === 1 ? "page" : "pages"})
            </Text>
          </View>

          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Match Score</Text>
            <Text style={styles.scoreValue}>
              {analysis.matchScore}
              <Text style={styles.scoreMax}>/100</Text>
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Assessment Summary</Text>
          <Text style={styles.bodyText}>{analysis.summary}</Text>
        </View>

        <View style={styles.twoCol}>
          <View style={styles.colCard}>
            <Text style={styles.accentSectionTitle}>Key Strengths</Text>
            {analysis.strengths.length > 0 ? (
              analysis.strengths.map((item, idx) => (
                <View key={idx} style={styles.bulletItem}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No specific strengths highlighted.</Text>
            )}
          </View>

          <View style={styles.colCard}>
            <Text style={styles.sectionTitle}>Gaps &amp; Risks</Text>
            {analysis.gaps.length > 0 ? (
              analysis.gaps.map((item, idx) => (
                <View key={idx} style={styles.bulletItem}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No major gaps identified.</Text>
            )}
          </View>
        </View>

        {data.recruiterNotes?.trim() ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recruiter Notes</Text>
            <View style={styles.jdBox}>
              <Text style={styles.bodyText}>{data.recruiterNotes.trim()}</Text>
            </View>
          </View>
        ) : null}

        {jobDescription?.trim() ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Job Requirements Evaluated</Text>
            <View style={styles.jdBox}>
              <Text style={styles.bodyText}>{jobDescription.trim()}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.footer} fixed>
          <Text>Generated by shortlistcv</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
