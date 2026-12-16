import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const MOBILIZERS = [
  {
    id: "MOB-2026-018",
    name: "Rakesh Kumar",
    region: "Jaipur, Rajasthan",
    maskedId: "PAN: XXXXX4412D • Aadhaar: XXXX-XXXX-9012",
    submittedAt: "15 Dec 2026",
    status: "Pending KYC",
  },
  {
    id: "MOB-2026-015",
    name: "Sunita Devi",
    region: "Lucknow, Uttar Pradesh",
    maskedId: "PAN: XXXXX8821K • Aadhaar: XXXX-XXXX-3341",
    submittedAt: "14 Dec 2026",
    status: "Pending KYC",
  },
  {
    id: "MOB-2026-011",
    name: "Vikram Patel",
    region: "Ahmedabad, Gujarat",
    maskedId: "PAN: XXXXX2190M • Aadhaar: XXXX-XXXX-7820",
    submittedAt: "12 Dec 2026",
    status: "Verified",
  },
];

export default function BackOfficeMobilizerKycScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(MOBILIZERS);

  const updateKyc = (id: string, status: "Verified" | "Rejected") => {
    setItems((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    Alert.alert("KYC Updated", `Mobilizer ${id} marked as ${status}.`);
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
        title="Student Mobilizer KYC"
        subtitle="Verify KYC before granting student record access"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {items.map((mob) => {
          const badgeColor =
            mob.status === "Verified"
              ? "#10B981"
              : mob.status === "Rejected"
              ? "#EF4444"
              : "#F59E0B";

          return (
            <View
              key={mob.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.mobId, { color: colors.primary }]}>{mob.id}</Text>
                <View style={[styles.badge, { backgroundColor: `${badgeColor}18` }]}>
                  <Text style={[styles.badgeText, { color: badgeColor }]}>{mob.status}</Text>
                </View>
              </View>

              <Text style={[styles.name, { color: colors.text }]}>{mob.name}</Text>
              <Text style={[styles.region, { color: colors.textSecondary }]}>
                {mob.region} • Submitted {mob.submittedAt}
              </Text>

              <View
                style={[
                  styles.idBox,
                  { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F9FAFB" },
                ]}
              >
                <Ionicons name="shield-outline" size={15} color={colors.textSecondary} />
                <Text style={[styles.idText, { color: colors.textSecondary }]}>{mob.maskedId}</Text>
              </View>

              {mob.status === "Pending KYC" && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    onPress={() => updateKyc(mob.id, "Rejected")}
                    style={[styles.btnReject, { borderColor: "#EF4444" }]}
                  >
                    <Text style={{ color: "#EF4444", fontWeight: "700", fontSize: 12 }}>
                      Reject KYC
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => updateKyc(mob.id, "Verified")}
                    style={styles.btnApprove}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>
                      Approve Access
                    </Text>
                  </TouchableOpacity>
                </View>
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
  mobId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  name: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  region: { fontSize: 13, marginTop: 2 },
  idBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  idText: { fontSize: 12, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  btnReject: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  btnApprove: {
    flex: 1,
    backgroundColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
});
