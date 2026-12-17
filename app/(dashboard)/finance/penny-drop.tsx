import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BANK_CHECKS = [
  {
    id: "PD-2026-41",
    student: "Aarav Sharma",
    bankName: "SBI • XXXX6712 (SBIN0001421)",
    accountHolder: "AARAV SHARMA",
    fuzzyMatch: 96,
    provider: "RazorpayX ₹1 Penny-Drop",
    status: "Verified (≥80%)",
  },
  {
    id: "PD-2026-44",
    student: "Neha Gupta",
    bankName: "PNB • XXXX3190 (PUNB0012400)",
    accountHolder: "NEHA KUMARI GUPTA",
    fuzzyMatch: 72,
    provider: "Cashfree ₹1 Penny-Drop",
    status: "Manual Review (<80%)",
  },
  {
    id: "PD-2026-47",
    student: "Rohit Meena",
    bankName: "HDFC • XXXX8841 (HDFC0000412)",
    accountHolder: "Pending Check",
    fuzzyMatch: 0,
    provider: "Cashfree ₹1 Penny-Drop",
    status: "Pending Penny-Drop",
  },
];

export default function FinancePennyDropScreen() {
  const { isDark, colors } = useTheme();
  const [checks, setChecks] = useState(BANK_CHECKS);

  const runPennyDrop = (id: string) => {
    setChecks((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, fuzzyMatch: 92, accountHolder: "ROHIT MEENA", status: "Verified (≥80%)" }
          : c
      )
    );
    Alert.alert("₹1 Penny-Drop Complete", `${id} verified with 92% name match.`);
  };

  const approveManual = (id: string) => {
    setChecks((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Manually Approved" } : c))
    );
    Alert.alert("Approved", `${id} manually verified for disbursement.`);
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
        title="₹1 Penny-Drop Check"
        subtitle="Cashfree / RazorpayX • 80% fuzzy-match threshold"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {checks.map((item) => {
          const passed = item.fuzzyMatch >= 80;
          return (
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
                <Text style={[styles.itemId, { color: colors.primary }]}>{item.id}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: passed ? "#D1FAE5" : "#FEF3C7" },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: passed ? "#047857" : "#B45309" },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>

              <Text style={[styles.student, { color: colors.text }]}>{item.student}</Text>
              <Text style={[styles.bank, { color: colors.textSecondary }]}>{item.bankName}</Text>

              <View
                style={[
                  styles.matchBox,
                  { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
                ]}
              >
                <Ionicons
                  name="swap-horizontal-outline"
                  size={16}
                  color={passed ? "#10B981" : "#F59E0B"}
                />
                <Text style={[styles.matchText, { color: colors.text }]}>
                  Bank Name: {item.accountHolder} • Match: {item.fuzzyMatch}%
                </Text>
              </View>

              <Text style={[styles.provider, { color: colors.textSecondary }]}>
                {item.provider}
              </Text>

              {item.status === "Pending Penny-Drop" && (
                <TouchableOpacity
                  onPress={() => runPennyDrop(item.id)}
                  style={styles.btnPrimary}
                >
                  <Text style={styles.btnPrimaryText}>Trigger ₹1 Penny-Drop</Text>
                </TouchableOpacity>
              )}

              {item.status === "Manual Review (<80%)" && (
                <TouchableOpacity
                  onPress={() => approveManual(item.id)}
                  style={styles.btnApprove}
                >
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>
                    Approve Name Variation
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
  itemId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  bank: { fontSize: 13, marginTop: 2 },
  matchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  matchText: { fontSize: 12, fontWeight: "600", flex: 1 },
  provider: { fontSize: 11, marginTop: 8 },
  btnPrimary: {
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  btnPrimaryText: { color: "#F2C44D", fontSize: 12, fontWeight: "700" },
  btnApprove: {
    backgroundColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
});
