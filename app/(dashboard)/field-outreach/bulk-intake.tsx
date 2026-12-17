import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const FIELD_BATCHES = [
  {
    id: "FLD-CSV-209",
    title: "Jaipur College Outreach Camp",
    summary: "120 Rows • 115 Valid • 5 Duplicate/Missing",
    status: "Validated",
    color: "#10B981",
  },
  {
    id: "FLD-CSV-211",
    title: "Lucknow Rural Mobilization Batch",
    summary: "85 Rows • 79 Valid • 6 Invalid Phone/Pincode",
    status: "Needs Review",
    color: "#F59E0B",
  },
];

export default function FieldOutreachBulkIntakeScreen() {
  const { isDark, colors } = useTheme();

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
        title="Bulk Field Intake"
        subtitle="Validate & preview field student CSV cohorts"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            Alert.alert(
              "Field CSV Upload",
              "Pre-import validation checks duplicates, missing fields, and invalid values before submission."
            )
          }
          style={[
            styles.uploadCard,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.95)",
              borderColor: colors.primary,
            },
          ]}
        >
          <View style={styles.uploadIcon}>
            <Ionicons name="cloud-upload-outline" size={28} color="#fff" />
          </View>
          <Text style={[styles.uploadTitle, { color: colors.text }]}>
            Upload Field Outreach CSV
          </Text>
          <Text style={[styles.uploadSub, { color: colors.textSecondary }]}>
            Preview valid & exception rows before onboarding
          </Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Recent Outreach Batches
        </Text>

        {FIELD_BATCHES.map((batch) => (
          <View
            key={batch.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.batchId, { color: colors.primary }]}>{batch.id}</Text>
              <View style={[styles.badge, { backgroundColor: `${batch.color}18` }]}>
                <Text style={[styles.badgeText, { color: batch.color }]}>{batch.status}</Text>
              </View>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>{batch.title}</Text>
            <Text style={[styles.summary, { color: colors.textSecondary }]}>{batch.summary}</Text>

            <TouchableOpacity
              onPress={() =>
                Alert.alert("Exception Report", `Downloading exceptions for ${batch.id}.`)
              }
              style={styles.downloadBtn}
            >
              <Ionicons name="download-outline" size={16} color="#333" />
              <Text style={styles.downloadText}>Download Exception Report</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  uploadCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: "dashed",
    padding: 22,
    alignItems: "center",
  },
  uploadIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  uploadTitle: { fontSize: 16, fontWeight: "800" },
  uploadSub: { fontSize: 12, textAlign: "center", marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginTop: 8 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  batchId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  title: { fontSize: 16, fontWeight: "700", marginTop: 8 },
  summary: { fontSize: 12, marginTop: 4 },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F2C44D",
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 14,
  },
  downloadText: { fontSize: 12, fontWeight: "800", color: "#333" },
});
