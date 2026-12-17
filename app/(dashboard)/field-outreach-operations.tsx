import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { MotiView } from "moti";
import React, { useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const REGION_PIPELINE = [
  { id: "jaipur", label: "Jaipur District", count: 94, color: "#10B981" },
  { id: "lucknow", label: "Lucknow District", count: 78, color: "#6366F1" },
  { id: "udaipur", label: "Udaipur District", count: 62, color: "#F59E0B" },
  { id: "indore", label: "Indore District", count: 49, color: "#0EA5E9" },
  { id: "bhopal", label: "Bhopal District", count: 35, color: "#8B5CF6" },
];

const OUTREACH_MODULES = [
  {
    title: "Mobilizer Network & KYC",
    subtitle: "Track field mobilizers, KYC status & student assignments",
    icon: "people-outline" as const,
    gradient: ["#10B981", "#059669"] as const,
    route: "/(dashboard)/field-outreach/mobilizers",
    badge: "24 Active",
  },
  {
    title: "Field Student Onboarding",
    subtitle: "Assist student drafts, save/resume & masked PII",
    icon: "school-outline" as const,
    gradient: ["#6366F1", "#4F46E5"] as const,
    route: "/(dashboard)/field-outreach/students",
    badge: "318 Total",
  },
  {
    title: "Document Follow-ups",
    subtitle: "Pending re-uploads (before 3/3 cap) & incomplete KYC",
    icon: "document-attach-outline" as const,
    gradient: ["#F59E0B", "#D97706"] as const,
    route: "/(dashboard)/field-outreach/follow-ups",
    badge: "19 Due",
  },
  {
    title: "Bulk Field Intake (CSV)",
    subtitle: "Cohort CSV validation, preview & exception reports",
    icon: "cloud-upload-outline" as const,
    gradient: ["#0EA5E9", "#0284C7"] as const,
    route: "/(dashboard)/field-outreach/bulk-intake",
    badge: "2 Batches",
  },
  {
    title: "Outreach Reports & KPIs",
    subtitle: "District conversion metrics & Excel/CSV/PDF exports",
    icon: "bar-chart-outline" as const,
    gradient: ["#8B5CF6", "#7C3AED"] as const,
    route: "/(dashboard)/field-outreach/reports",
    badge: "Live",
  },
];

const FIELD_ALERTS = [
  {
    id: "FLD-108",
    title: "Re-upload Follow-up (Attempt 2/3)",
    detail: "Aarav Sharma • PRIF Scholarship • Income Certificate",
    tag: "Urgent",
    tagColor: "#EF4444",
    route: "/(dashboard)/field-outreach/follow-ups",
  },
  {
    id: "FLD-104",
    title: "Mobilizer KYC Submitted",
    detail: "Rakesh Kumar (Jaipur) • Awaiting Back Office approval",
    tag: "KYC Pending",
    tagColor: "#F59E0B",
    route: "/(dashboard)/field-outreach/mobilizers",
  },
];

export default function FieldOutreachOperationsDashboard() {
  const { isDark, colors, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={
          isDark
            ? ["#0D0E15", "#121320", "#1A1B2B"]
            : ["#FFFFFF", "#FFFDF7", "#F2C44D"]
        }
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header (Theme + Profile only, Sign Out inside Profile) */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 12) + 8,
            backgroundColor: isDark ? "rgba(18, 19, 32, 0.9)" : "rgba(255, 255, 255, 0.92)",
            borderBottomColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
          },
        ]}
      >
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <View style={styles.rolePill}>
              <Ionicons name="compass" size={12} color="#333" />
              <Text style={styles.rolePillText}>FIELD OUTREACH OPERATIONS</Text>
            </View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Outreach Console
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={toggleTheme}
              activeOpacity={0.75}
              style={[
                styles.iconBtn,
                { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#F3F4F6" },
              ]}
            >
              <Ionicons
                name={isDark ? "sunny-outline" : "moon-outline"}
                size={20}
                color={colors.text}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/(dashboard)/field-outreach/profile" as any)}
              activeOpacity={0.75}
              style={[styles.iconBtn, { backgroundColor: "#F2C44D" }]}
            >
              <Ionicons name="person-outline" size={20} color="#333" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* KPI 2x2 Grid */}
        <View style={styles.kpiGrid}>
          <KpiCard
            title="ACTIVE MOBILIZERS"
            value="24"
            icon="people-outline"
            colors={["#10B981", "#047857"]}
            delay={50}
            onPress={() => router.push("/(dashboard)/field-outreach/mobilizers" as any)}
          />
          <KpiCard
            title="FIELD STUDENTS"
            value="318"
            icon="school-outline"
            colors={["#6366F1", "#4338CA"]}
            delay={100}
            onPress={() => router.push("/(dashboard)/field-outreach/students" as any)}
          />
          <KpiCard
            title="DOC FOLLOW-UPS"
            value="19"
            icon="document-text-outline"
            colors={["#F59E0B", "#D97706"]}
            delay={150}
            onPress={() => router.push("/(dashboard)/field-outreach/follow-ups" as any)}
          />
          <KpiCard
            title="OUTREACH DRIVES"
            value="8"
            icon="megaphone-outline"
            colors={["#0EA5E9", "#0369A1"]}
            delay={200}
            onPress={() => router.push("/(dashboard)/field-outreach/reports" as any)}
          />
        </View>

        {/* District Pipeline */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Regional Outreach Pipeline
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(dashboard)/field-outreach/students" as any)}
          >
            <Text style={[styles.sectionLink, { color: colors.primary }]}>View All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pipelineScroll}
        >
          {REGION_PIPELINE.map((region) => (
            <TouchableOpacity
              key={region.id}
              activeOpacity={0.85}
              onPress={() => router.push("/(dashboard)/field-outreach/students" as any)}
              style={[
                styles.stageCard,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.95)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={[styles.stageBadge, { backgroundColor: `${region.color}18` }]}>
                <Text style={[styles.stageNum, { color: region.color }]}>Region</Text>
              </View>
              <Text style={[styles.stageCount, { color: colors.text }]}>{region.count}</Text>
              <Text style={[styles.stageLabel, { color: colors.textSecondary }]} numberOfLines={2}>
                {region.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Outreach Modules */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Outreach Modules
          </Text>
        </View>

        <View style={styles.modulesList}>
          {OUTREACH_MODULES.map((mod, idx) => (
            <MotiView
              key={mod.title}
              from={{ opacity: 0, translateY: 12 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ delay: 120 + idx * 50 }}
            >
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => router.push(mod.route as any)}
                style={[
                  styles.moduleCard,
                  {
                    backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.95)",
                    borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                  },
                ]}
              >
                <LinearGradient
                  colors={mod.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.moduleIconBox}
                >
                  <Ionicons name={mod.icon} size={22} color="#fff" />
                </LinearGradient>

                <View style={styles.moduleContent}>
                  <View style={styles.moduleTitleRow}>
                    <Text style={[styles.moduleTitle, { color: colors.text }]} numberOfLines={1}>
                      {mod.title}
                    </Text>
                    <View
                      style={[
                        styles.moduleBadge,
                        { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#F3F4F6" },
                      ]}
                    >
                      <Text style={[styles.moduleBadgeText, { color: colors.textSecondary }]}>
                        {mod.badge}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.moduleSubtitle, { color: colors.textSecondary }]}>
                    {mod.subtitle}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </MotiView>
          ))}
        </View>

        {/* Field Alerts */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Field Action Items
          </Text>
        </View>

        <View
          style={[
            styles.recentBox,
            {
              backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.95)",
              borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          {FIELD_ALERTS.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => router.push(item.route as any)}
              style={[
                styles.recentRow,
                idx < FIELD_ALERTS.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: isDark ? colors.border : "#F1F5F9",
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.recentId, { color: colors.textSecondary }]}>{item.id}</Text>
                <Text style={[styles.recentTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.recentStudent, { color: colors.textSecondary }]}>
                  {item.detail}
                </Text>
              </View>
              <View style={[styles.tagPill, { backgroundColor: `${item.tagColor}18` }]}>
                <Text style={[styles.tagText, { color: item.tagColor }]}>{item.tag}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function KpiCard({
  title,
  value,
  icon,
  colors,
  delay,
  onPress,
}: {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: readonly [string, string];
  delay: number;
  onPress: () => void;
}) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      style={styles.kpiWrapper}
    >
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        <LinearGradient colors={colors} style={styles.kpiCard}>
          <View style={styles.kpiTop}>
            <View style={styles.kpiIconCircle}>
              <Ionicons name={icon} size={20} color="#fff" />
            </View>
            <Text style={styles.kpiValue}>{value}</Text>
          </View>
          <Text style={styles.kpiTitle}>{title}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    backgroundColor: "#F2C44D",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 6,
  },
  rolePillText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#333",
    letterSpacing: 0.6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { paddingBottom: 40 },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingTop: 18,
    gap: 12,
  },
  kpiWrapper: { width: "48%" },
  kpiCard: {
    borderRadius: 18,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  kpiTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  kpiIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  kpiValue: { fontSize: 26, fontWeight: "800", color: "#fff" },
  kpiTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.9)",
    letterSpacing: 0.6,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  sectionLink: { fontSize: 13, fontWeight: "700" },
  pipelineScroll: { paddingHorizontal: 18, gap: 10 },
  stageCard: {
    width: 138,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  stageBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  stageNum: { fontSize: 11, fontWeight: "800" },
  stageCount: { fontSize: 22, fontWeight: "800", marginBottom: 4 },
  stageLabel: { fontSize: 12, fontWeight: "600", lineHeight: 16 },
  modulesList: { paddingHorizontal: 18, gap: 10 },
  moduleCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  moduleIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleContent: { flex: 1 },
  moduleTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  moduleTitle: { fontSize: 15, fontWeight: "700", flex: 1 },
  moduleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  moduleBadgeText: { fontSize: 11, fontWeight: "700" },
  moduleSubtitle: { fontSize: 12, marginTop: 3, lineHeight: 16 },
  recentBox: {
    marginHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  recentRow: { flexDirection: "row", alignItems: "center", padding: 14, gap: 10 },
  recentId: { fontSize: 11, fontWeight: "700" },
  recentTitle: { fontSize: 14, fontWeight: "700", marginTop: 2 },
  recentStudent: { fontSize: 12, marginTop: 2 },
  tagPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  tagText: { fontSize: 11, fontWeight: "700" },
});
