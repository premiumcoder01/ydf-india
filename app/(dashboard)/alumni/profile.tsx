import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AlumniProfileScreen() {
  const { isDark, colors, toggleTheme } = useTheme();
  const [education, setEducation] = useState("B.Tech Computer Science • MNIT Jaipur (2025)");
  const [employment, setEmployment] = useState("Software Engineer • Infosys (Bengaluru)");
  const [phone, setPhone] = useState("+91 98290-XXXXX");

  const handleSave = () => {
    Alert.alert("Profile Saved", "Your alumni education, employment & contact details were updated.");
  };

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
        title="Alumni Profile"
        subtitle="Education, employment, contact & linked student ID"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          <LinearGradient colors={["#F2C44D", "#8B5CF6"]} style={styles.avatarCircle}>
            <Text style={styles.avatarText}>AL</Text>
          </LinearGradient>

          <Text style={[styles.name, { color: colors.text }]}>Riya Sharma</Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>
            riya.alumni@ydfindia.org
          </Text>

          <View style={styles.roleBadge}>
            <Ionicons name="ribbon" size={14} color="#333" />
            <Text style={styles.roleBadgeText}>ROLE: YDF ALUMNI</Text>
          </View>

          <View
            style={[
              styles.metaGrid,
              { borderTopColor: isDark ? colors.border : "#F1F5F9" },
            ]}
          >
            <View style={styles.metaItem}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                Linked Student ID
              </Text>
              <Text style={[styles.metaValue, { color: colors.text }]}>STU-2022-0814</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                Volunteer Points
              </Text>
              <Text style={[styles.metaValue, { color: "#10B981" }]}>240 Pts</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Update Education, Employment & Contact
        </Text>
        <View
          style={[
            styles.formCard,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Education</Text>
          <TextInput
            value={education}
            onChangeText={setEducation}
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isDark ? colors.border : "#E5E7EB",
                backgroundColor: isDark ? colors.inputBg : "#F9FAFB",
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Employment</Text>
          <TextInput
            value={employment}
            onChangeText={setEmployment}
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isDark ? colors.border : "#E5E7EB",
                backgroundColor: isDark ? colors.inputBg : "#F9FAFB",
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Contact Phone</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isDark ? colors.border : "#E5E7EB",
                backgroundColor: isDark ? colors.inputBg : "#F9FAFB",
              },
            ]}
          />

          <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Profile Updates</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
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
              <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: "#D1D5DB", true: "#6366F1" }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(dashboard)/alumni/scholarship-history" as any)}
            style={styles.settingRow}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="school-outline" size={20} color={colors.primary} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                View Linked Scholarship History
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
  avatarText: { fontSize: 26, fontWeight: "800", color: "#fff" },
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
  roleBadgeText: { fontSize: 11, fontWeight: "800", color: "#333", letterSpacing: 0.5 },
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
  formCard: { borderRadius: 18, borderWidth: 1, padding: 16 },
  fieldLabel: { fontSize: 12, fontWeight: "700", marginBottom: 6, marginTop: 8 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  saveBtn: {
    backgroundColor: "#333",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 14,
  },
  saveBtnText: { color: "#F2C44D", fontSize: 13, fontWeight: "800" },
  card: { borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14 },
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
