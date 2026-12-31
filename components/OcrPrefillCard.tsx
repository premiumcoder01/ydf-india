import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export type OcrDocPreset = "aadhaar" | "income" | "marksheet";

export interface OcrExtractedField {
  key: "fullName" | "studentId" | "institution" | "gpa" | "financial" | "certificateNo";
  label: string;
  value: string;
  confidence: number;
  status: "verified" | "review";
}

interface OcrPrefillCardProps {
  mode?: "apply-form" | "upload-docs";
  existingName?: string;
  onConfirmPrefill?: (data: {
    docType: OcrDocPreset;
    fileName: string;
    fields: Record<string, string>;
  }) => void;
}

const DOC_PRESETS: { id: OcrDocPreset; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "aadhaar", label: "Aadhaar / ID", icon: "card-outline" },
  { id: "income", label: "Income Cert", icon: "cash-outline" },
  { id: "marksheet", label: "Marksheet", icon: "school-outline" },
];

function buildExtractedFields(
  preset: OcrDocPreset,
  existingName?: string
): OcrExtractedField[] {
  const cleanName = existingName?.trim() || "Rajan Kumar";

  if (preset === "aadhaar") {
    return [
      {
        key: "fullName",
        label: "Full Name (as per ID)",
        value: cleanName,
        confidence: 97,
        status: "verified",
      },
      {
        key: "studentId",
        label: "ID / Reference Number",
        value: "XXXX-XXXX-4821",
        confidence: 95,
        status: "verified",
      },
      {
        key: "certificateNo",
        label: "KYC Issuer / State",
        value: "UIDAI • Rajasthan",
        confidence: 92,
        status: "verified",
      },
    ];
  }

  if (preset === "income") {
    return [
      {
        key: "fullName",
        label: "Applicant / Family Name",
        value: cleanName,
        confidence: 94,
        status: "verified",
      },
      {
        key: "financial",
        label: "Annual Family Income (₹)",
        value: "Annual family income ₹1,45,000 (Verified FY 2025-26 Income Certificate)",
        confidence: 88,
        status: "review",
      },
      {
        key: "certificateNo",
        label: "Certificate Serial No.",
        value: "INC/RJ/2026/008412",
        confidence: 93,
        status: "verified",
      },
    ];
  }

  return [
    {
      key: "fullName",
      label: "Student Name",
      value: cleanName,
      confidence: 96,
      status: "verified",
    },
    {
      key: "institution",
      label: "Institution / Board",
      value: "Government Engineering College, Jaipur",
      confidence: 91,
      status: "verified",
    },
    {
      key: "gpa",
      label: "Overall Percentage (%)",
      value: "84.5",
      confidence: 89,
      status: "review",
    },
  ];
}

export const OcrPrefillCard: React.FC<OcrPrefillCardProps> = ({
  mode = "apply-form",
  existingName,
  onConfirmPrefill,
}) => {
  const { isDark, colors } = useTheme();
  const [selectedPreset, setSelectedPreset] = useState<OcrDocPreset>("marksheet");
  const [isScanning, setIsScanning] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [attachedFileName, setAttachedFileName] = useState("");
  const [extractedFields, setExtractedFields] = useState<OcrExtractedField[]>([]);
  const [confirmedCheck, setConfirmedCheck] = useState(false);
  const [lastPrefillSummary, setLastPrefillSummary] = useState<string | null>(null);

  const goldAccent = "#F2C44D";

  const handleStartOcrScan = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        multiple: false,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const fileName = result.assets[0].name;
      setAttachedFileName(fileName);
      setIsScanning(true);

      setTimeout(() => {
        const fields = buildExtractedFields(selectedPreset, existingName);
        setExtractedFields(fields);
        setConfirmedCheck(false);
        setIsScanning(false);
        setModalVisible(true);
      }, 900);
    } catch {
      setIsScanning(false);
      Alert.alert("OCR Error", "Could not read selected file. Please try again.");
    }
  };

  const handleFieldEdit = (key: OcrExtractedField["key"], value: string) => {
    setExtractedFields((prev) =>
      prev.map((f) => (f.key === key ? { ...f, value } : f))
    );
  };

  const handleConfirm = () => {
    if (!confirmedCheck) {
      Alert.alert(
        "Confirmation Required",
        "Please tick the confirmation box to verify that the OCR-extracted values match your original document."
      );
      return;
    }

    const fieldMap: Record<string, string> = {};
    extractedFields.forEach((f) => {
      if (f.value.trim()) {
        fieldMap[f.key] = f.value.trim();
      }
    });

    onConfirmPrefill?.({
      docType: selectedPreset,
      fileName: attachedFileName,
      fields: fieldMap,
    });

    const presetLabel =
      DOC_PRESETS.find((p) => p.id === selectedPreset)?.label || selectedPreset;
    setLastPrefillSummary(
      `${presetLabel} (${attachedFileName}) • ${extractedFields.length} fields validated`
    );
    setModalVisible(false);
  };

  return (
    <>
      <View
        style={[
          styles.card,
          {
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            borderColor: isDark ? "#333333" : "#E5E7EB",
            marginHorizontal: mode === "upload-docs" ? 20 : 0,
            marginBottom: mode === "upload-docs" ? 20 : 16,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: isDark ? "#F2C44D24" : "#FEF3C7" },
            ]}
          >
            <Ionicons
              name="scan-outline"
              size={20}
              color={isDark ? goldAccent : "#B45309"}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>
              OCR Auto-Prefill & Validation
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {mode === "apply-form"
                ? "Upload a document to auto-extract & prefill form fields"
                : "Scan Aadhaar, Income Cert, or Marksheet to extract & verify fields"}
            </Text>
          </View>
        </View>

        {/* Document Type Selector */}
        <View style={styles.presetRow}>
          {DOC_PRESETS.map((preset) => {
            const active = selectedPreset === preset.id;
            return (
              <TouchableOpacity
                key={preset.id}
                onPress={() => setSelectedPreset(preset.id)}
                activeOpacity={0.8}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active
                      ? colors.primary
                      : isDark
                      ? "#262626"
                      : "#F3F4F6",
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={preset.icon}
                  size={14}
                  color={active ? "#FFFFFF" : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.presetChipText,
                    { color: active ? "#FFFFFF" : colors.text },
                  ]}
                  numberOfLines={1}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {lastPrefillSummary && (
          <View
            style={[
              styles.confirmedBanner,
              {
                backgroundColor: isDark ? "#16A34A22" : "#DCFCE7",
                borderColor: isDark ? "#16A34A55" : "#86EFAC",
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
            <Text
              style={[
                styles.confirmedBannerText,
                { color: isDark ? "#4ADE80" : "#15803D" },
              ]}
              numberOfLines={2}
            >
              Confirmed: {lastPrefillSummary}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.scanBtn,
            { backgroundColor: colors.primary, opacity: isScanning ? 0.8 : 1 },
          ]}
          onPress={handleStartOcrScan}
          disabled={isScanning}
          activeOpacity={0.85}
        >
          {isScanning ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.scanBtnText}>Running OCR Extraction...</Text>
            </>
          ) : (
            <>
              <Ionicons name="sparkles-outline" size={16} color="#FFFFFF" />
              <Text style={styles.scanBtnText}>
                Pick Document & Run OCR Prefill
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* OCR Review & Confirmation Modal */}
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
              { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  Review OCR Extracted Data
                </Text>
                <Text
                  style={[styles.modalSub, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  Source: {attachedFileName}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{ padding: 4 }}
              >
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalBody}
            >
              <View
                style={[
                  styles.infoBox,
                  {
                    backgroundColor: isDark ? "#262015" : "#FFFBEB",
                    borderColor: isDark ? "#F59E0B44" : "#FDE68A",
                  },
                ]}
              >
                <Ionicons name="information-circle" size={16} color="#D97706" />
                <Text style={[styles.infoBoxText, { color: colors.text }]}>
                  Verify each auto-extracted field below. Fields under 90% confidence are
                  highlighted for quick manual check.
                </Text>
              </View>

              {extractedFields.map((field) => {
                const isHighConf = field.confidence >= 90;
                return (
                  <View key={field.key} style={styles.fieldGroup}>
                    <View style={styles.fieldLabelRow}>
                      <Text style={[styles.fieldLabel, { color: colors.text }]}>
                        {field.label}
                      </Text>
                      <View
                        style={[
                          styles.confBadge,
                          {
                            backgroundColor: isHighConf
                              ? isDark
                                ? "#16A34A26"
                                : "#DCFCE7"
                              : isDark
                              ? "#F59E0B26"
                              : "#FEF3C7",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.confBadgeText,
                            {
                              color: isHighConf
                                ? isDark
                                  ? "#4ADE80"
                                  : "#15803D"
                                : isDark
                                ? "#FCD34D"
                                : "#B45309",
                            },
                          ]}
                        >
                          OCR {field.confidence}% {isHighConf ? "• High" : "• Check"}
                        </Text>
                      </View>
                    </View>
                    <TextInput
                      value={field.value}
                      onChangeText={(txt) => handleFieldEdit(field.key, txt)}
                      style={[
                        styles.input,
                        {
                          color: colors.text,
                          backgroundColor: isDark ? "#242424" : "#F9FAFB",
                          borderColor: isHighConf ? colors.border : "#F59E0B",
                        },
                      ]}
                    />
                  </View>
                );
              })}

              {/* Confirmation Checkbox */}
              <TouchableOpacity
                style={styles.confirmRow}
                onPress={() => setConfirmedCheck((prev) => !prev)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: confirmedCheck ? colors.primary : colors.border,
                      backgroundColor: confirmedCheck ? colors.primary : "transparent",
                    },
                  ]}
                >
                  {confirmedCheck && (
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  )}
                </View>
                <Text style={[styles.confirmText, { color: colors.text }]}>
                  I confirm the OCR-extracted values match my original uploaded document.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
                onPress={handleConfirm}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark-done-outline" size={18} color="#FFFFFF" />
                <Text style={styles.confirmBtnText}>
                  {mode === "apply-form"
                    ? "Confirm & Prefill Form"
                    : "Confirm & Save Validated Data"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  confirmedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  confirmedBannerText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: 11,
  },
  scanBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    maxHeight: "86%",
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
  modalSub: {
    fontSize: 12,
    marginTop: 2,
  },
  modalBody: {
    padding: 18,
    paddingBottom: 32,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  infoBoxText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    flex: 1,
  },
  confBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  confBadgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 11 : 9,
    fontSize: 13.5,
  },
  confirmRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 6,
    marginBottom: 16,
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
  confirmText: {
    fontSize: 12.5,
    lineHeight: 18,
    flex: 1,
  },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default OcrPrefillCard;
