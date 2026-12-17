import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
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

type Stage4Item = {
  id: string;
  student: string;
  scheme: string;
  interviewScore: string;
  aiSummary: string;
  status: string;
};

const STAGE4_ITEMS: Stage4Item[] = [
  {
    id: "APP-2026-1035",
    student: "Rohit Meena",
    scheme: "PRIF Scholarship Program 2026",
    interviewScore: "88 / 100 (Recommended)",
    aiSummary: "Strong academic trajectory; all Stage 1–3 checks passed.",
    status: "Pending M&E Approval",
  },
  {
    id: "APP-2026-1031",
    student: "Sneha Joshi",
    scheme: "Pehchaan Scholarship 2026",
    interviewScore: "82 / 100 (Recommended)",
    aiSummary: "First-gen college student; income & domicile verified.",
    status: "Pending M&E Approval",
  },
];

export default function MEApprovalsScreen() {
  const { isDark, colors } = useTheme();
  const [items, setItems] = useState(STAGE4_ITEMS);
  const [modal, setModal] = useState<{ visible: boolean; item: Stage4Item | null }>({
    visible: false,
    item: null,
  });
  const [reason, setReason] = useState("");

  const approveToStage5 = (id: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: "Approved → Stage 5 (Donor/Finance)" } : i
      )
    );
    Alert.alert("Approved", `${id} moved to Stage 5 (Donor / Finance).`);
  };

  const submitHold = () => {
    if (!reason.trim()) {
      Alert.alert("Reason Required", "Mandatory reason is required for audit trail.");
      return;
    }
    if (!modal.item) return;
    const id = modal.item.id;
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Held by M&E (Audited)" } : i))
    );
    setModal({ visible: false, item: null });
    setReason("");
    Alert.alert("Recorded", `Decision for ${id} logged with reason.`);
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
        title="Stage 4: M&E Queue"
        subtitle="Program Lead review before Donor / Finance"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {items.map((item) => (
          <View
            key={item.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.appId, { color: colors.primary }]}>{item.id}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>

            <Text style={[styles.student, { color: colors.text }]}>{item.student}</Text>
            <Text style={[styles.scheme, { color: colors.textSecondary }]}>{item.scheme}</Text>

            <View
              style={[
                styles.scoreBox,
                { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
              ]}
            >
              <Ionicons name="star" size={15} color="#F59E0B" />
              <Text style={[styles.scoreText, { color: colors.text }]}>
                Interview: {item.interviewScore}
              </Text>
            </View>

            <Text style={[styles.aiText, { color: colors.textSecondary }]}>
              AI Summary: {item.aiSummary}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => setModal({ visible: true, item })}
                style={[styles.btnOutline, { borderColor: "#EF4444" }]}
              >
                <Text style={{ color: "#EF4444", fontWeight: "700", fontSize: 12 }}>
                  Hold / Return
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => approveToStage5(item.id)}
                style={styles.btnApprove}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>
                  Approve → Stage 5
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={modal.visible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? colors.card : "#fff" },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Hold / Return Application
            </Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              {modal.item?.id} — {modal.item?.student}
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="Enter mandatory reason for audit trail..."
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
                  setModal({ visible: false, item: null });
                  setReason("");
                }}
                style={styles.modalCancel}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitHold} style={styles.modalSubmit}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>Confirm</Text>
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
  content: { padding: 16, gap: 14, paddingBottom: 40 },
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
  appId: { fontSize: 12, fontWeight: "800" },
  badge: {
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#6D28D9" },
  student: { fontSize: 17, fontWeight: "800", marginTop: 6 },
  scheme: { fontSize: 13, marginTop: 2 },
  scoreBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  scoreText: { fontSize: 12, fontWeight: "700" },
  aiText: { fontSize: 12, marginTop: 8, lineHeight: 17 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  btnApprove: {
    flex: 1,
    backgroundColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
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
