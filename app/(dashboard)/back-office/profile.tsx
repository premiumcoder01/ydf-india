import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const PERMISSIONS = [
  { label: "View Applications & Masked PII", granted: true },
  { label: "Approve / Reject Document Verification (3/3)", granted: true },
  { label: "Eligibility Rule Override (Audit Required)", granted: true },
  { label: "Verify Student Mobilizer KYC", granted: true },
  { label: "Bulk CSV Intake & Exception Export", granted: true },
  { label: "Export Reports (Excel / CSV / PDF)", granted: true },
];

export default function BackOfficeProfileScreen() {
  const { isDark, colors, toggleTheme } = useTheme();

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Return to Sign In screen?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => router.replace("/(auth)/sign-in"),
      },
    ]);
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
        title="Profile & Permissions"
        subtitle="Back Office Operations account & RBAC scope"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          <LinearGradient
            colors={["#F2C44D", "#D97706"]}
            style={styles.avatarCircle}
          >
            <Text style={styles.avatarText}>BO</Text>
          </LinearGradient>

          <Text style={[styles.name, { color: colors.text }]}>
            Back Office Operations
          </Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>
            operations@ydfindia.org
          </Text>

          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#333" />
            <Text style={styles.roleBadgeText}>
              ROLE: BACK OFFICE OPERATIONS
            </Text>
          </View>

          <View
            style={[
              styles.metaGrid,
              { borderTopColor: isDark ? colors.border : "#F1F5F9" },
            ]}
          >
            <View style={styles.metaItem}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                Access Scope
              </Text>
              <Text style={[styles.metaValue, { color: colors.text }]}>
                All Active Schemes
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                PII Policy
              </Text>
              <Text style={[styles.metaValue, { color: "#10B981" }]}>
                Aadhaar / PAN Masked
              </Text>
            </View>
          </View>
        </View>

        {/* Role Permissions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Assigned Permissions (RBAC)
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          {PERMISSIONS.map((perm, idx) => (
            <View
              key={perm.label}
              style={[
                styles.permRow,
                idx < PERMISSIONS.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: isDark ? colors.border : "#F1F5F9",
                },
              ]}
            >
              <Ionicons name="checkmark-circle" size={18} color="#10B981" />
              <Text style={[styles.permText, { color: colors.text }]}>
                {perm.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Preferences & Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Preferences & Quick Links
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          <View
            style={[
              styles.settingRow,
              {
                borderBottomWidth: 1,
                borderBottomColor: isDark ? colors.border : "#F1F5F9",
              },
            ]}
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name={isDark ? "moon" : "sunny"}
                size={20}
                color={colors.primary}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: "#D1D5DB", true: "#6366F1" }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(dashboard)/back-office/reports" as any)}
            style={styles.settingRow}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                View Audit History & Exports
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSignOut}
          style={styles.signOutBtn}
        >
          <Ionicons name="log-out-outline" size={18} color="#fff" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  profileCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  avatarCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: "800",
    color: "#333",
  },
  name: { fontSize: 20, fontWeight: "800" },
  email: { fontSize: 13, marginTop: 2 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F2C44D",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#333",
    letterSpacing: 0.5,
  },
  metaGrid: {
    flexDirection: "row",
    width: "100%",
    borderTopWidth: 1,
    marginTop: 16,
    paddingTop: 14,
  },
  metaItem: { flex: 1, alignItems: "center" },
  metaLabel: { fontSize: 11, fontWeight: "600" },
  metaValue: { fontSize: 13, fontWeight: "800", marginTop: 3 },
  sectionTitle: { fontSize: 16, fontWeight: "800", marginTop: 4 },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  permRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
  },
  permText: { fontSize: 13, fontWeight: "600", flex: 1 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  settingLabel: { fontSize: 14, fontWeight: "600" },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#EF4444",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 6,
  },
  signOutText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
