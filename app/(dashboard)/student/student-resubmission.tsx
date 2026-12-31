import { AppHeader, Toast } from "@/components";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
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

type ResubmissionStatus = "Action Required" | "Resubmitted" | "Resolved";

interface FlaggedField {
  key: string;
  label: string;
  previousValue: string;
  newValue: string;
  placeholder: string;
}

interface FlaggedDoc {
  id: string;
  name: string;
  reason: string;
  uploadedFileName?: string;
  uploadedUri?: string;
}

interface HistoryEntry {
  version: string;
  action: string;
  actor: string;
  date: string;
  note?: string;
}

interface ReturnedApplication {
  id: string;
  applicationCode: string;
  scholarshipTitle: string;
  stageLabel: string;
  returnedBy: string;
  returnedDate: string;
  dueLabel: string;
  status: ResubmissionStatus;
  reviewerRemarks: string;
  flaggedFields: FlaggedField[];
  flaggedDocs: FlaggedDoc[];
  studentResponseNote: string;
  history: HistoryEntry[];
}

const INITIAL_RETURNS: ReturnedApplication[] = [
  {
    id: "RET-2026-01",
    applicationCode: "APP-PRIF-2026-418",
    scholarshipTitle: "PRIF Scholarship Program Behror 2026-27",
    stageLabel: "Stage 2 • Eligibility & Docs",
    returnedBy: "Back Office Operations",
    returnedDate: "26 Dec 2026",
    dueLabel: "Due in 3 days",
    status: "Action Required",
    reviewerRemarks:
      "Uploaded Family Income Certificate is blurry and issued in 2024. Please upload a clear FY 2025-26 certificate from Tehsildar/Competent Authority and confirm annual family income.",
    flaggedFields: [
      {
        key: "annual_income",
        label: "Annual Family Income (₹)",
        previousValue: "1,40,000",
        newValue: "1,40,000",
        placeholder: "Enter verified annual income",
      },
      {
        key: "guardian_occupation",
        label: "Parent / Guardian Occupation",
        previousValue: "Self Employed",
        newValue: "",
        placeholder: "e.g., Agriculture / Daily Wage / Small Shop",
      },
    ],
    flaggedDocs: [
      {
        id: "doc-income",
        name: "Income Certificate (FY 2025-26)",
        reason: "Previous upload was unreadable / expired",
      },
    ],
    studentResponseNote: "",
    history: [
      {
        version: "v1",
        action: "Application Submitted",
        actor: "Student",
        date: "08 Dec 2026",
      },
      {
        version: "v1.1",
        action: "Returned for Clarification & Re-upload",
        actor: "Back Office Operations",
        date: "26 Dec 2026",
        note: "Blurry/expired Income Certificate & guardian occupation missing.",
      },
    ],
  },
  {
    id: "RET-2026-02",
    applicationCode: "APP-PEH-2026-209",
    scholarshipTitle: "Pehchaan Scholarship Program 2026-2027",
    stageLabel: "Stage 3 • Interview & Scoring",
    returnedBy: "Reviewer Panel",
    returnedDate: "24 Dec 2026",
    dueLabel: "Due in 5 days",
    status: "Action Required",
    reviewerRemarks:
      "Before finalizing interview score, please upload your latest Semester 3 marksheet and bonafide fee structure from your college.",
    flaggedFields: [
      {
        key: "latest_percentage",
        label: "Latest Semester Percentage / CGPA",
        previousValue: "78%",
        newValue: "78%",
        placeholder: "Enter latest semester score",
      },
    ],
    flaggedDocs: [
      {
        id: "doc-marksheet",
        name: "Semester 3 Marksheet",
        reason: "Only Semester 2 marksheet was attached",
      },
      {
        id: "doc-fee",
        name: "College Bonafide / Fee Structure",
        reason: "Required to confirm tuition amount",
      },
    ],
    studentResponseNote: "",
    history: [
      {
        version: "v1",
        action: "Application Submitted",
        actor: "Student",
        date: "08 Dec 2026",
      },
      {
        version: "v1.1",
        action: "Eligibility & Docs Approved",
        actor: "Back Office Operations",
        date: "17 Dec 2026",
      },
      {
        version: "v1.2",
        action: "Returned for Additional Academic Docs",
        actor: "Reviewer Panel",
        date: "24 Dec 2026",
        note: "Semester 3 marksheet & fee structure requested.",
      },
    ],
  },
  {
    id: "RET-2026-03",
    applicationCode: "APP-BGM-2025-884",
    scholarshipTitle: "BGM SCHOLARSHIP PROGRAM 2025-2026",
    stageLabel: "Stage 2 • Eligibility & Docs",
    returnedBy: "Back Office Operations",
    returnedDate: "14 Dec 2026",
    dueLabel: "Resubmitted",
    status: "Resubmitted",
    reviewerRemarks:
      "Aadhaar address mismatch with current college hostel address. Please attach Hostel / Bonafide proof.",
    flaggedFields: [
      {
        key: "current_address",
        label: "Current Residential / Hostel Address",
        previousValue: "Behror, Alwar",
        newValue: "Room 204, Govt. Engineering Hostel, Jaipur",
        placeholder: "Enter current address",
      },
    ],
    flaggedDocs: [
      {
        id: "doc-bonafide",
        name: "Hostel / Bonafide Certificate",
        reason: "Address verification required",
        uploadedFileName: "Bonafide_Hostel_2026.pdf",
      },
    ],
    studentResponseNote:
      "Uploaded official signed hostel bonafide certificate from college registrar.",
    history: [
      {
        version: "v1",
        action: "Application Submitted",
        actor: "Student",
        date: "31 Mar 2026",
      },
      {
        version: "v1.1",
        action: "Returned for Address Proof",
        actor: "Back Office Operations",
        date: "14 Dec 2026",
      },
      {
        version: "v2",
        action: "Corrected & Resubmitted",
        actor: "Student",
        date: "16 Dec 2026",
        note: "Uploaded Hostel Bonafide PDF and updated address.",
      },
    ],
  },
];

export default function StudentResubmissionScreen() {
  const { isDark, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<ReturnedApplication[]>(INITIAL_RETURNS);
  const [activeTab, setActiveTab] = useState<"Action Required" | "Resubmitted" | "All">(
    "Action Required"
  );
  const [selectedItem, setSelectedItem] = useState<ReturnedApplication | null>(null);
  const [draftFields, setDraftFields] = useState<FlaggedField[]>([]);
  const [draftDocs, setDraftDocs] = useState<FlaggedDoc[]>([]);
  const [draftNote, setDraftNote] = useState("");
  const [modalMode, setModalMode] = useState<"edit" | "history">("edit");
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success" as "success" | "error" | "info",
  });

  const goldAccent = "#F2C44D";

  const counts = useMemo(
    () => ({
      actionRequired: items.filter((i) => i.status === "Action Required").length,
      resubmitted: items.filter((i) => i.status === "Resubmitted").length,
      resolved: items.filter((i) => i.status === "Resolved").length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === "All") return items;
    return items.filter((i) => i.status === activeTab);
  }, [items, activeTab]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ visible: true, message, type });
  };

  const openModal = (item: ReturnedApplication, mode: "edit" | "history") => {
    setSelectedItem(item);
    setModalMode(mode);
    setDraftFields(item.flaggedFields.map((f) => ({ ...f })));
    setDraftDocs(item.flaggedDocs.map((d) => ({ ...d })));
    setDraftNote(item.studentResponseNote || "");
  };

  const handleFieldChange = (key: string, value: string) => {
    setDraftFields((prev) =>
      prev.map((f) => (f.key === key ? { ...f, newValue: value } : f))
    );
  };

  const handlePickDocument = async (docId: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setDraftDocs((prev) =>
          prev.map((d) =>
            d.id === docId
              ? { ...d, uploadedFileName: asset.name, uploadedUri: asset.uri }
              : d
          )
        );
      }
    } catch {
      Alert.alert("Upload Error", "Unable to select document. Please try again.");
    }
  };

  const handlePickImage = async (docId: string) => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission Required", "Please allow gallery access to attach a photo.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const fileName = asset.fileName || `Resubmitted_${docId}_${Date.now()}.jpg`;
        setDraftDocs((prev) =>
          prev.map((d) =>
            d.id === docId
              ? { ...d, uploadedFileName: fileName, uploadedUri: asset.uri }
              : d
          )
        );
      }
    } catch {
      Alert.alert("Upload Error", "Unable to select image. Please try again.");
    }
  };

  const handleSubmitResubmission = () => {
    if (!selectedItem) return;

    const missingField = draftFields.find((f) => !f.newValue.trim());
    if (missingField) {
      Alert.alert("Required Field", `Please update "${missingField.label}" before resubmitting.`);
      return;
    }

    const missingDoc = draftDocs.find((d) => !d.uploadedFileName);
    if (missingDoc) {
      Alert.alert(
        "Document Required",
        `Please upload "${missingDoc.name}" before resubmitting.`
      );
      return;
    }

    if (!draftNote.trim()) {
      Alert.alert(
        "Clarification Note",
        "Please add a brief note explaining your update for the reviewer."
      );
      return;
    }

    const todayStr = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== selectedItem.id) return item;
        const nextVersion = `v${item.history.length}`;
        return {
          ...item,
          status: "Resubmitted",
          dueLabel: "Under Re-verification",
          flaggedFields: draftFields,
          flaggedDocs: draftDocs,
          studentResponseNote: draftNote.trim(),
          history: [
            ...item.history,
            {
              version: nextVersion,
              action: "Corrected & Resubmitted by Student",
              actor: "Student",
              date: todayStr,
              note: draftNote.trim(),
            },
          ],
        };
      })
    );

    setSelectedItem(null);
    setActiveTab("Resubmitted");
    showToast("Application resubmitted for re-verification!", "success");
  };

  const getStatusStyle = (status: ResubmissionStatus) => {
    switch (status) {
      case "Action Required":
        return {
          bg: isDark ? "#F59E0B22" : "#FEF3C7",
          text: isDark ? "#FBBF24" : "#B45309",
          stripe: "#F59E0B",
        };
      case "Resubmitted":
        return {
          bg: isDark ? "#3B82F622" : "#DBEAFE",
          text: isDark ? "#60A5FA" : "#1D4ED8",
          stripe: "#3B82F6",
        };
      default:
        return {
          bg: isDark ? "#16A34A22" : "#DCFCE7",
          text: isDark ? "#4ADE80" : "#15803D",
          stripe: "#16A34A",
        };
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F8F9FA" }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <LinearGradient
        colors={isDark ? ["#121212", "#1A1A1A"] : ["#FFFFFF", "#F8F9FA"]}
        style={StyleSheet.absoluteFill}
      />

      <AppHeader
        title="Action Required & Resubmit"
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 28 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Banner */}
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
                name="refresh-circle-outline"
                size={22}
                color={isDark ? goldAccent : "#B45309"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.summaryTitle, { color: colors.text }]}>
                Return-to-Applicant Requests
              </Text>
              <Text style={[styles.summarySubtitle, { color: colors.textSecondary }]}>
                Update flagged details or re-upload documents requested by Back Office or Reviewers.
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View
              style={[
                styles.statBox,
                { backgroundColor: isDark ? "#262015" : "#FFFBEB" },
              ]}
            >
              <Text style={[styles.statNumber, { color: "#D97706" }]}>
                {counts.actionRequired}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Action Needed
              </Text>
            </View>
            <View
              style={[
                styles.statBox,
                { backgroundColor: isDark ? "#172033" : "#EFF6FF" },
              ]}
            >
              <Text style={[styles.statNumber, { color: "#2563EB" }]}>
                {counts.resubmitted}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Resubmitted
              </Text>
            </View>
            <View
              style={[
                styles.statBox,
                { backgroundColor: isDark ? "#14291E" : "#F0FDF4" },
              ]}
            >
              <Text style={[styles.statNumber, { color: "#16A34A" }]}>
                {counts.resolved}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Resolved
              </Text>
            </View>
          </View>
        </View>

        {/* Filter Tabs */}
        <View
          style={[
            styles.tabsContainer,
            { backgroundColor: isDark ? "#1E1E1E" : "#EFEFEF" },
          ]}
        >
          {(["Action Required", "Resubmitted", "All"] as const).map((tab) => {
            const active = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabButton,
                  active && { backgroundColor: colors.primary },
                ]}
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

        {/* Cards List */}
        {filteredItems.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderColor: isDark ? "#333333" : "#E5E7EB",
              },
            ]}
          >
            <Ionicons
              name="checkmark-done-circle-outline"
              size={48}
              color="#16A34A"
            />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              All caught up!
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              No applications in "{activeTab}" right now.
            </Text>
          </View>
        ) : (
          filteredItems.map((item) => {
            const st = getStatusStyle(item.status);
            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  {
                    backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                    borderColor: isDark ? "#333333" : "#E5E7EB",
                  },
                ]}
              >
                <View style={[styles.cardStripe, { backgroundColor: st.stripe }]} />
                <View style={styles.cardBody}>
                  {/* Top Row */}
                  <View style={styles.cardTopRow}>
                    <Text style={[styles.appCode, { color: colors.textSecondary }]}>
                      {item.applicationCode}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: st.text }]}>
                        {item.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.scholarshipTitle, { color: colors.text }]}>
                    {item.scholarshipTitle}
                  </Text>

                  {/* Meta Pills */}
                  <View style={styles.metaRow}>
                    <View
                      style={[
                        styles.metaPill,
                        { backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6" },
                      ]}
                    >
                      <Ionicons
                        name="person-outline"
                        size={12}
                        color={colors.textSecondary}
                      />
                      <Text style={[styles.metaPillText, { color: colors.textSecondary }]}>
                        {item.returnedBy}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.metaPill,
                        {
                          backgroundColor:
                            item.status === "Action Required"
                              ? isDark
                                ? "#DC262624"
                                : "#FEE2E2"
                              : isDark
                              ? "#2A2A2A"
                              : "#F3F4F6",
                        },
                      ]}
                    >
                      <Ionicons
                        name="time-outline"
                        size={12}
                        color={
                          item.status === "Action Required"
                            ? "#DC2626"
                            : colors.textSecondary
                        }
                      />
                      <Text
                        style={[
                          styles.metaPillText,
                          {
                            color:
                              item.status === "Action Required"
                                ? "#DC2626"
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        {item.dueLabel}
                      </Text>
                    </View>
                  </View>

                  {/* Reviewer Remarks Box */}
                  <View
                    style={[
                      styles.remarksBox,
                      {
                        backgroundColor: isDark ? "#262015" : "#FFFBEB",
                        borderColor: isDark ? "#F59E0B44" : "#FDE68A",
                      },
                    ]}
                  >
                    <View style={styles.remarksHeader}>
                      <Ionicons name="alert-circle" size={15} color="#D97706" />
                      <Text style={[styles.remarksHeading, { color: isDark ? goldAccent : "#92400E" }]}>
                        Reviewer / Back-Office Remarks ({item.returnedDate})
                      </Text>
                    </View>
                    <Text style={[styles.remarksText, { color: colors.text }]}>
                      {item.reviewerRemarks}
                    </Text>
                  </View>

                  {/* Checklist Preview */}
                  <View style={styles.checklistWrap}>
                    <Text style={[styles.checklistTitle, { color: colors.textSecondary }]}>
                      REQUESTED CORRECTIONS ({item.flaggedFields.length + item.flaggedDocs.length})
                    </Text>
                    {item.flaggedDocs.map((doc) => (
                      <View key={doc.id} style={styles.checkRow}>
                        <Ionicons
                          name={doc.uploadedFileName ? "checkmark-circle" : "document-attach-outline"}
                          size={15}
                          color={doc.uploadedFileName ? "#16A34A" : "#D97706"}
                        />
                        <Text style={[styles.checkRowText, { color: colors.text }]} numberOfLines={1}>
                          {doc.name}
                          {doc.uploadedFileName ? ` (${doc.uploadedFileName})` : ""}
                        </Text>
                      </View>
                    ))}
                    {item.flaggedFields.map((field) => (
                      <View key={field.key} style={styles.checkRow}>
                        <Ionicons
                          name={
                            item.status === "Resubmitted"
                              ? "checkmark-circle"
                              : "create-outline"
                          }
                          size={15}
                          color={item.status === "Resubmitted" ? "#16A34A" : colors.primary}
                        />
                        <Text style={[styles.checkRowText, { color: colors.text }]} numberOfLines={1}>
                          Update: {field.label}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.actionsRow}>
                    {item.status === "Action Required" ? (
                      <TouchableOpacity
                        style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                        onPress={() => openModal(item, "edit")}
                        activeOpacity={0.85}
                      >
                        <Ionicons name="create-outline" size={16} color="#FFFFFF" />
                        <Text style={styles.primaryBtnText}>Edit & Resubmit</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[
                          styles.secondaryBtn,
                          {
                            borderColor: colors.border,
                            backgroundColor: isDark ? "#262626" : "#F9FAFB",
                          },
                        ]}
                        onPress={() => openModal(item, "history")}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="time-outline" size={16} color={colors.text} />
                        <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                          View Revision History ({item.history.length})
                        </Text>
                      </TouchableOpacity>
                    )}

                    {item.status === "Action Required" && (
                      <TouchableOpacity
                        style={[
                          styles.iconOnlyBtn,
                          {
                            borderColor: colors.border,
                            backgroundColor: isDark ? "#262626" : "#F9FAFB",
                          },
                        ]}
                        onPress={() => openModal(item, "history")}
                      >
                        <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Edit & Resubmit / History Modal */}
      <Modal
        visible={!!selectedItem}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedItem(null)}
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
                  {modalMode === "edit" ? "Edit & Resubmit Application" : "Revision Audit Trail"}
                </Text>
                <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
                  {selectedItem?.scholarshipTitle}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSelectedItem(null)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalBody}
            >
              {selectedItem && modalMode === "edit" && (
                <>
                  {/* Remarks Reminder */}
                  <View
                    style={[
                      styles.remarksBox,
                      {
                        backgroundColor: isDark ? "#262015" : "#FFFBEB",
                        borderColor: isDark ? "#F59E0B44" : "#FDE68A",
                      },
                    ]}
                  >
                    <View style={styles.remarksHeader}>
                      <Ionicons name="alert-circle" size={15} color="#D97706" />
                      <Text style={[styles.remarksHeading, { color: isDark ? goldAccent : "#92400E" }]}>
                        Returned by {selectedItem.returnedBy}
                      </Text>
                    </View>
                    <Text style={[styles.remarksText, { color: colors.text }]}>
                      {selectedItem.reviewerRemarks}
                    </Text>
                  </View>

                  {/* Editable Fields */}
                  <Text style={[styles.sectionHeading, { color: colors.text }]}>
                    1. Update Requested Information
                  </Text>
                  {draftFields.map((field) => (
                    <View key={field.key} style={styles.inputGroup}>
                      <Text style={[styles.inputLabel, { color: colors.text }]}>
                        {field.label}
                      </Text>
                      <Text style={[styles.prevHint, { color: colors.textSecondary }]}>
                        Previous value: {field.previousValue || "Not provided"}
                      </Text>
                      <TextInput
                        value={field.newValue}
                        onChangeText={(val) => handleFieldChange(field.key, val)}
                        placeholder={field.placeholder}
                        placeholderTextColor={colors.textSecondary}
                        style={[
                          styles.textInput,
                          {
                            color: colors.text,
                            backgroundColor: isDark ? "#242424" : "#F9FAFB",
                            borderColor: colors.border,
                          },
                        ]}
                      />
                    </View>
                  ))}

                  {/* Re-upload Flagged Docs */}
                  <Text style={[styles.sectionHeading, { color: colors.text, marginTop: 8 }]}>
                    2. Re-upload Flagged Document(s)
                  </Text>
                  {draftDocs.map((doc) => (
                    <View
                      key={doc.id}
                      style={[
                        styles.docUploadCard,
                        {
                          backgroundColor: isDark ? "#242424" : "#F9FAFB",
                          borderColor: doc.uploadedFileName ? "#16A34A" : colors.border,
                        },
                      ]}
                    >
                      <View style={styles.docInfoRow}>
                        <Ionicons
                          name={doc.uploadedFileName ? "checkmark-circle" : "cloud-upload-outline"}
                          size={20}
                          color={doc.uploadedFileName ? "#16A34A" : colors.primary}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.docName, { color: colors.text }]}>
                            {doc.name}
                          </Text>
                          <Text style={[styles.docReason, { color: colors.textSecondary }]}>
                            {doc.uploadedFileName
                              ? `Attached: ${doc.uploadedFileName}`
                              : doc.reason}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.uploadBtnRow}>
                        <TouchableOpacity
                          style={[styles.uploadSmallBtn, { borderColor: colors.primary }]}
                          onPress={() => handlePickDocument(doc.id)}
                        >
                          <Ionicons name="document-outline" size={14} color={colors.primary} />
                          <Text style={[styles.uploadSmallBtnText, { color: colors.primary }]}>
                            Pick PDF / File
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.uploadSmallBtn, { borderColor: colors.border }]}
                          onPress={() => handlePickImage(doc.id)}
                        >
                          <Ionicons name="image-outline" size={14} color={colors.text} />
                          <Text style={[styles.uploadSmallBtnText, { color: colors.text }]}>
                            Gallery Photo
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}

                  {/* Student Response Note */}
                  <Text style={[styles.sectionHeading, { color: colors.text, marginTop: 8 }]}>
                    3. Clarification Note for Reviewer
                  </Text>
                  <TextInput
                    value={draftNote}
                    onChangeText={setDraftNote}
                    multiline
                    numberOfLines={3}
                    placeholder="Explain what you updated or re-uploaded..."
                    placeholderTextColor={colors.textSecondary}
                    style={[
                      styles.textArea,
                      {
                        color: colors.text,
                        backgroundColor: isDark ? "#242424" : "#F9FAFB",
                        borderColor: colors.border,
                      },
                    ]}
                  />

                  <TouchableOpacity
                    style={[styles.submitModalBtn, { backgroundColor: colors.primary }]}
                    onPress={handleSubmitResubmission}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="send-outline" size={17} color="#FFFFFF" />
                    <Text style={styles.submitModalBtnText}>
                      Submit Corrected Application
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              {selectedItem && modalMode === "history" && (
                <View style={styles.historyList}>
                  {selectedItem.history.map((h, idx) => {
                    const isLast = idx === selectedItem.history.length - 1;
                    return (
                      <View key={`${h.version}-${idx}`} style={styles.historyRow}>
                        <View style={styles.historyRail}>
                          <View
                            style={[
                              styles.historyDot,
                              {
                                backgroundColor: isLast ? colors.primary : "#16A34A",
                              },
                            ]}
                          />
                          {!isLast && (
                            <View
                              style={[
                                styles.historyLine,
                                { backgroundColor: colors.border },
                              ]}
                            />
                          )}
                        </View>
                        <View style={styles.historyContent}>
                          <View style={styles.historyTop}>
                            <Text style={[styles.historyAction, { color: colors.text }]}>
                              {h.action}
                            </Text>
                            <Text style={[styles.historyVersion, { color: colors.primary }]}>
                              {h.version}
                            </Text>
                          </View>
                          <Text style={[styles.historyMeta, { color: colors.textSecondary }]}>
                            {h.actor} • {h.date}
                          </Text>
                          {h.note && (
                            <Text style={[styles.historyNote, { color: colors.textSecondary }]}>
                              {h.note}
                            </Text>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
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
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  summaryTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  summaryIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  summarySubtitle: {
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  tabsContainer: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 12,
    marginBottom: 16,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  emptyDesc: {
    fontSize: 13,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardStripe: {
    width: 4,
  },
  cardBody: {
    flex: 1,
    padding: 14,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  appCode: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },
  scholarshipTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: "600",
  },
  remarksBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    marginBottom: 12,
  },
  remarksHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  remarksHeading: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  remarksText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  checklistWrap: {
    marginBottom: 12,
    gap: 5,
  },
  checklistTitle: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  checkRowText: {
    fontSize: 12.5,
    flex: 1,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 2,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 11,
    borderRadius: 11,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "700",
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  iconOnlyBtn: {
    width: 44,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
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
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalBody: {
    padding: 18,
    paddingBottom: 28,
  },
  sectionHeading: {
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 2,
  },
  prevHint: {
    fontSize: 11,
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 11 : 9,
    fontSize: 13.5,
  },
  docUploadCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  docInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  docName: {
    fontSize: 13,
    fontWeight: "700",
  },
  docReason: {
    fontSize: 11.5,
    marginTop: 2,
  },
  uploadBtnRow: {
    flexDirection: "row",
    gap: 8,
  },
  uploadSmallBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
  },
  uploadSmallBtnText: {
    fontSize: 12,
    fontWeight: "600",
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    minHeight: 82,
    textAlignVertical: "top",
    marginBottom: 16,
  },
  submitModalBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  submitModalBtnText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "700",
  },
  historyList: {
    paddingTop: 4,
  },
  historyRow: {
    flexDirection: "row",
  },
  historyRail: {
    width: 24,
    alignItems: "center",
    marginRight: 10,
  },
  historyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  historyLine: {
    width: 2,
    flex: 1,
    minHeight: 28,
    marginVertical: 3,
  },
  historyContent: {
    flex: 1,
    paddingBottom: 16,
  },
  historyTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  historyAction: {
    fontSize: 13.5,
    fontWeight: "700",
    flex: 1,
  },
  historyVersion: {
    fontSize: 11.5,
    fontWeight: "800",
  },
  historyMeta: {
    fontSize: 11.5,
    marginTop: 2,
  },
  historyNote: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },
});
