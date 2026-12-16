"use client";

import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";
import type { EvalRun } from "@/lib/mock";

// Register a standard font (Helvetica is built-in)
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    backgroundColor: "#FFFFFF",
  },
  header: {
    marginBottom: 30,
    borderBottom: "2px solid #17171A",
    paddingBottom: 20,
  },
  logo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#17171A",
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#17171A",
    marginTop: 16,
  },
  subtitle: {
    fontSize: 11,
    color: "#57554F",
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#17171A",
    marginBottom: 12,
    paddingBottom: 6,
    borderBottom: "1px solid #D6D2C8",
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
  },
  metaItem: {
    width: "45%",
    marginBottom: 8,
  },
  metaLabel: {
    fontSize: 9,
    color: "#57554F",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 11,
    color: "#17171A",
  },
  table: {
    marginTop: 8,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F5F4EF",
    padding: 8,
    borderBottom: "1px solid #D6D2C8",
  },
  tableHeaderCell: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#57554F",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: "row",
    padding: 8,
    borderBottom: "1px solid #EBE9E2",
  },
  tableRowAlt: {
    flexDirection: "row",
    padding: 8,
    borderBottom: "1px solid #EBE9E2",
    backgroundColor: "#FBFAF6",
  },
  tableCell: {
    fontSize: 10,
    color: "#17171A",
  },
  tableCellMuted: {
    fontSize: 10,
    color: "#57554F",
  },
  col1: { width: "30%" },
  col2: { width: "15%" },
  col3: { width: "15%" },
  col4: { width: "15%" },
  col5: { width: "15%" },
  col6: { width: "10%" },
  badge: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: "bold",
  },
  badgeAlert: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: "bold",
  },
  badgeNeutral: {
    backgroundColor: "#F5F4EF",
    color: "#57554F",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: "bold",
  },
  exampleCard: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#F5F4EF",
    borderRadius: 4,
  },
  exampleInput: {
    fontSize: 10,
    color: "#17171A",
    marginBottom: 8,
    fontStyle: "italic",
  },
  exampleLabel: {
    fontSize: 9,
    color: "#57554F",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  modelOutput: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
    borderLeft: "3px solid #D6D2C8",
  },
  modelName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#17171A",
    marginBottom: 4,
  },
  modelScore: {
    fontSize: 9,
    color: "#57554F",
    marginBottom: 4,
  },
  outputText: {
    fontSize: 9,
    color: "#17171A",
    lineHeight: 1.4,
  },
  reasoning: {
    fontSize: 8,
    color: "#57554F",
    fontStyle: "italic",
    marginTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTop: "1px solid #D6D2C8",
    paddingTop: 10,
  },
  footerText: {
    fontSize: 8,
    color: "#57554F",
  },
  summaryBox: {
    flexDirection: "row",
    marginTop: 16,
    marginBottom: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    padding: 12,
    backgroundColor: "#F5F4EF",
    borderRadius: 4,
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#17171A",
  },
  summaryLabel: {
    fontSize: 9,
    color: "#57554F",
    marginTop: 4,
  },
  winnerBadge: {
    backgroundColor: "#FF6B35",
    color: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 8,
  },
  criteriaTable: {
    marginTop: 8,
  },
  criteriaHeader: {
    flexDirection: "row",
    backgroundColor: "#F5F4EF",
    padding: 6,
  },
  criteriaHeaderCell: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#57554F",
    textAlign: "center",
  },
  criteriaRow: {
    flexDirection: "row",
    padding: 6,
    borderBottom: "1px solid #EBE9E2",
  },
  criteriaCell: {
    fontSize: 9,
    color: "#17171A",
    textAlign: "center",
  },
  criteriaModelCell: {
    fontSize: 9,
    color: "#17171A",
    fontWeight: "bold",
  },
});

interface EvalReportPDFProps {
  run: EvalRun;
}

export function EvalReportPDF({ run }: EvalReportPDFProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getBestModel = () => {
    if (!run.results || run.results.length === 0) return null;
    return run.results.reduce((best, current) =>
      current.score > best.score ? current : best
    );
  };

  const bestModel = getBestModel();

  return (
    <Document>
      {/* Page 1: Summary */}
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>revamak</Text>
          <Text style={styles.title}>{run.name}</Text>
          <Text style={styles.subtitle}>Eval Run Report</Text>
        </View>

        {/* Run Metadata */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Run Details</Text>
          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Status</Text>
              <Text style={styles.metaValue}>
                {run.status.charAt(0).toUpperCase() + run.status.slice(1)}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Dataset</Text>
              <Text style={styles.metaValue}>{run.datasetName}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Examples</Text>
              <Text style={styles.metaValue}>{run.exampleCount.toLocaleString()}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Models Compared</Text>
              <Text style={styles.metaValue}>{run.models.length}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Created</Text>
              <Text style={styles.metaValue}>{formatDate(run.createdAt)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Created By</Text>
              <Text style={styles.metaValue}>{run.createdBy}</Text>
            </View>
            {run.completedAt && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Completed</Text>
                <Text style={styles.metaValue}>{formatDate(run.completedAt)}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Summary Cards */}
        {run.results && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <View style={styles.summaryBox}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryValue}>
                  {bestModel?.score.toFixed(2)}/5
                </Text>
                <Text style={styles.summaryLabel}>Best Score</Text>
                {bestModel && (
                  <Text style={styles.winnerBadge}>{bestModel.modelName}</Text>
                )}
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryValue}>
                  {bestModel?.passRate.toFixed(1)}%
                </Text>
                <Text style={styles.summaryLabel}>Top Pass Rate</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryValue}>
                  {run.results.reduce((sum, r) => sum + r.estimatedCost, 0).toFixed(2)}
                </Text>
                <Text style={styles.summaryLabel}>Total Cost ($)</Text>
              </View>
            </View>
          </View>
        )}

        {/* Results Table */}
        {run.results && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Model Comparison</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, styles.col1]}>Model</Text>
                <Text style={[styles.tableHeaderCell, styles.col2]}>Score</Text>
                <Text style={[styles.tableHeaderCell, styles.col3]}>Pass Rate</Text>
                <Text style={[styles.tableHeaderCell, styles.col4]}>Latency</Text>
                <Text style={[styles.tableHeaderCell, styles.col5]}>Cost</Text>
                <Text style={[styles.tableHeaderCell, styles.col6]}>Best</Text>
              </View>
              {run.results.map((result, index) => (
                <View
                  key={result.modelId}
                  style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
                >
                  <Text style={[styles.tableCell, styles.col1]}>{result.modelName}</Text>
                  <Text style={[styles.tableCell, styles.col2]}>
                    {result.score.toFixed(2)}/5
                  </Text>
                  <View style={styles.col3}>
                    <Text
                      style={
                        result.passRate >= 90
                          ? styles.badge
                          : result.passRate >= 80
                          ? styles.badgeNeutral
                          : styles.badgeAlert
                      }
                    >
                      {result.passRate.toFixed(1)}%
                    </Text>
                  </View>
                  <Text style={[styles.tableCellMuted, styles.col4]}>
                    {(result.avgLatencyMs / 1000).toFixed(2)}s
                  </Text>
                  <Text style={[styles.tableCellMuted, styles.col5]}>
                    ${result.estimatedCost.toFixed(2)}
                  </Text>
                  <Text style={[styles.tableCell, styles.col6]}>
                    {result.score === bestModel?.score ? "★" : ""}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Score Breakdown by Criteria */}
        {run.results && run.results[0]?.scoresByCategory && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Score Breakdown by Criteria</Text>
            <View style={styles.criteriaTable}>
              <View style={styles.criteriaHeader}>
                <Text style={[styles.criteriaHeaderCell, { width: "25%" }]}>Model</Text>
                {run.results[0].scoresByCategory.map((cat) => (
                  <Text
                    key={cat.category}
                    style={[
                      styles.criteriaHeaderCell,
                      { width: `${75 / run.results![0].scoresByCategory.length}%` },
                    ]}
                  >
                    {cat.category}
                  </Text>
                ))}
              </View>
              {run.results.map((result) => (
                <View key={result.modelId} style={styles.criteriaRow}>
                  <Text style={[styles.criteriaModelCell, { width: "25%" }]}>
                    {result.modelName}
                  </Text>
                  {result.scoresByCategory.map((cat) => (
                    <Text
                      key={cat.category}
                      style={[
                        styles.criteriaCell,
                        { width: `${75 / result.scoresByCategory.length}%` },
                      ]}
                    >
                      {cat.score.toFixed(1)}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Generated by Revamak Evals · {new Date().toLocaleDateString()}
          </Text>
          <Text style={styles.footerText}>Page 1</Text>
        </View>
      </Page>

      {/* Page 2+: Example Results */}
      {run.examples && run.examples.length > 0 && (
        <Page size="A4" style={styles.page}>
          <View style={styles.header}>
            <Text style={styles.logo}>revamak</Text>
            <Text style={styles.title}>Example Results</Text>
            <Text style={styles.subtitle}>{run.name}</Text>
          </View>

          {run.examples.slice(0, 3).map((example, exIndex) => (
            <View key={example.id} style={styles.exampleCard}>
              <Text style={styles.exampleLabel}>Example #{exIndex + 1}</Text>
              <Text style={styles.exampleInput}>"{example.input}"</Text>

              {example.results.map((result) => (
                <View key={result.modelId} style={styles.modelOutput}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={styles.modelName}>{result.modelName}</Text>
                    <Text
                      style={
                        result.score >= 4.5
                          ? styles.badge
                          : result.score >= 3.5
                          ? styles.badgeNeutral
                          : styles.badgeAlert
                      }
                    >
                      {result.score.toFixed(1)}/5
                    </Text>
                  </View>
                  <Text style={styles.outputText}>{result.output}</Text>
                  {result.reasoning && (
                    <Text style={styles.reasoning}>Judge: {result.reasoning}</Text>
                  )}
                </View>
              ))}

              {example.expected && (
                <View style={[styles.modelOutput, { borderLeftColor: "#2E7D32" }]}>
                  <Text style={styles.modelName}>Expected Answer</Text>
                  <Text style={styles.outputText}>{example.expected}</Text>
                </View>
              )}
            </View>
          ))}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Generated by Revamak Evals · {new Date().toLocaleDateString()}
            </Text>
            <Text style={styles.footerText}>Page 2</Text>
          </View>
        </Page>
      )}
    </Document>
  );
}
