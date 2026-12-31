import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type StageState = "completed" | "current" | "pending" | "rejected";

export interface TimelineStage {
  id: number;
  title: string;
  shortTitle: string;
  owner: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  state: StageState;
  timestamp?: string;
}

interface FiveStageStatusTrackerProps {
  status?: string;
  step?: string;
  progressPercent?: number;
  submittedDate?: string;
  updatedDate?: string;
  compact?: boolean;
}

const BASE_STAGES: Omit<TimelineStage, "state" | "timestamp">[] = [
  {
    id: 1,
    title: "Submission & KYC",
    shortTitle: "Submission",
    owner: "Student / Mobilizer",
    description: "Application submitted with DigiLocker / Aadhaar KYC and profile details.",
    icon: "document-text-outline",
  },
  {
    id: 2,
    title: "Eligibility & Docs",
    shortTitle: "Eligibility",
    owner: "Back Office Operations",
    description: "Income, academic eligibility check, duplicate screening & document verification.",
    icon: "shield-checkmark-outline",
  },
  {
    id: 3,
    title: "Interview & Scoring",
    shortTitle: "Interview",
    owner: "Reviewer / Panel",
    description: "Reviewer assessment, interview scheduling and weighted rubric scoring.",
    icon: "videocam-outline",
  },
  {
    id: 4,
    title: "M&E / Program Lead",
    shortTitle: "M&E Lead",
    owner: "M&E / Program Lead",
    description: "Merit list calibration, quality audit and final cohort recommendation.",
    icon: "ribbon-outline",
  },
  {
    id: 5,
    title: "Donor / Finance",
    shortTitle: "Finance",
    owner: "Donor & Finance Team",
    description: "Final donor sign-off, ₹1 penny-drop bank check and installment disbursement.",
    icon: "wallet-outline",
  },
];

export function resolveActiveStageIndex(
  status?: string,
  step?: string,
  progressPercent?: number
): { activeIndex: number; isRejected: boolean; isFullyComplete: boolean } {
  const s = (status || "").toLowerCase().trim();
  const st = (step || "").toLowerCase().trim();
  const combined = `${s} ${st}`;

  const isRejected =
    s === "rejected" || s === "declined" || combined.includes("reject");

  if (
    combined.includes("disburs") ||
    combined.includes("claimed") ||
    combined.includes("paid") ||
    combined.includes("completed") ||
    s === "awarded"
  ) {
    return { activeIndex: 4, isRejected: false, isFullyComplete: true };
  }

  if (
    s === "approved" ||
    combined.includes("finance") ||
    combined.includes("donor") ||
    combined.includes("penny") ||
    combined.includes("sanction")
  ) {
    return { activeIndex: 4, isRejected: false, isFullyComplete: s === "approved" };
  }

  if (
    combined.includes("m&e") ||
    combined.includes("program") ||
    combined.includes("lead") ||
    combined.includes("committee") ||
    combined.includes("merit")
  ) {
    return { activeIndex: 3, isRejected, isFullyComplete: false };
  }

  if (
    combined.includes("interview") ||
    combined.includes("score") ||
    combined.includes("scoring") ||
    combined.includes("shortlist") ||
    combined.includes("panel")
  ) {
    return { activeIndex: 2, isRejected, isFullyComplete: false };
  }

  if (
    s === "under_review" ||
    s === "review" ||
    combined.includes("eligib") ||
    combined.includes("doc") ||
    combined.includes("verif") ||
    combined.includes("screen")
  ) {
    return { activeIndex: 1, isRejected, isFullyComplete: false };
  }

  if (typeof progressPercent === "number" && progressPercent > 0) {
    if (progressPercent >= 95) return { activeIndex: 4, isRejected, isFullyComplete: true };
    if (progressPercent >= 75) return { activeIndex: 3, isRejected, isFullyComplete: false };
    if (progressPercent >= 50) return { activeIndex: 2, isRejected, isFullyComplete: false };
    if (progressPercent >= 25) return { activeIndex: 1, isRejected, isFullyComplete: false };
  }

  // Default for newly submitted / applied applications: Stage 1 done, Stage 2 in progress
  if (s === "submitted" || s === "applied" || s === "new" || s === "pending") {
    return { activeIndex: 1, isRejected: false, isFullyComplete: false };
  }

  return { activeIndex: 0, isRejected, isFullyComplete: false };
}

export const FiveStageStatusTracker: React.FC<FiveStageStatusTrackerProps> = ({
  status,
  step,
  progressPercent,
  submittedDate,
  updatedDate,
  compact = false,
}) => {
  const { isDark, colors } = useTheme();
  const [expandedStageId, setExpandedStageId] = useState<number | null>(null);

  const { stages, activeStage, completedCount, percent } = useMemo(() => {
    const { activeIndex, isRejected, isFullyComplete } = resolveActiveStageIndex(
      status,
      step,
      progressPercent
    );

    const mapped: TimelineStage[] = BASE_STAGES.map((stage, idx) => {
      let state: StageState = "pending";
      if (isFullyComplete) {
        state = "completed";
      } else if (idx < activeIndex) {
        state = "completed";
      } else if (idx === activeIndex) {
        state = isRejected ? "rejected" : "current";
      } else {
        state = "pending";
      }

      let timestamp: string | undefined;
      if (idx === 0 && submittedDate && submittedDate !== "N/A") {
        timestamp = submittedDate;
      } else if (idx === activeIndex && updatedDate && updatedDate !== "N/A") {
        timestamp = updatedDate;
      }

      return { ...stage, state, timestamp };
    });

    const doneCount = mapped.filter((s) => s.state === "completed").length;
    const computedPercent = isFullyComplete
      ? 100
      : Math.min(95, Math.max(20, Math.round(((doneCount + 0.5) / BASE_STAGES.length) * 100)));

    return {
      stages: mapped,
      activeStage: mapped[activeIndex] || mapped[0],
      completedCount: doneCount,
      percent: computedPercent,
    };
  }, [status, step, progressPercent, submittedDate, updatedDate]);

  const goldAccent = "#F2C44D";
  const greenColor = "#16A34A";
  const redColor = "#DC2626";
  const mutedLine = isDark ? "#2E2E2E" : "#E5E7EB";
  const mutedNodeBg = isDark ? "#252525" : "#F3F4F6";

  const getNodeColors = (state: StageState) => {
    switch (state) {
      case "completed":
        return { bg: greenColor, border: greenColor, icon: "#FFFFFF", badgeBg: "#16A34A1A", badgeText: greenColor };
      case "current":
        return {
          bg: colors.primary,
          border: goldAccent,
          icon: "#FFFFFF",
          badgeBg: isDark ? "#F2C44D24" : "#FEF3C7",
          badgeText: isDark ? "#F2C44D" : "#B45309",
        };
      case "rejected":
        return { bg: redColor, border: redColor, icon: "#FFFFFF", badgeBg: "#DC26261A", badgeText: redColor };
      default:
        return {
          bg: mutedNodeBg,
          border: mutedLine,
          icon: colors.textSecondary,
          badgeBg: isDark ? "#262626" : "#F3F4F6",
          badgeText: colors.textSecondary,
        };
    }
  };

  if (compact) {
    return (
      <View
        style={[
          styles.compactContainer,
          {
            backgroundColor: isDark ? "#191919" : "#FAFAFA",
            borderColor: isDark ? "#2C2C2C" : "#EFEFEF",
          },
        ]}
      >
        <View style={styles.compactHeader}>
          <View style={styles.compactStageLabelRow}>
            <View
              style={[
                styles.liveDot,
                {
                  backgroundColor:
                    activeStage.state === "rejected"
                      ? redColor
                      : activeStage.state === "completed"
                      ? greenColor
                      : "#D97706",
                },
              ]}
            />
            <Text style={[styles.compactStageText, { color: colors.text }]} numberOfLines={1}>
              Stage {activeStage.id}/5 • {activeStage.title}
            </Text>
          </View>
          <Text style={[styles.compactPercent, { color: colors.primary }]}>{percent}%</Text>
        </View>

        <View style={styles.compactTrackRow}>
          {stages.map((stage, idx) => {
            const nodeColors = getNodeColors(stage.state);
            const isLast = idx === stages.length - 1;
            const connectorActive = stage.state === "completed";

            return (
              <React.Fragment key={stage.id}>
                <View style={styles.compactNodeWrap}>
                  <View
                    style={[
                      styles.compactDot,
                      {
                        backgroundColor: nodeColors.bg,
                        borderColor: nodeColors.border,
                        borderWidth: stage.state === "current" ? 2 : 1,
                      },
                    ]}
                  >
                    {stage.state === "completed" ? (
                      <Ionicons name="checkmark" size={10} color="#fff" />
                    ) : stage.state === "rejected" ? (
                      <Ionicons name="close" size={10} color="#fff" />
                    ) : (
                      <Text
                        style={[
                          styles.compactDotNumber,
                          { color: stage.state === "current" ? "#fff" : colors.textSecondary },
                        ]}
                      >
                        {stage.id}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.compactShortLabel,
                      {
                        color:
                          stage.state === "current" || stage.state === "completed"
                            ? colors.text
                            : colors.textSecondary,
                        fontWeight: stage.state === "current" ? "700" : "500",
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {stage.shortTitle}
                  </Text>
                </View>

                {!isLast && (
                  <View
                    style={[
                      styles.compactConnector,
                      { backgroundColor: connectorActive ? greenColor : mutedLine },
                    ]}
                  />
                )}
              </React.Fragment>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isDark ? "#333333" : "#E5E7EB",
        },
      ]}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.headerIconBox,
              { backgroundColor: isDark ? "#F2C44D22" : "#FEF3C7" },
            ]}
          >
            <Ionicons name="git-network-outline" size={18} color={isDark ? goldAccent : "#B45309"} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              5-Stage Live Status Timeline
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Stage {activeStage.id} of 5 • {completedCount}/5 Completed
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.livePill,
            {
              backgroundColor:
                activeStage.state === "rejected"
                  ? "#DC26261A"
                  : activeStage.state === "completed"
                  ? "#16A34A1A"
                  : isDark
                  ? "#F2C44D22"
                  : "#FEF3C7",
            },
          ]}
        >
          <View
            style={[
              styles.liveDot,
              {
                backgroundColor:
                  activeStage.state === "rejected"
                    ? redColor
                    : activeStage.state === "completed"
                    ? greenColor
                    : "#D97706",
              },
            ]}
          />
          <Text
            style={[
              styles.livePillText,
              {
                color:
                  activeStage.state === "rejected"
                    ? redColor
                    : activeStage.state === "completed"
                    ? greenColor
                    : isDark
                    ? goldAccent
                    : "#B45309",
              },
            ]}
          >
            {activeStage.state === "completed"
              ? "DONE"
              : activeStage.state === "rejected"
              ? "CLOSED"
              : "LIVE"}
          </Text>
        </View>
      </View>

      {/* Mini Progress Bar */}
      <View style={styles.progressSection}>
        <View style={[styles.progressTrack, { backgroundColor: mutedLine }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percent}%`,
                backgroundColor:
                  activeStage.state === "rejected"
                    ? redColor
                    : activeStage.state === "completed"
                    ? greenColor
                    : colors.primary,
              },
            ]}
          />
        </View>
        <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>{percent}%</Text>
      </View>

      {/* Vertical 5-Stage Timeline */}
      <View style={styles.timelineList}>
        {stages.map((stage, idx) => {
          const isLast = idx === stages.length - 1;
          const nodeColors = getNodeColors(stage.state);
          const isExpanded = expandedStageId === stage.id || stage.state === "current";
          const stateLabel =
            stage.state === "completed"
              ? "Completed"
              : stage.state === "current"
              ? "In Progress"
              : stage.state === "rejected"
              ? "Closed"
              : "Upcoming";

          return (
            <TouchableOpacity
              key={stage.id}
              activeOpacity={0.75}
              onPress={() =>
                setExpandedStageId((prev) => (prev === stage.id ? null : stage.id))
              }
              style={styles.stageRow}
            >
              {/* Left Rail */}
              <View style={styles.railColumn}>
                <View
                  style={[
                    styles.stageNode,
                    {
                      backgroundColor: nodeColors.bg,
                      borderColor: nodeColors.border,
                      borderWidth: stage.state === "current" ? 2.5 : 1.5,
                    },
                  ]}
                >
                  {stage.state === "completed" ? (
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  ) : stage.state === "rejected" ? (
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  ) : (
                    <Ionicons name={stage.icon} size={14} color={nodeColors.icon} />
                  )}
                </View>

                {!isLast && (
                  <View
                    style={[
                      styles.verticalLine,
                      {
                        backgroundColor:
                          stage.state === "completed" ? greenColor : mutedLine,
                      },
                    ]}
                  />
                )}
              </View>

              {/* Right Content */}
              <View
                style={[
                  styles.stageContent,
                  !isLast && styles.stageContentSpacing,
                  stage.state === "current" && {
                    backgroundColor: isDark ? "#26231A" : "#FFFBEB",
                    borderColor: isDark ? "#F2C44D44" : "#FDE68A",
                    borderWidth: 1,
                    borderRadius: 12,
                    padding: 10,
                  },
                ]}
              >
                <View style={styles.stageTopRow}>
                  <Text
                    style={[
                      styles.stageTitle,
                      {
                        color:
                          stage.state === "pending" ? colors.textSecondary : colors.text,
                      },
                    ]}
                  >
                    {stage.id}. {stage.title}
                  </Text>

                  <View
                    style={[
                      styles.stateBadge,
                      { backgroundColor: nodeColors.badgeBg },
                    ]}
                  >
                    <Text style={[styles.stateBadgeText, { color: nodeColors.badgeText }]}>
                      {stateLabel}
                    </Text>
                  </View>
                </View>

                <View style={styles.stageMetaRow}>
                  <Ionicons
                    name="person-circle-outline"
                    size={13}
                    color={colors.textSecondary}
                  />
                  <Text style={[styles.stageOwner, { color: colors.textSecondary }]}>
                    {stage.owner}
                  </Text>
                  {stage.timestamp && (
                    <Text style={[styles.stageDate, { color: colors.textSecondary }]}>
                      • {stage.timestamp}
                    </Text>
                  )}
                </View>

                {isExpanded && (
                  <Text style={[styles.stageDescription, { color: colors.textSecondary }]}>
                    {stage.description}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  livePillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  progressSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    marginBottom: 16,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: "700",
    minWidth: 34,
    textAlign: "right",
  },
  timelineList: {
    marginTop: 2,
  },
  stageRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  railColumn: {
    width: 30,
    alignItems: "center",
    marginRight: 10,
  },
  stageNode: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  verticalLine: {
    width: 2,
    flex: 1,
    minHeight: 22,
    marginVertical: 2,
    borderRadius: 1,
  },
  stageContent: {
    flex: 1,
    paddingTop: 2,
  },
  stageContentSpacing: {
    marginBottom: 14,
  },
  stageTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stageTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    flex: 1,
  },
  stateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  stateBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  stageMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    flexWrap: "wrap",
  },
  stageOwner: {
    fontSize: 11.5,
    fontWeight: "500",
  },
  stageDate: {
    fontSize: 11,
  },
  stageDescription: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },

  // Compact mode (for My Applications cards)
  compactContainer: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginTop: 10,
    marginBottom: 8,
  },
  compactHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    gap: 8,
  },
  compactStageLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  compactStageText: {
    fontSize: 11.5,
    fontWeight: "700",
    flex: 1,
  },
  compactPercent: {
    fontSize: 11,
    fontWeight: "800",
  },
  compactTrackRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  compactNodeWrap: {
    alignItems: "center",
    width: 46,
  },
  compactDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  compactDotNumber: {
    fontSize: 9.5,
    fontWeight: "800",
  },
  compactShortLabel: {
    fontSize: 9,
    marginTop: 4,
    textAlign: "center",
  },
  compactConnector: {
    flex: 1,
    height: 2,
    marginTop: 8,
    borderRadius: 1,
  },
});

export default FiveStageStatusTracker;
