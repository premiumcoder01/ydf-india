import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const AUDIT_LOGS = [
  {
    id: "AUD-881",
    action: "Eligibility Override",
    actor: "Back Office Ops",
    target: "APP-2026-1028 (Neha Gupta)",
    note: "Income variance within grace threshold; verified against family ration card.",
    time: "Today, 2:15 PM",
  },
  {
    id: "AUD-879",
    action: "Document Manual Approval",
    actor: "Back Office Ops",
    target: "DOC-901 (Aarav Sharma)",
    note: "Approved on 3/3 manual verification after board roll check.",
    time: "Today, 12:40 PM",
  },
  {
    id: "AUD-875",
    action: "Mobilizer KYC Approved",
    actor: "Back Office Ops",
    target: "MOB-2026-011 (Vikram Patel)",
    note: "PAN & Aadhaar verified; student record access enabled.",
    time: "Yesterday, 5:10 PM",
  },
];

export default function BackOfficeReportsScreen() {
  const { isDark, colors } = useTheme();

  const handleExport = (format: "Excel" | "CSV" | "PDF") => {
    Alert.alert("Export Started", `Generating ${format} operational report.`);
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
        title="Reports & Audit Log"
        subtitle="Operational exports (Excel/CSV/PDF) & decision history"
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
          Recent Audit Trail
        </Text>

        {AUDIT_LOGS.map((log) => (
          <View
            key={log.id}
            style={[
              styles.logCard,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.logAction, { color: colors.primary }]}>{log.action}</Text>
              <Text style={[styles.logTime, { color: colors.textSecondary }]}>{log.time}</Text>
            </View>
            <Text style={[styles.logTarget, { color: colors.text }]}>{log.target}</Text>
            <Text style={[styles.logNote, { color: colors.textSecondary }]}>{log.note}</Text>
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
  logCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logAction: { fontSize: 12, fontWeight: "800" },
  logTime: { fontSize: 11 },
  logTarget: { fontSize: 15, fontWeight: "700", marginTop: 4 },
  logNote: { fontSize: 12, marginTop: 4, lineHeight: 17 },
});
