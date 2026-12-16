import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DUPLICATE_ALERTS = [
  {
    id: "DUP-301",
    type: "Cross-Scheme Duplicate",
    primaryApp: "APP-2026-1039 (Pehchaan 2026)",
    matchedApp: "APP-2026-0984 (PRIF 2026)",
    student: "Priya Verma",
    reason: "Same masked Aadhaar (XXXX-XXXX-7730) & mobile number detected.",
    status: "Needs Human Review",
  },
  {
    id: "DUP-298",
    type: "Possible Profile Duplicate",
    primaryApp: "APP-2026-1012 (BGM 2025)",
    matchedApp: "USR-2025-4410",
    student: "Karan Singh",
    reason: "94% name + DOB similarity; different email address.",
    status: "Needs Human Review",
  },
];

export default function BackOfficeDuplicatesScreen() {
  const { isDark, colors } = useTheme();
  const [alerts, setAlerts] = useState(DUPLICATE_ALERTS);

  const resolveAlert = (id: string, status: "Cleared (Valid)" | "Held for Escalation") => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    Alert.alert("Reviewed", `Flag ${id} marked as ${status}. No auto-merge performed.`);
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
        title="Duplicate & AI Screening"
        subtitle="Human review only — no auto-merge or fraud labeling"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.noticeBox,
            { backgroundColor: isDark ? "rgba(99,102,241,0.14)" : "#EEF2FF" },
          ]}
        >
          <Ionicons name="information-circle-outline" size={18} color="#4F46E5" />
          <Text style={[styles.noticeText, { color: isDark ? "#C7D2FE" : "#3730A3" }]}>
            AI flags potential duplicates for authorized staff review. Profiles are never automatically merged.
          </Text>
        </View>

        {alerts.map((item) => (
          <View
            key={item.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.alertId, { color: "#EF4444" }]}>
                {item.id} • {item.type}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>

            <Text style={[styles.student, { color: colors.text }]}>{item.student}</Text>
            <Text style={[styles.matchText, { color: colors.textSecondary }]}>
              Primary: {item.primaryApp}
            </Text>
            <Text style={[styles.matchText, { color: colors.textSecondary }]}>
              Matched: {item.matchedApp}
            </Text>
            <Text style={[styles.reason, { color: colors.text }]}>{item.reason}</Text>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => resolveAlert(item.id, "Held for Escalation")}
                style={[styles.btnOutline, { borderColor: "#EF4444" }]}
              >
                <Text style={{ color: "#EF4444", fontWeight: "700", fontSize: 12 }}>
                  Hold / Escalate
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => resolveAlert(item.id, "Cleared (Valid)")}
                style={styles.btnSolid}
              >
                <Text style={{ color: "#F2C44D", fontWeight: "700", fontSize: 12 }}>
                  Mark Valid
                </Text>
              </TouchableOpacity>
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
  noticeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
  },
  noticeText: { flex: 1, fontSize: 12, fontWeight: "600", lineHeight: 17 },
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  alertId: { fontSize: 12, fontWeight: "800" },
  badge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#B45309" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 8 },
  matchText: { fontSize: 12, marginTop: 2 },
  reason: { fontSize: 13, marginTop: 10, lineHeight: 18 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  btnSolid: {
    flex: 1,
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
});
