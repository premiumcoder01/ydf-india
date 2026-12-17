import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const FIELD_STUDENTS = [
  {
    id: "STU-2026-412",
    name: "Aarav Sharma",
    district: "Jaipur",
    scheme: "PRIF Scholarship Program 2026",
    maskedAadhaar: "XXXX-XXXX-4821",
    journeyStatus: "Submitted (Stage 2)",
    mobilizer: "Rakesh Kumar",
  },
  {
    id: "STU-2026-419",
    name: "Kavita Rawat",
    district: "Udaipur",
    scheme: "Pehchaan Scholarship 2026",
    maskedAadhaar: "XXXX-XXXX-6193",
    journeyStatus: "Draft Saved (65%)",
    mobilizer: "Vikram Patel",
  },
  {
    id: "STU-2026-425",
    name: "Mohit Verma",
    district: "Lucknow",
    scheme: "BGM Scholarship Program 2025",
    maskedAadhaar: "XXXX-XXXX-2205",
    journeyStatus: "Returned for Docs",
    mobilizer: "Sunita Devi",
  },
];

export default function FieldOutreachStudentsScreen() {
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
        title="Field Student Onboarding"
        subtitle="Save/resume drafts, mobilizer-assisted & masked PII"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {FIELD_STUDENTS.map((st) => (
          <View
            key={st.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.studentId, { color: colors.primary }]}>{st.id}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{st.journeyStatus}</Text>
              </View>
            </View>

            <Text style={[styles.name, { color: colors.text }]}>{st.name}</Text>
            <Text style={[styles.scheme, { color: colors.textSecondary }]}>
              {st.scheme} • {st.district}
            </Text>

            <View
              style={[
                styles.piiBox,
                { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F9FAFB" },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.piiText, { color: colors.textSecondary }]}>
                Aadhaar: {st.maskedAadhaar}  •  Mobilizer: {st.mobilizer}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  "Assist Student",
                  `Opening outreach assistance checklist for ${st.name}.`
                )
              }
              style={styles.assistBtn}
            >
              <Text style={styles.assistText}>Send Resume / Assist Link</Text>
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
  studentId: { fontSize: 12, fontWeight: "800" },
  badge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#4F46E5" },
  name: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  scheme: { fontSize: 13, marginTop: 2 },
  piiBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  piiText: { fontSize: 12, fontWeight: "600" },
  assistBtn: {
    backgroundColor: "#F2C44D",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  assistText: { color: "#333", fontSize: 12, fontWeight: "800" },
});
