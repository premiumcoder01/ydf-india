import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const LINKED_HISTORY = [
  {
    id: "APP-2022-0814",
    scheme: "PRIF Scholarship Program (B.Tech Cohort)",
    years: "2022–2025 (3 Years Renewed)",
    totalAwarded: "₹1,35,000",
    status: "Graduated / Completed",
  },
  {
    id: "APP-2021-0390",
    scheme: "YDF Merit Bridge Grant",
    years: "2021–2022 (1 Year)",
    totalAwarded: "₹25,000",
    status: "Completed",
  },
];

export default function AlumniScholarshipHistoryScreen() {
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
        title="Linked Scholarship History"
        subtitle="Original Student ID: STU-2022-0814"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {LINKED_HISTORY.map((item) => (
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

            <Text style={[styles.scheme, { color: colors.text }]}>{item.scheme}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {item.years}
              </Text>
            </View>
            <Text style={[styles.amount, { color: "#10B981" }]}>
              Total Disbursed: {item.totalAwarded}
            </Text>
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
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#047857" },
  scheme: { fontSize: 16, fontWeight: "800", marginTop: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  metaText: { fontSize: 12 },
  amount: { fontSize: 14, fontWeight: "800", marginTop: 8 },
});
