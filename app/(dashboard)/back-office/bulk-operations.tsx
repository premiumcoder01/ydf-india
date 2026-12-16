import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BULK_JOBS = [
  {
    id: "JOB-412",
    title: "Bulk Student Onboarding (Jaipur Cohort)",
    rows: "240 Total • 232 Valid • 8 Exceptions",
    status: "Completed",
    color: "#10B981",
  },
  {
    id: "JOB-415",
    title: "Bulk Manual Document Verification",
    rows: "45 Total • 31 Processed • 14 Remaining",
    status: "In Progress",
    color: "#F59E0B",
  },
];

export default function BackOfficeBulkOperationsScreen() {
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
        title="Bulk Operations & CSV"
        subtitle="Validate & preview imports, background jobs & exceptions"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            Alert.alert(
              "CSV Intake Preview",
              "File picker & pre-import row validation (duplicates, missing fields, invalid values) will connect here."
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
            Upload CSV for Validation & Preview
          </Text>
          <Text style={[styles.uploadSub, { color: colors.textSecondary }]}>
            Supports bulk onboarding, scheme assignment & status updates
          </Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Background Job Status
        </Text>

        {BULK_JOBS.map((job) => (
          <View
            key={job.id}
            style={[
              styles.jobCard,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.jobId, { color: colors.primary }]}>{job.id}</Text>
              <View style={[styles.badge, { backgroundColor: `${job.color}18` }]}>
                <Text style={[styles.badgeText, { color: job.color }]}>{job.status}</Text>
              </View>
            </View>
            <Text style={[styles.jobTitle, { color: colors.text }]}>{job.title}</Text>
            <Text style={[styles.jobRows, { color: colors.textSecondary }]}>{job.rows}</Text>

            <TouchableOpacity
              onPress={() =>
                Alert.alert("Exception Report", `Downloading row-level exception report for ${job.id}.`)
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
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  uploadTitle: { fontSize: 16, fontWeight: "800" },
  uploadSub: { fontSize: 12, textAlign: "center", marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginTop: 8 },
  jobCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  jobId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  jobTitle: { fontSize: 16, fontWeight: "700", marginTop: 8 },
  jobRows: { fontSize: 12, marginTop: 4 },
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
