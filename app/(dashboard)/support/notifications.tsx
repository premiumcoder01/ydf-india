import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DELIVERY_LOGS = [
  {
    id: "MSG-441",
    channel: "WhatsApp (Glific)",
    recipient: "Aarav Sharma",
    event: "Document Re-upload Reminder",
    status: "Delivered",
    color: "#10B981",
    detail: "Delivered at 10:14 AM IST",
  },
  {
    id: "MSG-439",
    channel: "SMS Gateway",
    recipient: "Mohit Verma",
    event: "Interview Slot Confirmation",
    status: "Failed (DND)",
    color: "#EF4444",
    detail: "Provider Error 402 — retry via Email/FCM",
  },
  {
    id: "MSG-435",
    channel: "FCM Push",
    recipient: "Priya Verma",
    event: "Claimed Done Payment Proof",
    status: "Delivered",
    color: "#10B981",
    detail: "Opened on iOS device",
  },
];

export default function SupportNotificationsScreen() {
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
        title="Message Delivery Logs"
        subtitle="WhatsApp, SMS, Email & FCM status & failures"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {DELIVERY_LOGS.map((m) => (
          <View
            key={m.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.msgId, { color: colors.primary }]}>
                {m.id} • {m.channel}
              </Text>
              <View style={[styles.badge, { backgroundColor: `${m.color}18` }]}>
                <Text style={[styles.badgeText, { color: m.color }]}>{m.status}</Text>
              </View>
            </View>
            <Text style={[styles.event, { color: colors.text }]}>{m.event}</Text>
            <Text style={[styles.recipient, { color: colors.textSecondary }]}>
              {m.recipient} • {m.detail}
            </Text>

            {m.status.startsWith("Failed") && (
              <TouchableOpacity
                onPress={() =>
                  Alert.alert("Fallback Sent", `Re-sent alert to ${m.recipient} via Email/FCM.`)
                }
                style={styles.retryBtn}
              >
                <Text style={styles.retryText}>Trigger Fallback Notification</Text>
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
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  msgId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  event: { fontSize: 15, fontWeight: "800", marginTop: 6 },
  recipient: { fontSize: 12, marginTop: 4 },
  retryBtn: {
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  retryText: { color: "#F2C44D", fontSize: 12, fontWeight: "700" },
});
