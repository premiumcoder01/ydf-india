import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const FOLLOW_UPS = [
  {
    id: "FU-501",
    student: "Aarav Sharma",
    doc: "Income Certificate",
    attempts: "2 / 3",
    deadline: "19 Dec 2026",
    channel: "WhatsApp + Push",
    status: "Follow-up Needed",
  },
  {
    id: "FU-498",
    student: "Mohit Verma",
    doc: "12th Marksheet",
    attempts: "1 / 3",
    deadline: "21 Dec 2026",
    channel: "SMS + Push",
    status: "Follow-up Needed",
  },
];

export default function FieldOutreachFollowUpsScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(FOLLOW_UPS);

  const triggerFollowUp = (id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Reminder Sent" } : i))
    );
    Alert.alert("Follow-up Sent", `Re-upload reminder triggered for ${id}.`);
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
        title="Document Follow-ups"
        subtitle="Assist re-uploads before 3-submission manual cap"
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
                <Text style={styles.badgeText}>Attempt {item.attempts}</Text>
              </View>
            </View>

            <Text style={[styles.student, { color: colors.text }]}>{item.student}</Text>
            <Text style={[styles.doc, { color: colors.textSecondary }]}>
              Pending Document: {item.doc}
            </Text>

            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                Due: {item.deadline} • Channel: {item.channel}
              </Text>
            </View>

            <Text style={[styles.statusText, { color: colors.text }]}>
              Status: <Text style={{ fontWeight: "700" }}>{item.status}</Text>
            </Text>

            <TouchableOpacity
              onPress={() => triggerFollowUp(item.id)}
              style={styles.btn}
            >
              <Ionicons name="notifications-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>Send Re-upload Reminder</Text>
            </TouchableOpacity>
          </View>
        ))}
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
  badge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#DC2626" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  doc: { fontSize: 13, marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  metaText: { fontSize: 12 },
  statusText: { fontSize: 12, marginTop: 8 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 12,
  },
  btnText: { color: "#F2C44D", fontSize: 12, fontWeight: "700" },
});
