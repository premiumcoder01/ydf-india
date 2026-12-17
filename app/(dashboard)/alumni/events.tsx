import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const EVENTS = [
  {
    id: "EVT-104",
    title: "Alumni Mentorship Kickoff Webinar",
    date: "22 Dec 2026 • 5:00 PM IST",
    mode: "Online Webinar",
    points: "+20 Pts",
    rsvped: false,
  },
  {
    id: "EVT-107",
    title: "Jaipur Scholar Career Guidance Meet",
    date: "29 Dec 2026 • 11:00 AM IST",
    mode: "In-Person (Jaipur)",
    points: "+40 Pts",
    rsvped: false,
  },
  {
    id: "EVT-099",
    title: "Tech Resume & Interview Workshop",
    date: "05 Jan 2027 • 6:00 PM IST",
    mode: "Online Webinar",
    points: "+25 Pts",
    rsvped: true,
  },
];

export default function AlumniEventsScreen() {
  const { isDark, colors } = useTheme();
  const [events, setEvents] = useState(EVENTS);

  const toggleRsvp = (id: string) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, rsvped: !e.rsvped } : e))
    );
    Alert.alert("RSVP Updated", `Your registration for ${id} has been updated.`);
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
        title="Events & Webinars Board"
        subtitle="Alumni meets, mentorship sessions & RSVPs"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {events.map((ev) => (
          <View
            key={ev.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.evId, { color: colors.primary }]}>{ev.id}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{ev.points}</Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>{ev.title}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {ev.date} • {ev.mode}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => toggleRsvp(ev.id)}
              style={[
                styles.rsvpBtn,
                { backgroundColor: ev.rsvped ? "#10B981" : "#333" },
              ]}
            >
              <Text
                style={{
                  color: ev.rsvped ? "#fff" : "#F2C44D",
                  fontSize: 12,
                  fontWeight: "800",
                }}
              >
                {ev.rsvped ? "Registered (Tap to Cancel)" : "Register / RSVP"}
              </Text>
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
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  evId: { fontSize: 12, fontWeight: "800" },
  badge: { backgroundColor: "#EDE9FE", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#6D28D9" },
  title: { fontSize: 16, fontWeight: "800", marginTop: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  metaText: { fontSize: 12 },
  rsvpBtn: { borderRadius: 10, paddingVertical: 10, alignItems: "center", marginTop: 14 },
});
