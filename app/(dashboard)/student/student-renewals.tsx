import { AppHeader, Toast } from "@/components";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type RenewalTab = "Invitations" | "My Renewals" | "Year History";

interface RenewalInvitation {
  id: string;
  scholarshipTitle: string;
  cohort: string;
  nextYearLabel: string;
  sanctionAmount: string;
  deadline: string;
  minPercentage: number;
  requiredDocs: string[];
  invitedOn: string;
}

interface RenewalApplication {
  id: string;
  scholarshipTitle: string;
  yearLabel: string;
  initiatedBy: "Invitation" | "Student-Initiated";
  percentage: string;
  marksheetFile: string;
  bonafideFile: string;
  submittedDate: string;
  status: "Under Back Office Review" | "Approved" | "Disbursed";
  amount: string;
}

interface YearlyAwardRecord {
  yearLabel: string;
  academicYear: string;
  sanctioned: string;
  disbursed: string;
  status: "Paid" | "Renewal Open" | "Under Review";
  utr?: string;
  paidDate?: string;
  academicScore?: string;
}

interface MultiYearScholarshipTrack {
  id: string;
  scholarshipTitle: string;
  durationLabel: string;
  totalDisbursed: string;
  records: YearlyAwardRecord[];
}

const STORAGE_KEY = "ydf_student_renewals_v1";

const INITIAL_INVITATIONS: RenewalInvitation[] = [
  {
    id: "INV-2026-01",
    scholarshipTitle: "PRIF Scholarship Program Behror",
    cohort: "4-Year B.Tech Cohort",
    nextYearLabel: "Year 3 of 4 (AY 2026-27)",
    sanctionAmount: "₹40,000",
    deadline: "31 Jan 2027",
    minPercentage: 65,
    requiredDocs: ["Year 2 Consolidated Marksheet", "AY 2026-27 Fee Receipt / Bonafide"],
    invitedOn: "20 Dec 2026",
  },
  {
    id: "INV-2026-02",
    scholarshipTitle: "Pehchaan Merit Scholarship",
    cohort: "3-Year Degree Cohort",
    nextYearLabel: "Year 2 of 3 (AY 2026-27)",
    sanctionAmount: "₹25,000",
    deadline: "15 Feb 2027",
    minPercentage: 60,
    requiredDocs: ["Year 1 Marksheet", "Current Semester Bonafide"],
    invitedOn: "24 Dec 2026",
  },
];

const INITIAL_RENEWALS: RenewalApplication[] = [
  {
    id: "REN-2025-108",
    scholarshipTitle: "PRIF Scholarship Program Behror",
    yearLabel: "Year 2 of 4 (AY 2025-26)",
    initiatedBy: "Invitation",
    percentage: "84.5%",
    marksheetFile: "Sem4_Marksheet_2025.pdf",
    bonafideFile: "Bonafide_AY25_26.pdf",
    submittedDate: "10 Jan 2026",
    status: "Disbursed",
    amount: "₹35,000",
  },
];

const INITIAL_HISTORY: MultiYearScholarshipTrack[] = [
  {
    id: "TRK-PRIF",
    scholarshipTitle: "PRIF Scholarship Program Behror",
    durationLabel: "4-Year Multi-Year Track",
    totalDisbursed: "₹70,000",
    records: [
      {
        yearLabel: "Year 1",
        academicYear: "AY 2024-25",
        sanctioned: "₹35,000",
        disbursed: "₹35,000",
        status: "Paid",
        utr: "RZP202502148821",
        paidDate: "14 Feb 2025",
        academicScore: "82.0%",
      },
      {
        yearLabel: "Year 2",
        academicYear: "AY 2025-26",
        sanctioned: "₹35,000",
        disbursed: "₹35,000",
        status: "Paid",
        utr: "RZP202601194410",
        paidDate: "19 Jan 2026",
        academicScore: "84.5%",
      },
      {
        yearLabel: "Year 3",
        academicYear: "AY 2026-27",
        sanctioned: "₹40,000",
        disbursed: "₹0",
        status: "Renewal Open",
      },
    ],
  },
  {
    id: "TRK-PEH",
    scholarshipTitle: "Pehchaan Merit Scholarship",
    durationLabel: "3-Year Multi-Year Track",
    totalDisbursed: "₹25,000",
    records: [
      {
        yearLabel: "Year 1",
        academicYear: "AY 2025-26",
        sanctioned: "₹25,000",
        disbursed: "₹25,000",
        status: "Paid",
        utr: "CF202511082914",
        paidDate: "08 Nov 2025",
        academicScore: "79.2%",
      },
      {
        yearLabel: "Year 2",
        academicYear: "AY 2026-27",
        sanctioned: "₹25,000",
        disbursed: "₹0",
        status: "Renewal Open",
      },
    ],
  },
];

export default function StudentRenewalsScreen() {
  const { isDark, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<RenewalTab>("Invitations");
  const [invitations, setInvitations] = useState<RenewalInvitation[]>(INITIAL_INVITATIONS);
  const [renewals, setRenewals] = useState<RenewalApplication[]>(INITIAL_RENEWALS);
  const [historyTracks, setHistoryTracks] = useState<MultiYearScholarshipTrack[]>(INITIAL_HISTORY);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [activeInvite, setActiveInvite] = useState<RenewalInvitation | null>(null);
  const [formScholarship, setFormScholarship] = useState("");
  const [formYearLabel, setFormYearLabel] = useState("");
  const [formPercentage, setFormPercentage] = useState("");
  const [formMarksheet, setFormMarksheet] = useState("");
  const [formBonafide, setFormBonafide] = useState("");
  const [formAgreed, setFormAgreed] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success" as "success" | "error" | "info",
  });

  const goldAccent = "#F2C44D";

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.invitations)) setInvitations(parsed.invitations);
          if (Array.isArray(parsed.renewals)) setRenewals(parsed.renewals);
          if (Array.isArray(parsed.historyTracks)) setHistoryTracks(parsed.historyTracks);
        }
      } catch {
        // use defaults
      }
    })();
  }, []);

  const persistState = async (
    nextInvites: RenewalInvitation[],
    nextRenewals: RenewalApplication[],
    nextHistory: MultiYearScholarshipTrack[]
  ) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          invitations: nextInvites,
          renewals: nextRenewals,
          historyTracks: nextHistory,
        })
      );
    } catch {
      // ignore storage failure
    }
  };

  const openFromInvitation = (inv: RenewalInvitation) => {
    setActiveInvite(inv);
    setFormScholarship(inv.scholarshipTitle);
    setFormYearLabel(inv.nextYearLabel);
    setFormPercentage("");
    setFormMarksheet("");
    setFormBonafide("");
    setFormAgreed(false);
    setModalVisible(true);
  };

  const openStudentInitiated = () => {
    setActiveInvite(null);
    setFormScholarship("BGM Scholarship Program");
    setFormYearLabel("Year 2 (AY 2026-27)");
    setFormPercentage("");
    setFormMarksheet("");
    setFormBonafide("");
    setFormAgreed(false);
    setModalVisible(true);
  };

  const pickFile = async (target: "marksheet" | "bonafide") => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        multiple: false,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        const name = res.assets[0].name;
        if (target === "marksheet") setFormMarksheet(name);
        else setFormBonafide(name);
      }
    } catch {
      Alert.alert("Upload Error", "Unable to pick file. Please try again.");
    }
  };

  const handleSubmitRenewal = async () => {
    if (!formScholarship.trim() || !formYearLabel.trim()) {
      Alert.alert("Required", "Please enter scholarship name and academic year.");
      return;
    }

    const scoreNum = parseFloat(formPercentage.replace(/[^0-9.]/g, ""));
    const minReq = activeInvite?.minPercentage ?? 60;
    if (!formPercentage.trim() || Number.isNaN(scoreNum)) {
      Alert.alert("Required", "Please enter your previous year percentage / CGPA.");
      return;
    }
    if (scoreNum < minReq) {
      Alert.alert(
        "Renewal Eligibility Warning",
        `Minimum ${minReq}% is required for automatic renewal. Your entry (${scoreNum}%) is below cut-off and cannot be auto-renewed.`
      );
      return;
    }
    if (!formMarksheet || !formBonafide) {
      Alert.alert("Documents Required", "Please attach both Marksheet and Fee Receipt / Bonafide.");
      return;
    }
    if (!formAgreed) {
      Alert.alert("Declaration", "Please confirm that you are continuing in the same course/institution.");
      return;
    }

    const todayStr = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const newApp: RenewalApplication = {
      id: `REN-${Date.now().toString().slice(-5)}`,
      scholarshipTitle: formScholarship.trim(),
      yearLabel: formYearLabel.trim(),
      initiatedBy: activeInvite ? "Invitation" : "Student-Initiated",
      percentage: `${scoreNum}%`,
      marksheetFile: formMarksheet,
      bonafideFile: formBonafide,
      submittedDate: todayStr,
      status: "Under Back Office Review",
      amount: activeInvite?.sanctionAmount || "₹30,000",
    };

    const nextInvites = activeInvite
      ? invitations.filter((i) => i.id !== activeInvite.id)
      : invitations;
    const nextRenewals = [newApp, ...renewals];

    const nextHistory = historyTracks.map((track) => {
      if (track.scholarshipTitle !== newApp.scholarshipTitle) return track;
      return {
        ...track,
        records: track.records.map((rec) =>
          rec.status === "Renewal Open"
            ? { ...rec, status: "Under Review" as const, academicScore: `${scoreNum}%` }
            : rec
        ),
      };
    });

    setInvitations(nextInvites);
    setRenewals(nextRenewals);
    setHistoryTracks(nextHistory);
    await persistState(nextInvites, nextRenewals, nextHistory);

    setModalVisible(false);
    setActiveTab("My Renewals");
    setToast({
      visible: true,
      message: "Renewal application submitted for verification!",
      type: "success",
    });
  };

  const kpis = useMemo(
    () => ({
      invitations: invitations.length,
      renewals: renewals.length,
      totalDisbursed: "₹95,000",
    }),
    [invitations.length, renewals.length]
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F8F9FA" }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <LinearGradient
        colors={isDark ? ["#121212", "#1A1A1A"] : ["#FFFFFF", "#F8F9FA"]}
        style={StyleSheet.absoluteFill}
      />

      <AppHeader
        title="Renewals & Multi-Year"
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Card */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderColor: isDark ? "#333333" : "#E5E7EB",
            },
          ]}
        >
          <View style={styles.summaryTopRow}>
            <View
              style={[
                styles.summaryIconBox,
                { backgroundColor: isDark ? "#F2C44D24" : "#FEF3C7" },
              ]}
            >
              <Ionicons
                name="repeat-outline"
                size={22}
                color={isDark ? goldAccent : "#B45309"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.summaryTitle, { color: colors.text }]}>
                Multi-Year Scholarship Renewals
              </Text>
              <Text style={[styles.summarySub, { color: colors.textSecondary }]}>
                Accept renewal invitations, submit continuation docs, and track yearly disbursements.
              </Text>
            </View>
          </View>

          <View style={styles.kpiRow}>
            <View style={[styles.kpiBox, { backgroundColor: isDark ? "#262015" : "#FFFBEB" }]}>
              <Text style={[styles.kpiNum, { color: "#D97706" }]}>{kpis.invitations}</Text>
              <Text style={[styles.kpiLbl, { color: colors.textSecondary }]}>Invitations</Text>
            </View>
            <View style={[styles.kpiBox, { backgroundColor: isDark ? "#172033" : "#EFF6FF" }]}>
              <Text style={[styles.kpiNum, { color: "#2563EB" }]}>{kpis.renewals}</Text>
              <Text style={[styles.kpiLbl, { color: colors.textSecondary }]}>Renewals</Text>
            </View>
            <View style={[styles.kpiBox, { backgroundColor: isDark ? "#14291E" : "#F0FDF4" }]}>
              <Text style={[styles.kpiNum, { color: "#16A34A", fontSize: 16 }]}>{kpis.totalDisbursed}</Text>
              <Text style={[styles.kpiLbl, { color: colors.textSecondary }]}>Total Paid</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.initiateBtn, { borderColor: colors.primary }]}
            onPress={openStudentInitiated}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle-outline" size={17} color={colors.primary} />
            <Text style={[styles.initiateBtnText, { color: colors.primary }]}>
              Student-Initiated Renewal Request
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View
          style={[
            styles.tabsContainer,
            { backgroundColor: isDark ? "#1E1E1E" : "#EFEFEF" },
          ]}
        >
          {(["Invitations", "My Renewals", "Year History"] as RenewalTab[]).map((tab) => {
            const active = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tabBtn, active && { backgroundColor: colors.primary }]}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? "#FFFFFF" : colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* TAB 1: Renewal Invitations */}
        {activeTab === "Invitations" && (
          invitations.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF", borderColor: colors.border },
              ]}
            >
              <Ionicons name="checkmark-done-circle-outline" size={44} color="#16A34A" />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No pending invitations
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                You have responded to all renewal invitations. You can also start a Student-Initiated Renewal above.
              </Text>
            </View>
          ) : (
            invitations.map((inv) => (
              <View
                key={inv.id}
                style={[
                  styles.card,
                  {
                    backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                    borderColor: isDark ? "#333333" : "#E5E7EB",
                  },
                ]}
              >
                <View style={[styles.stripe, { backgroundColor: "#F59E0B" }]} />
                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <Text style={[styles.cohortText, { color: colors.textSecondary }]}>
                      {inv.cohort.toUpperCase()}
                    </Text>
                    <View
                      style={[
                        styles.pill,
                        { backgroundColor: isDark ? "#F59E0B22" : "#FEF3C7" },
                      ]}
                    >
                      <Text style={[styles.pillText, { color: isDark ? "#FCD34D" : "#B45309" }]}>
                        INVITATION OPEN
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    {inv.scholarshipTitle}
                  </Text>
                  <Text style={[styles.yearHighlight, { color: colors.primary }]}>
                    {inv.nextYearLabel} • Sanction: {inv.sanctionAmount}
                  </Text>

                  <View style={styles.metaRow}>
                    <View style={[styles.metaChip, { backgroundColor: isDark ? "#262626" : "#F3F4F6" }]}>
                      <Ionicons name="calendar-outline" size={12} color="#DC2626" />
                      <Text style={[styles.metaChipText, { color: "#DC2626" }]}>
                        Deadline: {inv.deadline}
                      </Text>
                    </View>
                    <View style={[styles.metaChip, { backgroundColor: isDark ? "#262626" : "#F3F4F6" }]}>
                      <Ionicons name="school-outline" size={12} color={colors.textSecondary} />
                      <Text style={[styles.metaChipText, { color: colors.textSecondary }]}>
                        Min {inv.minPercentage}% required
                      </Text>
                    </View>
                  </View>

                  <View style={styles.reqDocsBox}>
                    <Text style={[styles.reqLabel, { color: colors.textSecondary }]}>
                      REQUIRED CONTINUATION DOCS
                    </Text>
                    {inv.requiredDocs.map((docName) => (
                      <View key={docName} style={styles.reqDocRow}>
                        <Ionicons name="document-text-outline" size={13} color={colors.primary} />
                        <Text style={[styles.reqDocText, { color: colors.text }]}>{docName}</Text>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                    onPress={() => openFromInvitation(inv)}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="arrow-forward-circle-outline" size={17} color="#FFFFFF" />
                    <Text style={styles.primaryBtnText}>Start Renewal Application</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )
        )}

        {/* TAB 2: My Renewals */}
        {activeTab === "My Renewals" && (
          renewals.map((ren) => {
            const isPaid = ren.status === "Disbursed" || ren.status === "Approved";
            return (
              <View
                key={ren.id}
                style={[
                  styles.card,
                  {
                    backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                    borderColor: isDark ? "#333333" : "#E5E7EB",
                  },
                ]}
              >
                <View
                  style={[
                    styles.stripe,
                    { backgroundColor: isPaid ? "#16A34A" : "#2563EB" },
                  ]}
                />
                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <Text style={[styles.cohortText, { color: colors.textSecondary }]}>
                      {ren.id} • {ren.initiatedBy}
                    </Text>
                    <View
                      style={[
                        styles.pill,
                        {
                          backgroundColor: isPaid
                            ? isDark ? "#16A34A22" : "#DCFCE7"
                            : isDark ? "#3B82F622" : "#DBEAFE",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          {
                            color: isPaid
                              ? isDark ? "#4ADE80" : "#15803D"
                              : isDark ? "#93C5FD" : "#1D4ED8",
                          },
                        ]}
                      >
                        {ren.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    {ren.scholarshipTitle}
                  </Text>
                  <Text style={[styles.yearHighlight, { color: colors.primary }]}>
                    {ren.yearLabel} • {ren.amount}
                  </Text>

                  <View style={styles.metaRow}>
                    <View style={[styles.metaChip, { backgroundColor: isDark ? "#262626" : "#F3F4F6" }]}>
                      <Ionicons name="ribbon-outline" size={12} color="#16A34A" />
                      <Text style={[styles.metaChipText, { color: colors.text }]}>
                        Score: {ren.percentage}
                      </Text>
                    </View>
                    <View style={[styles.metaChip, { backgroundColor: isDark ? "#262626" : "#F3F4F6" }]}>
                      <Ionicons name="calendar-outline" size={12} color={colors.textSecondary} />
                      <Text style={[styles.metaChipText, { color: colors.textSecondary }]}>
                        Submitted {ren.submittedDate}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.attachedFilesRow}>
                    <Ionicons name="attach-outline" size={14} color={colors.textSecondary} />
                    <Text style={[styles.attachedFilesText, { color: colors.textSecondary }]} numberOfLines={1}>
                      {ren.marksheetFile} • {ren.bonafideFile}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}

        {/* TAB 3: Year-by-Year Award & Payment History */}
        {activeTab === "Year History" && (
          historyTracks.map((track) => (
            <View
              key={track.id}
              style={[
                styles.historyCard,
                {
                  backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                  borderColor: isDark ? "#333333" : "#E5E7EB",
                },
              ]}
            >
              <View style={styles.historyHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    {track.scholarshipTitle}
                  </Text>
                  <Text style={[styles.summarySub, { color: colors.textSecondary }]}>
                    {track.durationLabel}
                  </Text>
                </View>
                <View
                  style={[
                    styles.totalBadge,
                    { backgroundColor: isDark ? "#16A34A22" : "#DCFCE7" },
                  ]}
                >
                  <Text style={[styles.totalBadgeLabel, { color: isDark ? "#4ADE80" : "#15803D" }]}>
                    Paid: {track.totalDisbursed}
                  </Text>
                </View>
              </View>

              <View style={styles.yearTimeline}>
                {track.records.map((rec, idx) => {
                  const isLast = idx === track.records.length - 1;
                  const dotColor =
                    rec.status === "Paid"
                      ? "#16A34A"
                      : rec.status === "Under Review"
                      ? "#2563EB"
                      : "#F59E0B";

                  return (
                    <View key={`${track.id}-${rec.yearLabel}`} style={styles.yearRow}>
                      <View style={styles.yearRail}>
                        <View style={[styles.yearDot, { backgroundColor: dotColor }]}>
                          <Ionicons
                            name={rec.status === "Paid" ? "checkmark" : "time-outline"}
                            size={11}
                            color="#FFFFFF"
                          />
                        </View>
                        {!isLast && (
                          <View
                            style={[
                              styles.yearLine,
                              { backgroundColor: rec.status === "Paid" ? "#16A34A" : colors.border },
                            ]}
                          />
                        )}
                      </View>

                      <View
                        style={[
                          styles.yearContent,
                          {
                            backgroundColor: isDark ? "#181818" : "#F9FAFB",
                            borderColor: isDark ? "#2C2C2C" : "#E5E7EB",
                          },
                        ]}
                      >
                        <View style={styles.cardTopRow}>
                          <Text style={[styles.yearName, { color: colors.text }]}>
                            {rec.yearLabel} • {rec.academicYear}
                          </Text>
                          <Text style={[styles.yearStatus, { color: dotColor }]}>
                            {rec.status}
                          </Text>
                        </View>
                        <Text style={[styles.yearAmounts, { color: colors.textSecondary }]}>
                          Sanctioned: {rec.sanctioned}  •  Disbursed: {rec.disbursed}
                        </Text>
                        {rec.utr && (
                          <Text style={[styles.yearUtr, { color: colors.textSecondary }]}>
                            UTR: {rec.utr} ({rec.paidDate}) • GPA/Score: {rec.academicScore}
                          </Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Renewal Application Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF",
                paddingBottom: insets.bottom + 16,
              },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {activeInvite ? "Renewal Application" : "Student-Initiated Renewal"}
                </Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  {activeInvite ? `Min ${activeInvite.minPercentage}% required` : "Submit continuation details & docs"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Scholarship Name</Text>
              <TextInput
                value={formScholarship}
                onChangeText={setFormScholarship}
                editable={!activeInvite}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "#242424" : "#F9FAFB",
                    borderColor: colors.border,
                    opacity: activeInvite ? 0.75 : 1,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.text }]}>Renewal Year / Term</Text>
              <TextInput
                value={formYearLabel}
                onChangeText={setFormYearLabel}
                placeholder="e.g., Year 3 of 4 (AY 2026-27)"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "#242424" : "#F9FAFB",
                    borderColor: colors.border,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.text }]}>
                Previous Year Percentage (%)
              </Text>
              <TextInput
                value={formPercentage}
                onChangeText={setFormPercentage}
                keyboardType="decimal-pad"
                placeholder="e.g., 82.5"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "#242424" : "#F9FAFB",
                    borderColor: colors.border,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.text }]}>
                Continuation Documents
              </Text>
              <TouchableOpacity
                style={[
                  styles.uploadBox,
                  {
                    borderColor: formMarksheet ? "#16A34A" : colors.border,
                    backgroundColor: isDark ? "#242424" : "#F9FAFB",
                  },
                ]}
                onPress={() => pickFile("marksheet")}
              >
                <Ionicons
                  name={formMarksheet ? "checkmark-circle" : "cloud-upload-outline"}
                  size={20}
                  color={formMarksheet ? "#16A34A" : colors.primary}
                />
                <Text style={[styles.uploadBoxText, { color: colors.text }]} numberOfLines={1}>
                  {formMarksheet ? `Marksheet: ${formMarksheet}` : "Upload Previous Year Marksheet (PDF/Image)"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.uploadBox,
                  {
                    borderColor: formBonafide ? "#16A34A" : colors.border,
                    backgroundColor: isDark ? "#242424" : "#F9FAFB",
                  },
                ]}
                onPress={() => pickFile("bonafide")}
              >
                <Ionicons
                  name={formBonafide ? "checkmark-circle" : "cloud-upload-outline"}
                  size={20}
                  color={formBonafide ? "#16A34A" : colors.primary}
                />
                <Text style={[styles.uploadBoxText, { color: colors.text }]} numberOfLines={1}>
                  {formBonafide ? `Bonafide: ${formBonafide}` : "Upload Current Year Bonafide / Fee Receipt"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkRow}
                onPress={() => setFormAgreed((prev) => !prev)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: formAgreed ? colors.primary : colors.border,
                      backgroundColor: formAgreed ? colors.primary : "transparent",
                    },
                  ]}
                >
                  {formAgreed && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </View>
                <Text style={[styles.checkText, { color: colors.text }]}>
                  I confirm I am continuing in the enrolled course and all renewal documents are genuine.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: colors.primary, marginTop: 6 }]}
                onPress={handleSubmitRenewal}
                activeOpacity={0.85}
              >
                <Ionicons name="send-outline" size={16} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Submit Renewal Application</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 12 },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  summaryTopRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  summaryIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryTitle: { fontSize: 16, fontWeight: "700" },
  summarySub: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  kpiRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  kpiBox: { flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  kpiNum: { fontSize: 19, fontWeight: "800" },
  kpiLbl: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  initiateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  initiateBtnText: { fontSize: 13, fontWeight: "700" },
  tabsContainer: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 12,
    marginBottom: 16,
    gap: 4,
  },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: "center" },
  tabText: { fontSize: 12.5, fontWeight: "700" },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptySub: { fontSize: 12.5, textAlign: "center", lineHeight: 18 },
  card: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 14,
  },
  stripe: { width: 4 },
  cardBody: { flex: 1, padding: 14 },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 6,
  },
  cohortText: { fontSize: 10.5, fontWeight: "700", letterSpacing: 0.4 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontSize: 10, fontWeight: "800" },
  cardTitle: { fontSize: 15, fontWeight: "700" },
  yearHighlight: { fontSize: 13, fontWeight: "700", marginTop: 4, marginBottom: 8 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaChipText: { fontSize: 11, fontWeight: "600" },
  reqDocsBox: { marginBottom: 12, gap: 4 },
  reqLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.4, marginBottom: 2 },
  reqDocRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  reqDocText: { fontSize: 12 },
  attachedFilesRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  attachedFilesText: { fontSize: 11.5, flex: 1 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 11,
    borderRadius: 11,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "700" },
  historyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    marginBottom: 14,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },
  totalBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  totalBadgeLabel: { fontSize: 11.5, fontWeight: "800" },
  yearTimeline: { gap: 2 },
  yearRow: { flexDirection: "row" },
  yearRail: { width: 26, alignItems: "center", marginRight: 10 },
  yearDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  yearLine: { width: 2, flex: 1, minHeight: 24, marginVertical: 2 },
  yearContent: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  yearName: { fontSize: 13, fontWeight: "700" },
  yearStatus: { fontSize: 11, fontWeight: "800" },
  yearAmounts: { fontSize: 12, marginTop: 2 },
  yearUtr: { fontSize: 11, marginTop: 4 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    maxHeight: "88%",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: "700" },
  modalSub: { fontSize: 12, marginTop: 2 },
  modalBody: { padding: 18, paddingBottom: 28 },
  fieldLabel: { fontSize: 12.5, fontWeight: "700", marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 11 : 9,
    fontSize: 13.5,
    marginBottom: 10,
  },
  uploadBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 11,
    padding: 12,
    marginBottom: 10,
  },
  uploadBoxText: { fontSize: 12.5, fontWeight: "600", flex: 1 },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 4,
    marginBottom: 14,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkText: { fontSize: 12.5, lineHeight: 18, flex: 1 },
});
