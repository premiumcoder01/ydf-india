import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const MOBILIZERS = [
  {
    id: "MOB-2026-018",
    name: "Rakesh Kumar",
    district: "Jaipur, Rajasthan",
    studentsCount: 42,
    kycStatus: "KYC Pending",
    phone: "+91 98XXX-XX210",
  },
  {
    id: "MOB-2026-015",
    name: "Sunita Devi",
    district: "Lucknow, Uttar Pradesh",
    studentsCount: 38,
    kycStatus: "KYC Pending",
    phone: "+91 97XXX-XX841",
  },
  {
    id: "MOB-2026-011",
    name: "Vikram Patel",
    district: "Udaipur, Rajasthan",
    studentsCount: 64,
    kycStatus: "Verified",
    phone: "+91 94XXX-XX109",
  },
];

export default function FieldOutreachMobilizersScreen() {
  const { isDark, colors } = useTheme();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MOBILIZERS;
    return MOBILIZERS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
    );
  }, [search]);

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
        title="Mobilizer Network"
        subtitle="Field mobilizers, KYC status & student load"
      />

      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: isDark ? colors.card : "#fff",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.08)",
            },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search mobilizer or district..."
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filtered.map((mob) => {
          const verified = mob.kycStatus === "Verified";
          return (
            <View
              key={mob.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.mobId, { color: colors.primary }]}>{mob.id}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: verified ? "#D1FAE5" : "#FEF3C7" },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: verified ? "#047857" : "#B45309" },
                    ]}
                  >
                    {mob.kycStatus}
                  </Text>
                </View>
              </View>

              <Text style={[styles.name, { color: colors.text }]}>{mob.name}</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                {mob.district} • {mob.phone}
              </Text>

              <View style={styles.footerRow}>
                <Text style={[styles.countText, { color: colors.text }]}>
                  Assigned Students: <Text style={{ fontWeight: "800" }}>{mob.studentsCount}</Text>
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      "Outreach Coordination",
                      `Follow-up notification sent to ${mob.name}.`
                    )
                  }
                  style={styles.pingBtn}
                >
                  <Text style={styles.pingText}>Notify Mobilizer</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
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
  mobId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  name: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  sub: { fontSize: 12, marginTop: 2 },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  countText: { fontSize: 13 },
  pingBtn: {
    backgroundColor: "#333",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pingText: { color: "#F2C44D", fontSize: 12, fontWeight: "700" },
});
