import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const CALL_LOGS = [
  {
    id: "CALL-902",
    direction: "Inbound Helpline",
    caller: "Rakesh Kumar (Mobilizer)",
    duration: "04m 18s",
    linkedTicket: "TKT-2026-809 • ERPNext Synced",
    time: "Today, 11:20 AM",
  },
  {
    id: "CALL-899",
    direction: "Outbound Follow-up",
    caller: "Neha Gupta (Student)",
    duration: "02m 45s",
    linkedTicket: "APP-2026-1028 • ERPNext Synced",
    time: "Today, 10:05 AM",
  },
];

export default function SupportCallsScreen() {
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
        title="Helpline & Call Logs"
        subtitle="Inbound/outbound calls synced with ERPNext Helpdesk"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {CALL_LOGS.map((c) => (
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
              <Text style={[styles.callId, { color: colors.primary }]}>
                {c.id} • {c.direction}
              </Text>
              <Text style={[styles.time, { color: colors.textSecondary }]}>{c.time}</Text>
            </View>
            <Text style={[styles.caller, { color: colors.text }]}>{c.caller}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                Duration: {c.duration} • {c.linkedTicket}
              </Text>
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
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  callId: { fontSize: 12, fontWeight: "800" },
  time: { fontSize: 11 },
  caller: { fontSize: 16, fontWeight: "800", marginTop: 6 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  metaText: { fontSize: 12 },
});
