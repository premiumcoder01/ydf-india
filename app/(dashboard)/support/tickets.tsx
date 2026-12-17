import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const TICKETS = [
  {
    id: "TKT-2026-812",
    subject: "Income Certificate 3/3 Re-upload Limit",
    requester: "Aarav Sharma",
    roleTag: "Student",
    channel: "WhatsApp",
    linkedRecord: "APP-2026-1042 • Aadhaar: XXXX-XXXX-4821",
    sensitiveNote: "Sensitive financial attachment masked by RBAC.",
    status: "Open",
  },
  {
    id: "TKT-2026-809",
    subject: "Mobilizer KYC Approval Delay",
    requester: "Rakesh Kumar",
    roleTag: "Mobilizer",
    channel: "Phone",
    linkedRecord: "MOB-2026-018 • PAN: XXXXX4412D",
    sensitiveNote: "KYC ID details masked for Support tier.",
    status: "In Progress",
  },
  {
    id: "TKT-2026-804",
    subject: "Installment 2 Payment Proof Not Visible",
    requester: "Priya Verma",
    roleTag: "Student",
    channel: "Portal",
    linkedRecord: "CLM-2026-079 • UTR: SBINR20261216",
    sensitiveNote: "Bank account masked (XXXX6712).",
    status: "Open",
  },
  {
    id: "TKT-2026-798",
    subject: "Donor Shortlist Export Request",
    requester: "PRIF Foundation",
    roleTag: "Donor",
    channel: "Email",
    linkedRecord: "SCH-PRIF-2026",
    sensitiveNote: "Standard donor inquiry.",
    status: "Resolved",
  },
];

const CHANNELS = ["All", "Portal", "WhatsApp", "Phone", "Email"];

export default function SupportTicketsScreen() {
  const { isDark, colors } = useTheme();
  const [channel, setChannel] = useState("All");
  const [tickets, setTickets] = useState(TICKETS);

  const filtered = useMemo(() => {
    if (channel === "All") return tickets;
    return tickets.filter((t) => t.channel === channel);
  }, [channel, tickets]);

  const updateStatus = (id: string, status: "Resolved" | "Escalated") => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    Alert.alert("Ticket Updated", `${id} marked as ${status}.`);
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
        title="All Support Tickets"
        subtitle="Role-based tags & sensitive content controls"
      />

      <View style={{ height: 48 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {CHANNELS.map((ch) => {
            const active = channel === ch;
            return (
              <TouchableOpacity
                key={ch}
                onPress={() => setChannel(ch)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active
                      ? "#333"
                      : isDark
                      ? colors.card
                      : "rgba(255,255,255,0.9)",
                    borderColor: active ? "#333" : isDark ? colors.border : "rgba(0,0,0,0.08)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? "#F2C44D" : colors.textSecondary },
                  ]}
                >
                  {ch}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filtered.map((t) => (
          <View
            key={t.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.tktId, { color: colors.primary }]}>
                {t.id} • {t.channel}
              </Text>
              <View style={styles.roleTag}>
                <Text style={styles.roleTagText}>{t.roleTag} Tag</Text>
              </View>
            </View>

            <Text style={[styles.subject, { color: colors.text }]}>{t.subject}</Text>
            <Text style={[styles.requester, { color: colors.textSecondary }]}>
              {t.requester} • Status: <Text style={{ fontWeight: "700", color: colors.text }}>{t.status}</Text>
            </Text>

            <View
              style={[
                styles.traceBox,
                { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.traceText, { color: colors.textSecondary }]}>
                {t.linkedRecord}
              </Text>
            </View>

            <Text style={[styles.sensitiveText, { color: colors.textSecondary }]}>
              {t.sensitiveNote}
            </Text>

            {t.status !== "Resolved" && (
              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => updateStatus(t.id, "Escalated")}
                  style={[styles.btnOutline, { borderColor: "#F59E0B" }]}
                >
                  <Text style={{ color: "#D97706", fontWeight: "700", fontSize: 12 }}>
                    Escalate
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => updateStatus(t.id, "Resolved")}
                  style={styles.btnResolve}
                >
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>
                    Mark Resolved
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterRow: { paddingHorizontal: 16, alignItems: "center", gap: 8 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 12, fontWeight: "700" },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tktId: { fontSize: 12, fontWeight: "800" },
  roleTag: { backgroundColor: "#EEF2FF", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  roleTagText: { fontSize: 11, fontWeight: "700", color: "#4F46E5" },
  subject: { fontSize: 16, fontWeight: "800", marginTop: 6 },
  requester: { fontSize: 12, marginTop: 2 },
  traceBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  traceText: { fontSize: 12, fontWeight: "600", flex: 1 },
  sensitiveText: { fontSize: 11, marginTop: 6, fontStyle: "italic" },
  actions: { flexDirection: "row", gap: 10, marginTop: 12 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  btnResolve: {
    flex: 1,
    backgroundColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
});
