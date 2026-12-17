import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const COHORTS = [
  {
    name: "PRIF 2025–26 Cohort",
    scholars: 184,
    completion: "91%",
    continuation: "95%",
    updateStatus: "Annual Impact Updated",
  },
  {
    name: "Pehchaan 2025–26 Cohort",
    scholars: 142,
    completion: "88%",
    continuation: "92%",
    updateStatus: "Q4 Grades Pending",
  },
  {
    name: "BGM 2024–25 Cohort",
    scholars: 86,
    completion: "94%",
    continuation: "89%",
    updateStatus: "Annual Impact Updated",
  },
];

export default function MEImpactScreen() {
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
        title="Cohort & Impact Analytics"
        subtitle="Educational progress, completion & bulk CSV updates"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            Alert.alert(
              "Bulk Impact CSV Uploader",
              "Upload annual student impact, course completion, and academic progress CSV."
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
            <Ionicons name="cloud-upload-outline" size={26} color="#fff" />
          </View>
          <Text style={[styles.uploadTitle, { color: colors.text }]}>
            Bulk CSV Impact Uploader
          </Text>
          <Text style={[styles.uploadSub, { color: colors.textSecondary }]}>
            Import annual student progress, grades & course completion updates
          </Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Scheme Cohort Performance
        </Text>

        {COHORTS.map((c) => (
          <View
            key={c.name}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.cohortName, { color: colors.text }]}>{c.name}</Text>
              <Text style={[styles.scholarsCount, { color: colors.primary }]}>
                {c.scholars} Scholars
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                  Completion
                </Text>
                <Text style={[styles.metricVal, { color: "#10B981" }]}>{c.completion}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                  Continuation
                </Text>
                <Text style={[styles.metricVal, { color: "#6366F1" }]}>{c.continuation}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                  Status
                </Text>
                <Text style={[styles.metricStatus, { color: colors.text }]}>
                  {c.updateStatus}
                </Text>
              </View>
            </View>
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
    padding: 20,
    alignItems: "center",
  },
  uploadIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  uploadTitle: { fontSize: 16, fontWeight: "800" },
  uploadSub: { fontSize: 12, textAlign: "center", marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginTop: 6 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cohortName: { fontSize: 15, fontWeight: "800" },
  scholarsCount: { fontSize: 12, fontWeight: "700" },
  metricsRow: { flexDirection: "row", marginTop: 12, gap: 10 },
  metricItem: { flex: 1 },
  metricLabel: { fontSize: 11 },
  metricVal: { fontSize: 17, fontWeight: "800", marginTop: 2 },
  metricStatus: { fontSize: 11, fontWeight: "700", marginTop: 4 },
});
