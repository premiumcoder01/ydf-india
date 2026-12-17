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

const COHORT_IMPACT = [
  { id: "c1", label: "Active Scholars", count: "412", sub: "94% retention", color: "#10B981" },
  { id: "c2", label: "Course Completion", count: "89%", sub: "2025–26 cohort", color: "#6366F1" },
  { id: "c3", label: "Renewal Rate", count: "84%", sub: "Year 2+ scholars", color: "#F59E0B" },
  { id: "c4", label: "Stage 4 Queue", count: "11", sub: "Ready for M&E", color: "#8B5CF6" },
];

const ME_MODULES = [
  {
    title: "Stage 4: M&E Approval Queue",
    subtitle: "Review interview scores, AI summaries & advance to Donor/Finance",
    icon: "checkmark-done-circle-outline" as const,
    gradient: ["#8B5CF6", "#7C3AED"] as const,
    route: "/(dashboard)/me/approvals",
    badge: "11 Pending",
  },
  {
    title: "Cohort & Impact Analytics",
    subtitle: "Educational progress, completion & bulk impact CSV uploader",
    icon: "analytics-outline" as const,
    gradient: ["#10B981", "#059669"] as const,
    route: "/(dashboard)/me/impact",
    badge: "412 Scholars",
  },
  {
    title: "Renewal & Continuation",
    subtitle: "Renew, suspend or discontinue multi-year awards",
    icon: "refresh-circle-outline" as const,
    gradient: ["#F59E0B", "#D97706"] as const,
    route: "/(dashboard)/me/renewals",
    badge: "16 Due",
  },
  {
    title: "Impact Reports & Exports",
    subtitle: "Custom KPI reports & Excel/CSV/PDF exports",
    icon: "bar-chart-outline" as const,
    gradient: ["#6366F1", "#4F46E5"] as const,
    route: "/(dashboard)/me/reports",
    badge: "Live",
  },
];

const PRIORITY_REVIEWS = [
  {
    id: "APP-2026-1035",
    title: "PRIF Scholarship Program 2026",
    detail: "Rohit Meena • Interview Score: 88/100 • AI Rank #4",
    tag: "Stage 4 Review",
    tagColor: "#8B5CF6",
    route: "/(dashboard)/me/approvals",
  },
  {
    id: "REN-2026-038",
    title: "Pehchaan Scholarship (Year 3)",
    detail: "Deepak Yadav • 84% Attendance • Enrolment Verified",
    tag: "Renewal Due",
    tagColor: "#F59E0B",
    route: "/(dashboard)/me/renewals",
  },
];

export default function MEDashboard() {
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

      {/* Header (Theme + Profile only) */}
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
              <Ionicons name="analytics" size={12} color="#333" />
              <Text style={styles.rolePillText}>M&E / PROGRAM LEAD</Text>
            </View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Impact & M&E Console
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
              onPress={() => router.push("/(dashboard)/me/profile" as any)}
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
            title="STAGE 4 QUEUE"
            value="11"
            icon="layers-outline"
            colors={["#8B5CF6", "#6D28D9"]}
            delay={50}
            onPress={() => router.push("/(dashboard)/me/approvals" as any)}
          />
          <KpiCard
            title="ACTIVE SCHOLARS"
            value="412"
            icon="school-outline"
            colors={["#10B981", "#047857"]}
            delay={100}
            onPress={() => router.push("/(dashboard)/me/impact" as any)}
          />
          <KpiCard
            title="RENEWALS DUE"
            value="16"
            icon="refresh-outline"
            colors={["#F59E0B", "#D97706"]}
            delay={150}
            onPress={() => router.push("/(dashboard)/me/renewals" as any)}
          />
          <KpiCard
            title="COMPLETION RATE"
            value="89%"
            icon="trending-up-outline"
            colors={["#6366F1", "#4338CA"]}
            delay={200}
            onPress={() => router.push("/(dashboard)/me/reports" as any)}
          />
        </View>

        {/* Cohort Impact Highlights */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Cohort Impact Snapshot
          </Text>
          <TouchableOpacity onPress={() => router.push("/(dashboard)/me/impact" as any)}>
            <Text style={[styles.sectionLink, { color: colors.primary }]}>Open Impact</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pipelineScroll}
        >
          {COHORT_IMPACT.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => router.push("/(dashboard)/me/impact" as any)}
              style={[
                styles.stageCard,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.95)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={[styles.stageBadge, { backgroundColor: `${item.color}18` }]}>
                <Text style={[styles.stageNum, { color: item.color }]}>{item.sub}</Text>
              </View>
              <Text style={[styles.stageCount, { color: colors.text }]}>{item.count}</Text>
              <Text style={[styles.stageLabel, { color: colors.textSecondary }]} numberOfLines={2}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* M&E Modules */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            M&E Modules
          </Text>
        </View>

        <View style={styles.modulesList}>
          {ME_MODULES.map((mod, idx) => (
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

        {/* Priority M&E Reviews */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Pending Program Decisions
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
          {PRIORITY_REVIEWS.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => router.push(item.route as any)}
              style={[
                styles.recentRow,
                idx < PRIORITY_REVIEWS.length - 1 && {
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
  headerTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4 },
  headerActions: { flexDirection: "row", gap: 10 },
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
    width: 142,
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
