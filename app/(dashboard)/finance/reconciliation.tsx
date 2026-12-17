import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const RECON_ITEMS = [
  {
    id: "REC-881",
    type: "Unmatched Transaction",
    detail: "Bank Ref #991042 (₹15,000) — no matching disbursement batch row",
    status: "Flagged for Finance",
  },
  {
    id: "REC-879",
    type: "Failed NEFT",
    detail: "APP-2026-1019 (Karan Singh) — IFSC rejected by bank",
    status: "Flagged for Finance",
  },
];

export default function FinanceReconciliationScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(RECON_ITEMS);

  const resolveItem = (id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Reviewed & Reconciled" } : i))
    );
    Alert.alert("Reconciled", `${id} manually verified and logged.`);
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
        title="Bank & API Reconciliation"
        subtitle="Unmatched, duplicate & failed transaction review"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          onPress={() =>
            Alert.alert("Import Bank File", "Upload bank statement / UTR CSV for reconciliation.")
          }
          style={[
            styles.importBtn,
            { backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)", borderColor: colors.primary },
          ]}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
          <Text style={[styles.importText, { color: colors.text }]}>
            Import Bank Statement / UTR File
          </Text>
        </TouchableOpacity>

        {items.map((item) => (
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
              <Text style={[styles.recId, { color: "#EF4444" }]}>
                {item.id} • {item.type}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>

            <Text style={[styles.detail, { color: colors.text }]}>{item.detail}</Text>

            {item.status === "Flagged for Finance" && (
              <TouchableOpacity
                onPress={() => resolveItem(item.id)}
                style={styles.resolveBtn}
              >
                <Text style={styles.resolveText}>Mark Reconciled</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  importBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 14,
    paddingVertical: 14,
  },
  importText: { fontSize: 13, fontWeight: "700" },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  recId: { fontSize: 12, fontWeight: "800" },
  badge: { backgroundColor: "#FEE2E2", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#DC2626" },
  detail: { fontSize: 13, marginTop: 8, lineHeight: 18 },
  resolveBtn: {
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  resolveText: { color: "#F2C44D", fontSize: 12, fontWeight: "700" },
});
