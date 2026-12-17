import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const LEDGER_ENTRIES = [
  {
    id: "VOL-312",
    activity: "1-on-1 Scholar Mentorship (3 Sessions)",
    date: "10 Dec 2026",
    points: "+90 Pts",
  },
  {
    id: "VOL-298",
    activity: "College Outreach Drive Speaker (Jaipur)",
    date: "24 Nov 2026",
    points: "+80 Pts",
  },
  {
    id: "VOL-271",
    activity: "Mock Interview Panelist (PRIF 2026)",
    date: "08 Nov 2026",
    points: "+70 Pts",
  },
];

export default function AlumniVolunteeringScreen() {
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
        title="Volunteering Points Ledger"
        subtitle="Mentorship, outreach & community contribution points"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={["#8B5CF6", "#6D28D9"]} style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>TOTAL VOLUNTEERING POINTS</Text>
              <Text style={styles.summaryValue}>240 Pts</Text>
              <Text style={styles.summarySub}>Tier: Gold Mentor • 18 Hours Logged</Text>
            </View>
            <View style={styles.iconCircle}>
              <Ionicons name="ribbon" size={28} color="#fff" />
            </View>
          </View>
        </LinearGradient>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Points Ledger</Text>

        {LEDGER_ENTRIES.map((entry) => (
          <View
            key={entry.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.entryId, { color: colors.textSecondary }]}>
                {entry.id} • {entry.date}
              </Text>
              <Text style={[styles.entryTitle, { color: colors.text }]}>
                {entry.activity}
              </Text>
            </View>
            <View style={styles.ptsBadge}>
              <Text style={styles.ptsText}>{entry.points}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  summaryCard: { borderRadius: 20, padding: 20 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.85)", letterSpacing: 0.6 },
  summaryValue: { fontSize: 32, fontWeight: "800", color: "#fff", marginTop: 4 },
  summarySub: { fontSize: 12, color: "rgba(255,255,255,0.9)", marginTop: 4 },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginTop: 6 },
  card: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  entryId: { fontSize: 11, fontWeight: "700" },
  entryTitle: { fontSize: 14, fontWeight: "700", marginTop: 3 },
  ptsBadge: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  ptsText: { fontSize: 12, fontWeight: "800", color: "#047857" },
});
