import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const FINANCIAL_METRICS = [
  { label: "Total Scheme Allocations", value: "₹52.0L" },
  { label: "Donor Approved Commitments", value: "₹45.2L" },
  { label: "Total Disbursed (Confirmed UTR)", value: "₹40.4L" },
  { label: "Overall Fund Utilization", value: "77.7%" },
];

export default function FinanceReportsScreen() {
  const { isDark, colors } = useTheme();

  const handleExport = (format: "Excel" | "CSV" | "PDF") => {
    Alert.alert("Export Started", `Generating ${format} financial report.`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={
          isDark
            ? ["#0D0E15", "#121320", "#1A1B2B"]
            : ["#FFFFFF", "#FFFDF7", "#F2C44D"]
        }
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      <BackOfficeHeader
        title="Financial Reports"
        subtitle="Allocations, utilization & Excel/CSV/PDF exports"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Export Financial Ledger</Text>

        <View style={styles.exportRow}>
          {(["Excel", "CSV", "PDF"] as const).map((fmt) => (
            <TouchableOpacity
              key={fmt}
              onPress={() => handleExport(fmt)}
              style={[
                styles.exportBtn,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.08)",
                },
              ]}
            >
              <Ionicons name="download-outline" size={20} color={colors.primary} />
              <Text style={[styles.exportText, { color: colors.text }]}>{fmt}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 10 }]}>
          Financial Summary
        </Text>

        {FINANCIAL_METRICS.map((row) => (
          <View
            key={row.label}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              {row.label}
            </Text>
            <Text style={[styles.metricValue, { color: colors.text }]}>{row.value}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  sectionTitle: { fontSize: 16, fontWeight: "800" },
  exportRow: { flexDirection: "row", gap: 10 },
  exportBtn: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: "center",
    gap: 6,
  },
  exportText: { fontSize: 13, fontWeight: "700" },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: { fontSize: 13, fontWeight: "600", flex: 1 },
  metricValue: { fontSize: 18, fontWeight: "800" },
});
