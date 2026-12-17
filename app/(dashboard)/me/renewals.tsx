import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const RENEWALS = [
  {
    id: "REN-2026-038",
    student: "Deepak Yadav",
    scheme: "Pehchaan Scholarship (Year 3)",
    academic: "CGPA 8.4 • Enrolment Verified • 86% Attendance",
    status: "Pending Decision",
  },
  {
    id: "REN-2026-041",
    student: "Ananya Verma",
    scheme: "PRIF Scholarship (Year 2)",
    academic: "CGPA 7.9 • Enrolment Verified • 81% Attendance",
    status: "Pending Decision",
  },
];

export default function MERenewalsScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(RENEWALS);

  const decide = (id: string, decision: "Renewed" | "Suspended" | "Discontinued") => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: decision } : i)));
    Alert.alert("Renewal Decision", `${id} marked as ${decision}.`);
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
        title="Renewal & Continuation"
        subtitle="Renew, suspend or discontinue multi-year awards"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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
              <Text style={[styles.itemId, { color: colors.primary }]}>{item.id}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>

            <Text style={[styles.student, { color: colors.text }]}>{item.student}</Text>
            <Text style={[styles.scheme, { color: colors.textSecondary }]}>{item.scheme}</Text>
            <Text style={[styles.academic, { color: colors.text }]}>{item.academic}</Text>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => decide(item.id, "Discontinued")}
                style={[styles.btnOutline, { borderColor: "#EF4444" }]}
              >
                <Text style={{ color: "#EF4444", fontWeight: "700", fontSize: 11 }}>
                  Discontinue
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => decide(item.id, "Suspended")}
                style={[styles.btnOutline, { borderColor: "#F59E0B" }]}
              >
                <Text style={{ color: "#D97706", fontWeight: "700", fontSize: 11 }}>
                  Suspend
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => decide(item.id, "Renewed")}
                style={styles.btnRenew}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 11 }}>
                  Renew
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
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  itemId: { fontSize: 12, fontWeight: "800" },
  badge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#B45309" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  scheme: { fontSize: 13, marginTop: 2 },
  academic: { fontSize: 12, marginTop: 8, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 8, marginTop: 14 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  btnRenew: {
    flex: 1,
    backgroundColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
});
