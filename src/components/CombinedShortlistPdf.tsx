"use client";

import React from "react";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ScreeningRecord } from "@/types";

const ACCENT = "#3b82f6";
const INK = "#0f172a";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";
const SURFACE = "#f8fafc";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    paddingBottom: 48,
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
    marginBottom: 18,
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
  reportBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    backgroundColor: SURFACE,
  },
  reportTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: INK,
    marginBottom: 3,
  },
  reportSubtitle: {
    fontSize: 8.5,
    color: MUTED,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#eff6ff",
    alignItems: "center",
  },
  countValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: ACCENT,
  },
  countLabel: {
    fontSize: 7.5,
    color: ACCENT,
    textTransform: "uppercase",
  },
  jdBox: {
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    backgroundColor: SURFACE,
  },
  jdLabel: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: MUTED,
    marginBottom: 5,
  },
  jdText: {
    fontSize: 9,
    lineHeight: 1.4,
    color: INK,
  },
  candidateBlock: {
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
  },
  candidateTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  candidateLeft: {
    flex: 1,
    paddingRight: 12,
  },
  rankBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  rankTag: {
    backgroundColor: ACCENT,
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "bold",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusTag: {
    backgroundColor: "#eff6ff",
    color: ACCENT,
    fontSize: 7.5,
    fontWeight: "bold",
    textTransform: "uppercase",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  candidateName: {
    fontSize: 13,
    fontWeight: "bold",
    color: INK,
    marginBottom: 2,
  },
  subMeta: {
    fontSize: 8.5,
    color: MUTED,
  },
  scoreBox: {
    minWidth: 68,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 6,
    backgroundColor: SURFACE,
    alignItems: "center",
  },
  scoreLabel: {
    fontSize: 7.5,
    color: MUTED,
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: ACCENT,
  },
  scoreMax: {
    fontSize: 8.5,
    color: MUTED,
  },
  summaryText: {
    fontSize: 9.5,
    lineHeight: 1.4,
    color: INK,
    marginBottom: 10,
  },
  twoCol: {
    flexDirection: "row",
    gap: 10,
  },
  colCard: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 5,
    backgroundColor: SURFACE,
  },
  accentColTitle: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: ACCENT,
    marginBottom: 5,
  },
  mutedColTitle: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: MUTED,
    marginBottom: 5,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  bullet: {
    width: 9,
    fontSize: 9,
    color: MUTED,
  },
  bulletText: {
    flex: 1,
    fontSize: 8.5,
    lineHeight: 1.35,
    color: INK,
  },
  emptyNote: {
    fontSize: 8.5,
    color: MUTED,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 32,
    right: 32,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: MUTED,
  },
});

interface CombinedShortlistPdfProps {
  candidates: ScreeningRecord[];
  jobDescription?: string;
  scopeLabel?: string;
}

export function CombinedShortlistPdf({
  candidates,
  jobDescription,
  scopeLabel = "Shortlisted Candidates",
}: CombinedShortlistPdfProps) {
  const sorted = [...candidates].sort(
    (a, b) => b.analysis.matchScore - a.analysis.matchScore
  );
  const generatedDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const avgScore =
    sorted.length > 0
      ? Math.round(
          sorted.reduce((sum, item) => sum + item.analysis.matchScore, 0) /
            sorted.length
        )
      : 0;

  return (
    <Document title="ShortlistCV Combined Shortlist Report">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot} />
            <Text style={styles.brandName}>shortlistcv</Text>
          </View>
          <Text style={styles.headerMeta}>
            Combined Shortlist Report · {generatedDate}
          </Text>
        </View>

        <View style={styles.reportBanner}>
          <View style={styles.candidateLeft}>
            <Text style={styles.reportTitle}>Shortlisted Candidates Pack</Text>
            <Text style={styles.reportSubtitle}>
              Source: {scopeLabel} · Average Match Score: {avgScore}/100
            </Text>
          </View>

          <View style={styles.countPill}>
            <Text style={styles.countValue}>{sorted.length}</Text>
            <Text style={styles.countLabel}>Shortlisted</Text>
          </View>
        </View>

        {jobDescription?.trim() ? (
          <View style={styles.jdBox}>
            <Text style={styles.jdLabel}>Target Role Requirements</Text>
            <Text style={styles.jdText}>{jobDescription.trim()}</Text>
          </View>
        ) : null}

        {sorted.map((item, idx) => (
          <View key={item.id} style={styles.candidateBlock} wrap={false}>
            <View style={styles.candidateTop}>
              <View style={styles.candidateLeft}>
                <View style={styles.rankBadgeRow}>
                  <Text style={styles.rankTag}>#{idx + 1}</Text>
                  <Text style={styles.statusTag}>Shortlist</Text>
                </View>
                <Text style={styles.candidateName}>
                  {item.analysis.candidateName || item.meta.fileName}
                </Text>
                <Text style={styles.subMeta}>
                  {item.analysis.email ? `${item.analysis.email} · ` : ""}
                  {item.meta.fileName} ({item.meta.totalPages}{" "}
                  {item.meta.totalPages === 1 ? "page" : "pages"})
                </Text>
              </View>

              <View style={styles.scoreBox}>
                <Text style={styles.scoreLabel}>Fit Score</Text>
                <Text style={styles.scoreValue}>
                  {item.analysis.matchScore}
                  <Text style={styles.scoreMax}>/100</Text>
                </Text>
              </View>
            </View>

            <Text style={styles.summaryText}>{item.analysis.summary}</Text>

            <View style={styles.twoCol}>
              <View style={styles.colCard}>
                <Text style={styles.accentColTitle}>Key Strengths</Text>
                {item.analysis.strengths.length > 0 ? (
                  item.analysis.strengths.map((s, sIdx) => (
                    <View key={sIdx} style={styles.bulletRow}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>{s}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyNote}>No specific strengths listed.</Text>
                )}
              </View>

              <View style={styles.colCard}>
                <Text style={styles.mutedColTitle}>Gaps &amp; Risks</Text>
                {item.analysis.gaps.length > 0 ? (
                  item.analysis.gaps.map((g, gIdx) => (
                    <View key={gIdx} style={styles.bulletRow}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>{g}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyNote}>No major gaps noted.</Text>
                )}
              </View>
            </View>
          </View>
        ))}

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
