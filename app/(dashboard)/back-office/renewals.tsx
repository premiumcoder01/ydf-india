import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const RENEWAL_ITEMS = [
  {
    id: "REN-2026-041",
    student: "Ananya Verma",
    scheme: "PRIF Scholarship (Year 2 Renewal)",
    dueDate: "28 Dec 2026",
    docExpiry: "Income Certificate expires 15 Jan 2027",
    status: "Reminder Pending",
  },
  {
    id: "REN-2026-038",
    student: "Deepak Yadav",
    scheme: "Pehchaan Scholarship (Year 3 Renewal)",
    dueDate: "20 Dec 2026",
    docExpiry: "Enrolment Proof Verified",
    status: "Ready for Review",
  },
];

export default function BackOfficeRenewalsScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(RENEWAL_ITEMS);

  const sendReminder = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Reminder Sent" } : item
      )
    );
    Alert.alert("Reminder Sent", `Renewal / document expiry reminder sent for ${id}.`);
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
        title="Renewals & Doc Expiry"
        subtitle="Multi-year renewal tracking & expiry reminders"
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

            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                Deadline: {item.dueDate}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="alert-circle-outline" size={14} color="#F59E0B" />
              <Text style={[styles.metaText, { color: "#D97706" }]}>{item.docExpiry}</Text>
            </View>

            <TouchableOpacity
              onPress={() => sendReminder(item.id)}
              style={styles.actionBtn}
            >
              <Ionicons name="notifications-outline" size={16} color="#333" />
              <Text style={styles.actionText}>Send Renewal / Expiry Reminder</Text>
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
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#B45309" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  scheme: { fontSize: 13, marginTop: 2, marginBottom: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  metaText: { fontSize: 12, fontWeight: "600" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F2C44D",
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 14,
  },
  actionText: { fontSize: 12, fontWeight: "800", color: "#333" },
});
