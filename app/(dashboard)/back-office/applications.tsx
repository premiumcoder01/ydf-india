import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type ApplicationRecord = {
  id: string;
  student: string;
  scheme: string;
  stage: string;
  stageName: string;
  maskedAadhaar: string;
  maskedPan: string;
  eligibility: "Passed" | "Flagged" | "Failed";
  aiScore: number;
  aiNote: string;
  status: string;
};

const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: "APP-2026-1042",
    student: "Aarav Sharma",
    scheme: "PRIF Scholarship Program 2026",
    stage: "2",
    stageName: "Eligibility & Docs",
    maskedAadhaar: "XXXX-XXXX-4821",
    maskedPan: "XXXXX9214K",
    eligibility: "Flagged",
    aiScore: 86,
    aiNote: "Income certificate matches; 12th marksheet needs manual check (3/3).",
    status: "Pending Verification",
  },
  {
    id: "APP-2026-1039",
    student: "Priya Verma",
    scheme: "Pehchaan Scholarship 2026",
    stage: "1",
    stageName: "Submission & KYC",
    maskedAadhaar: "XXXX-XXXX-7730",
    maskedPan: "XXXXX3108M",
    eligibility: "Passed",
    aiScore: 92,
    aiNote: "Possible cross-scheme application detected; all KYC fields complete.",
    status: "Submitted",
  },
  {
    id: "APP-2026-1035",
    student: "Rohit Meena",
    scheme: "BGM Scholarship Program 2025",
    stage: "3",
    stageName: "Interview & Scoring",
    maskedAadhaar: "XXXX-XXXX-1904",
    maskedPan: "XXXXX6642P",
    eligibility: "Passed",
    aiScore: 89,
    aiNote: "Eligible under state & income rules; ready for interview slot.",
    status: "Interview Scheduled",
  },
  {
    id: "APP-2026-1028",
    student: "Neha Gupta",
    scheme: "PRIF Scholarship Program 2026",
    stage: "2",
    stageName: "Eligibility & Docs",
    maskedAadhaar: "XXXX-XXXX-5512",
    maskedPan: "XXXXX1180R",
    eligibility: "Failed",
    aiScore: 61,
    aiNote: "Family income exceeds scheme cap by ₹12,000; eligible for override review.",
    status: "Rule Blocked",
  },
];

const STAGES = [
  { id: "ALL", label: "All Stages" },
  { id: "1", label: "1. Submission" },
  { id: "2", label: "2. Eligibility & Docs" },
  { id: "3", label: "3. Interview" },
  { id: "4", label: "4. M&E Lead" },
  { id: "5", label: "5. Donor / Finance" },
];

export default function BackOfficeApplicationsScreen() {
  const { isDark, colors } = useTheme();
  const params = useLocalSearchParams<{ stage?: string }>();
  const [selectedStage, setSelectedStage] = useState(params.stage || "ALL");
  const [search, setSearch] = useState("");
  const [apps, setApps] = useState<ApplicationRecord[]>(INITIAL_APPLICATIONS);

  const [actionModal, setActionModal] = useState<{
    visible: boolean;
    type: "override" | "return";
    app: ApplicationRecord | null;
  }>({ visible: false, type: "override", app: null });
  const [reason, setReason] = useState("");

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      const matchStage = selectedStage === "ALL" || a.stage === selectedStage;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        a.student.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.scheme.toLowerCase().includes(q);
      return matchStage && matchQuery;
    });
  }, [apps, selectedStage, search]);

  const submitAction = () => {
    if (!reason.trim()) {
      Alert.alert("Reason Required", "A mandatory reason is required for the audit trail.");
      return;
    }
    if (!actionModal.app) return;

    const targetId = actionModal.app.id;
    setApps((prev) =>
      prev.map((item) => {
        if (item.id !== targetId) return item;
        if (actionModal.type === "override") {
          return { ...item, eligibility: "Passed", status: "Overridden (Audited)" };
        }
        return { ...item, status: "Returned to Applicant" };
      })
    );

    setActionModal({ visible: false, type: "override", app: null });
    setReason("");
    Alert.alert("Recorded", "Action saved with reason in the audit log.");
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
        title="Application Queue"
        subtitle="5-stage triage, eligibility overrides & masked PII"
      />

      {/* Search */}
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
            placeholder="Search ID, student or scheme..."
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      </View>

      {/* Stage Filter Pills */}
      <View style={{ height: 46 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STAGES.map((st) => {
            const active = selectedStage === st.id;
            return (
              <TouchableOpacity
                key={st.id}
                onPress={() => setSelectedStage(st.id)}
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
                  {st.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {filtered.map((app) => {
          const eligColor =
            app.eligibility === "Passed"
              ? "#10B981"
              : app.eligibility === "Flagged"
              ? "#F59E0B"
              : "#EF4444";

          return (
            <View
              key={app.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={styles.cardTop}>
                <Text style={[styles.appId, { color: colors.primary }]}>{app.id}</Text>
                <View style={[styles.badge, { backgroundColor: `${eligColor}18` }]}>
                  <Text style={[styles.badgeText, { color: eligColor }]}>
                    Rules: {app.eligibility}
                  </Text>
                </View>
              </View>

              <Text style={[styles.studentName, { color: colors.text }]}>{app.student}</Text>
              <Text style={[styles.schemeName, { color: colors.textSecondary }]}>{app.scheme}</Text>

              <View style={styles.metaRow}>
                <View style={styles.metaChip}>
                  <Ionicons name="git-branch-outline" size={13} color={colors.textSecondary} />
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                    Stage {app.stage}: {app.stageName}
                  </Text>
                </View>
                <View style={styles.metaChip}>
                  <Ionicons name="sparkles-outline" size={13} color="#6366F1" />
                  <Text style={[styles.metaText, { color: "#6366F1", fontWeight: "700" }]}>
                    AI Score {app.aiScore}%
                  </Text>
                </View>
              </View>

              {/* Masked PII */}
              <View
                style={[
                  styles.piiBox,
                  { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F9FAFB" },
                ]}
              >
                <Ionicons name="lock-closed-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.piiText, { color: colors.textSecondary }]}>
                  Aadhaar: {app.maskedAadhaar}  •  PAN: {app.maskedPan}
                </Text>
              </View>

              <Text style={[styles.aiNote, { color: colors.textSecondary }]}>{app.aiNote}</Text>

              <View style={styles.statusRow}>
                <Text style={[styles.statusLabel, { color: colors.text }]}>
                  Status: <Text style={{ fontWeight: "700" }}>{app.status}</Text>
                </Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  onPress={() =>
                    setActionModal({ visible: true, type: "return", app })
                  }
                  style={[styles.btnOutline, { borderColor: "#F59E0B" }]}
                >
                  <Text style={[styles.btnOutlineText, { color: "#D97706" }]}>
                    Return / Docs
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    setActionModal({ visible: true, type: "override", app })
                  }
                  style={[styles.btnOutline, { borderColor: colors.primary }]}
                >
                  <Text style={[styles.btnOutlineText, { color: colors.primary }]}>
                    Override Rule
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    Alert.alert("Stage Advanced", `${app.id} moved to next review stage.`)
                  }
                  style={styles.btnSolid}
                >
                  <Text style={styles.btnSolidText}>Advance</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Mandatory Reason Modal */}
      <Modal visible={actionModal.visible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? colors.card : "#fff" },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {actionModal.type === "override"
                ? "Eligibility Override (Audit Required)"
                : "Return Application to Applicant"}
            </Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              {actionModal.app?.id} — {actionModal.app?.student}
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="Enter mandatory reason for audit log..."
              placeholderTextColor={colors.textSecondary}
              multiline
              style={[
                styles.reasonInput,
                {
                  color: colors.text,
                  borderColor: isDark ? colors.border : "#E5E7EB",
                  backgroundColor: isDark ? colors.inputBg : "#F9FAFB",
                },
              ]}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => {
                  setActionModal({ visible: false, type: "override", app: null });
                  setReason("");
                }}
                style={styles.modalCancel}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitAction} style={styles.modalSubmit}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>Confirm & Log</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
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
  filterRow: { paddingHorizontal: 16, alignItems: "center", gap: 8 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: "700" },
  listContent: { padding: 16, gap: 14, paddingBottom: 40 },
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
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  appId: { fontSize: 12, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  studentName: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  schemeName: { fontSize: 13, marginTop: 2 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 10 },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12 },
  piiBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  piiText: { fontSize: 12, fontWeight: "600" },
  aiNote: { fontSize: 12, marginTop: 8, lineHeight: 17 },
  statusRow: { marginTop: 10 },
  statusLabel: { fontSize: 12 },
  actionsRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  btnOutlineText: { fontSize: 12, fontWeight: "700" },
  btnSolid: {
    flex: 1,
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  btnSolidText: { fontSize: 12, fontWeight: "700", color: "#F2C44D" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: { borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: "800" },
  modalSub: { fontSize: 13, marginTop: 4, marginBottom: 12 },
  reasonInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 90,
    textAlignVertical: "top",
    fontSize: 14,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
  },
  modalCancel: { paddingHorizontal: 14, paddingVertical: 10 },
  modalSubmit: {
    backgroundColor: "#333",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
});
