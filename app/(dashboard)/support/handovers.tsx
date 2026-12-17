import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const HANDOVERS = [
  {
    id: "BOT-512",
    student: "Aarav Sharma (APP-2026-1042)",
    channel: "WhatsApp Bot → Human",
    botContext: "Student asked why Income Certificate upload is locked after 3 attempts.",
    status: "Awaiting Agent",
  },
  {
    id: "BOT-509",
    student: "Sneha Joshi (APP-2026-1031)",
    channel: "Portal Chatbot → Human",
    botContext: "Student requested interview slot reschedule due to university exam.",
    status: "Awaiting Agent",
  },
];

export default function SupportHandoversScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(HANDOVERS);

  const acceptHandover = (id: string) => {
    setItems((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: "Agent Connected" } : h))
    );
    Alert.alert("Handover Accepted", `You are now connected to ${id} with full bot context.`);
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
        title="Chatbot Human Handovers"
        subtitle="Preserved bot context & student record links"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {items.map((h) => (
          <View
            key={h.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.hId, { color: colors.primary }]}>{h.id}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{h.status}</Text>
              </View>
            </View>

            <Text style={[styles.student, { color: colors.text }]}>{h.student}</Text>
            <Text style={[styles.channel, { color: colors.textSecondary }]}>{h.channel}</Text>

            <View
              style={[
                styles.contextBox,
                { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
              ]}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
              <Text style={[styles.contextText, { color: colors.text }]}>{h.botContext}</Text>
            </View>

            {h.status === "Awaiting Agent" && (
              <TouchableOpacity
                onPress={() => acceptHandover(h.id)}
                style={styles.acceptBtn}
              >
                <Text style={styles.acceptText}>Take Over Conversation</Text>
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
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  hId: { fontSize: 12, fontWeight: "800" },
  badge: { backgroundColor: "#D1FAE5", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#047857" },
  student: { fontSize: 16, fontWeight: "800", marginTop: 6 },
  channel: { fontSize: 12, marginTop: 2 },
  contextBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  contextText: { fontSize: 12, flex: 1, lineHeight: 17 },
  acceptBtn: {
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  acceptText: { color: "#F2C44D", fontSize: 12, fontWeight: "700" },
});
