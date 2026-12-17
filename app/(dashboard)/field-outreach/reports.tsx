import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DISTRICT_METRICS = [
  { district: "Jaipur, Rajasthan", mobilizers: 7, onboarded: 94, conversion: "78%" },
  { district: "Lucknow, UP", mobilizers: 6, onboarded: 78, conversion: "71%" },
  { district: "Udaipur, Rajasthan", mobilizers: 5, onboarded: 62, conversion: "82%" },
];

export default function FieldOutreachReportsScreen() {
  const { isDark, colors } = useTheme();

  const handleExport = (format: "Excel" | "CSV" | "PDF") => {
    Alert.alert("Export Started", `Generating ${format} field outreach report.`);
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
        title="Outreach Reports & KPIs"
        subtitle="Regional performance & Excel/CSV/PDF exports"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Export Reports</Text>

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
          District Outreach Breakdown
        </Text>

        {DISTRICT_METRICS.map((row) => (
          <View
            key={row.district}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <Text style={[styles.districtTitle, { color: colors.text }]}>{row.district}</Text>
            <View style={styles.statsRow}>
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                Mobilizers: <Text style={{ fontWeight: "700", color: colors.text }}>{row.mobilizers}</Text>
              </Text>
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                Students: <Text style={{ fontWeight: "700", color: colors.text }}>{row.onboarded}</Text>
              </Text>
              <Text style={[styles.statText, { color: "#10B981", fontWeight: "700" }]}>
                {row.conversion} Conv.
              </Text>
            </View>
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
  card: { borderRadius: 16, padding: 14, borderWidth: 1 },
  districtTitle: { fontSize: 15, fontWeight: "700" },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  statText: { fontSize: 12 },
});
