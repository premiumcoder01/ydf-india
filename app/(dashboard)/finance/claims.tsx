import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const CLAIMS = [
  {
    id: "CLM-2026-084",
    student: "Aarav Sharma",
    scheme: "PRIF Scholarship (Installment 2)",
    amount: "₹15,000",
    submittedEvidence: "College Fee Receipt + UPI QR Uploaded",
    status: "Pending Accounts Review",
  },
  {
    id: "CLM-2026-079",
    student: "Priya Verma",
    scheme: "Pehchaan Scholarship (Installment 2)",
    amount: "₹12,000",
    submittedEvidence: "Semester Fee Receipt Uploaded",
    status: "Claimed done",
  },
];

export default function FinanceClaimsScreen() {
  const { isDark, colors } = useTheme();
  const [claims, setClaims] = useState(CLAIMS);

  const completeClaim = (id: string) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Claimed done" } : c))
    );
    Alert.alert(
      "Payment Proof Uploaded",
      `Payment proof attached for ${id}. Claim status updated to "Claimed done".`
    );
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
        title="Multi-Installment Claims"
        subtitle="Review receipt/QR, upload proof → Claimed done"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {claims.map((c) => {
          const done = c.status === "Claimed done";
          return (
            <View
              key={c.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.claimId, { color: colors.primary }]}>{c.id}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: done ? "#D1FAE5" : "#FEF3C7" },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: done ? "#047857" : "#B45309" },
                    ]}
                  >
                    {c.status}
                  </Text>
                </View>
              </View>

              <Text style={[styles.student, { color: colors.text }]}>{c.student}</Text>
              <Text style={[styles.scheme, { color: colors.textSecondary }]}>
                {c.scheme} • {c.amount}
              </Text>

              <View
                style={[
                  styles.evidenceBox,
                  { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
                ]}
              >
                <Ionicons name="qr-code-outline" size={16} color={colors.primary} />
                <Text style={[styles.evidenceText, { color: colors.text }]}>
                  {c.submittedEvidence}
                </Text>
              </View>

              {!done && (
                <TouchableOpacity
                  onPress={() => completeClaim(c.id)}
                  style={styles.uploadBtn}
                >
                  <Ionicons name="cloud-upload-outline" size={16} color="#fff" />
                  <Text style={styles.uploadBtnText}>
                    Upload Payment Proof → Mark Claimed Done
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  claimId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  scheme: { fontSize: 13, marginTop: 2 },
  evidenceBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  evidenceText: { fontSize: 12, fontWeight: "600", flex: 1 },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 11,
    marginTop: 12,
  },
  uploadBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
});
