import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type ClaimStatus =
  | "Eligible to Claim"
  | "Under Accounts Review"
  | "Claimed done";

type InstallmentClaim = {
  id: string;
  scholarship: string;
  installmentLabel: string;
  amount: string;
  previousInstallment: string;
  status: ClaimStatus;
  uploadedType?: "Receipt" | "QR Code";
  uploadedFileName?: string;
  uploadedUri?: string;
  utrNumber?: string;
  paidDate?: string;
  paymentProofNote?: string;
};

const INITIAL_CLAIMS: InstallmentClaim[] = [
  {
    id: "CLM-2026-102",
    scholarship: "PRIF Scholarship Program 2026",
    installmentLabel: "Installment 2 of 2",
    amount: "₹15,000",
    previousInstallment: "Installment 1 (₹15,000) Disbursed • UTR: SBINR20260914210",
    status: "Eligible to Claim",
  },
  {
    id: "CLM-2026-088",
    scholarship: "Pehchaan Scholarship Program 2026",
    installmentLabel: "Installment 2 of 2",
    amount: "₹12,000",
    previousInstallment: "Installment 1 (₹12,000) Disbursed • UTR: HDFCR20260802441",
    status: "Claimed done",
    uploadedType: "Receipt",
    uploadedFileName: "Semester_2_Fee_Receipt.pdf",
    utrNumber: "SBINR20261216998412",
    paidDate: "16 Dec 2026",
    paymentProofNote: "Transferred via NEFT to verified bank account (XXXX6712).",
  },
];

export default function StudentInstallmentClaimsScreen() {
  const { isDark, colors } = useTheme();
  const [claims, setClaims] = useState<InstallmentClaim[]>(INITIAL_CLAIMS);

  // Claim Submission Modal
  const [claimModal, setClaimModal] = useState<{
    visible: boolean;
    claim: InstallmentClaim | null;
  }>({ visible: false, claim: null });
  const [uploadType, setUploadType] = useState<"Receipt" | "QR Code">("Receipt");
  const [pickedFile, setPickedFile] = useState<{ name: string; uri: string } | null>(null);
  const [remarks, setRemarks] = useState("");

  // Payment Proof Viewer Modal
  const [proofModal, setProofModal] = useState<{
    visible: boolean;
    claim: InstallmentClaim | null;
  }>({ visible: false, claim: null });

  const pickReceiptFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        setPickedFile({ name: res.assets[0].name, uri: res.assets[0].uri });
      }
    } catch {
      Alert.alert("Error", "Could not pick document.");
    }
  };

  const pickQrImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission Required", "Allow photo library access to upload QR code.");
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });
      if (!res.canceled && res.assets?.[0]) {
        setPickedFile({
          name: res.assets[0].fileName || "Payment_QR.jpg",
          uri: res.assets[0].uri,
        });
      }
    } catch {
      Alert.alert("Error", "Could not select QR image.");
    }
  };

  const submitClaim = () => {
    if (!claimModal.claim) return;
    if (!pickedFile) {
      Alert.alert("Attachment Required", `Please upload your ${uploadType} to submit this claim.`);
      return;
    }

    const targetId = claimModal.claim.id;
    setClaims((prev) =>
      prev.map((c) =>
        c.id === targetId
          ? {
              ...c,
              status: "Under Accounts Review",
              uploadedType: uploadType,
              uploadedFileName: pickedFile.name,
              uploadedUri: pickedFile.uri,
            }
          : c
      )
    );

    setClaimModal({ visible: false, claim: null });
    setPickedFile(null);
    setRemarks("");
    Alert.alert(
      "Claim Submitted",
      "Your receipt/QR code has been sent to the reviewer/accounts team for payment processing."
    );
  };

  const getStatusStyle = (status: ClaimStatus) => {
    if (status === "Claimed done") {
      return { bg: "#D1FAE5", text: "#047857", icon: "checkmark-circle" as const };
    }
    if (status === "Under Accounts Review") {
      return { bg: "#FEF3C7", text: "#B45309", icon: "time" as const };
    }
    return { bg: "#EEF2FF", text: "#4F46E5", icon: "cloud-upload" as const };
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
        title="Installment Claims"
        subtitle="Upload receipt/QR & view payment proof"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.infoBanner,
            { backgroundColor: isDark ? "rgba(99,102,241,0.14)" : "#EEF2FF" },
          ]}
        >
          <Ionicons name="information-circle-outline" size={18} color="#4F46E5" />
          <Text style={[styles.infoText, { color: isDark ? "#C7D2FE" : "#3730A3" }]}>
            Upload your fee receipt or QR code to claim subsequent installments. Once Finance uploads payment proof, status updates to "Claimed done".
          </Text>
        </View>

        {claims.map((claim) => {
          const st = getStatusStyle(claim.status);
          return (
            <View
              key={claim.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.claimId, { color: colors.primary }]}>{claim.id}</Text>
                <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                  <Ionicons name={st.icon} size={13} color={st.text} />
                  <Text style={[styles.statusText, { color: st.text }]}>{claim.status}</Text>
                </View>
              </View>

              <Text style={[styles.scholarship, { color: colors.text }]}>
                {claim.scholarship}
              </Text>
              <Text style={[styles.installment, { color: colors.textSecondary }]}>
                {claim.installmentLabel} •{" "}
                <Text style={{ color: "#10B981", fontWeight: "800" }}>{claim.amount}</Text>
              </Text>

              <View
                style={[
                  styles.prevBox,
                  { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
                ]}
              >
                <Ionicons name="checkmark-done-outline" size={15} color="#10B981" />
                <Text style={[styles.prevText, { color: colors.textSecondary }]}>
                  {claim.previousInstallment}
                </Text>
              </View>

              {claim.uploadedFileName && (
                <View style={styles.uploadedRow}>
                  <Ionicons name="attach-outline" size={15} color={colors.primary} />
                  <Text style={[styles.uploadedText, { color: colors.text }]} numberOfLines={1}>
                    Submitted {claim.uploadedType}: {claim.uploadedFileName}
                  </Text>
                </View>
              )}

              {claim.status === "Eligible to Claim" && (
                <TouchableOpacity
                  onPress={() => setClaimModal({ visible: true, claim })}
                  style={styles.claimBtn}
                >
                  <Ionicons name="cloud-upload-outline" size={16} color="#333" />
                  <Text style={styles.claimBtnText}>
                    Claim Installment (Upload Receipt / QR)
                  </Text>
                </TouchableOpacity>
              )}

              {claim.status === "Under Accounts Review" && (
                <View style={styles.pendingNote}>
                  <Ionicons name="hourglass-outline" size={15} color="#D97706" />
                  <Text style={styles.pendingNoteText}>
                    Accounts team is reviewing your {claim.uploadedType}.
                  </Text>
                </View>
              )}

              {claim.status === "Claimed done" && (
                <TouchableOpacity
                  onPress={() => setProofModal({ visible: true, claim })}
                  style={styles.proofBtn}
                >
                  <Ionicons name="document-text-outline" size={16} color="#fff" />
                  <Text style={styles.proofBtnText}>View Finance Payment Proof</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Claim Upload Modal */}
      <Modal visible={claimModal.visible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? colors.card : "#fff" }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Submit Installment Claim
            </Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              {claimModal.claim?.scholarship} • {claimModal.claim?.amount}
            </Text>

            <View style={styles.typeToggle}>
              {(["Receipt", "QR Code"] as const).map((t) => {
                const active = uploadType === t;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => {
                      setUploadType(t);
                      setPickedFile(null);
                    }}
                    style={[
                      styles.typePill,
                      {
                        backgroundColor: active
                          ? "#333"
                          : isDark
                          ? "rgba(255,255,255,0.06)"
                          : "#F3F4F6",
                      },
                    ]}
                  >
                    <Ionicons
                      name={t === "Receipt" ? "receipt-outline" : "qr-code-outline"}
                      size={15}
                      color={active ? "#F2C44D" : colors.textSecondary}
                    />
                    <Text
                      style={{
                        color: active ? "#F2C44D" : colors.textSecondary,
                        fontWeight: "700",
                        fontSize: 12,
                      }}
                    >
                      {t}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={uploadType === "Receipt" ? pickReceiptFile : pickQrImage}
              style={[styles.pickerBox, { borderColor: colors.primary }]}
            >
              <Ionicons
                name={uploadType === "Receipt" ? "document-attach-outline" : "qr-code-outline"}
                size={24}
                color={colors.primary}
              />
              <Text style={[styles.pickerText, { color: colors.text }]} numberOfLines={1}>
                {pickedFile
                  ? pickedFile.name
                  : `Tap to select ${uploadType} (PDF / Image)`}
              </Text>
            </TouchableOpacity>

            {pickedFile?.uri && uploadType === "QR Code" && (
              <Image source={{ uri: pickedFile.uri }} style={styles.qrPreview} />
            )}

            <TextInput
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Optional note for accounts team..."
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.remarksInput,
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
                  setClaimModal({ visible: false, claim: null });
                  setPickedFile(null);
                  setRemarks("");
                }}
                style={styles.modalCancel}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitClaim} style={styles.modalSubmit}>
                <Text style={{ color: "#F2C44D", fontWeight: "800" }}>Submit Claim</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Finance Payment Proof Viewer Modal */}
      <Modal visible={proofModal.visible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? colors.card : "#fff" }]}>
            <View style={styles.proofHeader}>
              <Ionicons name="checkmark-circle" size={26} color="#10B981" />
              <Text style={[styles.modalTitle, { color: colors.text, flex: 1 }]}>
                Payment Proof (Claimed done)
              </Text>
            </View>

            <View
              style={[
                styles.proofDetails,
                { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
              ]}
            >
              <Text style={[styles.proofLine, { color: colors.text }]}>
                Claim ID: <Text style={{ fontWeight: "800" }}>{proofModal.claim?.id}</Text>
              </Text>
              <Text style={[styles.proofLine, { color: colors.text }]}>
                Amount: <Text style={{ fontWeight: "800", color: "#10B981" }}>{proofModal.claim?.amount}</Text>
              </Text>
              <Text style={[styles.proofLine, { color: colors.text }]}>
                UTR / Ref: <Text style={{ fontWeight: "800" }}>{proofModal.claim?.utrNumber}</Text>
              </Text>
              <Text style={[styles.proofLine, { color: colors.text }]}>
                Paid Date: <Text style={{ fontWeight: "800" }}>{proofModal.claim?.paidDate}</Text>
              </Text>
              <Text style={[styles.proofNote, { color: colors.textSecondary }]}>
                {proofModal.claim?.paymentProofNote}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setProofModal({ visible: false, claim: null })}
              style={styles.closeProofBtn}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  infoBanner: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12 },
  infoText: { flex: 1, fontSize: 12, fontWeight: "600", lineHeight: 17 },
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
  claimId: { fontSize: 12, fontWeight: "800" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: { fontSize: 11, fontWeight: "700" },
  scholarship: { fontSize: 16, fontWeight: "800", marginTop: 8 },
  installment: { fontSize: 13, marginTop: 3 },
  prevBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  prevText: { fontSize: 12, flex: 1 },
  uploadedRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  uploadedText: { fontSize: 12, fontWeight: "600", flex: 1 },
  claimBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F2C44D",
    borderRadius: 12,
    paddingVertical: 11,
    marginTop: 14,
  },
  claimBtnText: { fontSize: 12, fontWeight: "800", color: "#333" },
  pendingNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF3C7",
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  pendingNoteText: { fontSize: 12, fontWeight: "600", color: "#92400E", flex: 1 },
  proofBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#10B981",
    borderRadius: 12,
    paddingVertical: 11,
    marginTop: 14,
  },
  proofBtnText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: { borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: "800" },
  modalSub: { fontSize: 12, marginTop: 4, marginBottom: 14 },
  typeToggle: { flexDirection: "row", gap: 10, marginBottom: 12 },
  typePill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  pickerBox: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    gap: 6,
  },
  pickerText: { fontSize: 12, fontWeight: "600" },
  qrPreview: { width: 110, height: 110, borderRadius: 10, alignSelf: "center", marginTop: 10 },
  remarksInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginTop: 12,
  },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 16 },
  modalCancel: { paddingHorizontal: 14, paddingVertical: 10 },
  modalSubmit: { backgroundColor: "#333", paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  proofHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  proofDetails: { borderRadius: 12, padding: 14, gap: 6 },
  proofLine: { fontSize: 13 },
  proofNote: { fontSize: 12, marginTop: 6, lineHeight: 17 },
  closeProofBtn: {
    backgroundColor: "#333",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 16,
  },
});
