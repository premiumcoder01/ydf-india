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

type Batch = {
  id: string;
  scheme: string;
  count: number;
  amount: string;
  schedule: string;
  utr: string;
  status: string;
};

const BATCHES: Batch[] = [
  {
    id: "BATCH-2026-14",
    scheme: "PRIF Scholarship Program 2026",
    count: 18,
    amount: "₹2,70,000",
    schedule: "Installment 1 (One-Time / Periodic)",
    utr: "Pending NEFT Export",
    status: "Ready for NEFT",
  },
  {
    id: "BATCH-2026-12",
    scheme: "Pehchaan Scholarship 2026",
    count: 14,
    amount: "₹2,10,000",
    schedule: "Installment 2 (Renewal-Linked)",
    utr: "UTR: SBINR20261216998412",
    status: "Disbursed",
  },
];

export default function FinanceDisbursementsScreen() {
  const { isDark, colors } = useTheme();
  const [batches, setBatches] = useState(BATCHES);
  const [overrideModal, setOverrideModal] = useState<{
    visible: boolean;
    batch: Batch | null;
  }>({ visible: false, batch: null });
  const [reason, setReason] = useState("");

  const exportNeft = (id: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: "NEFT Exported", utr: "Awaiting Bank UTR File" }
          : b
      )
    );
    Alert.alert("NEFT Exported", `NEFT payment file generated for ${id}.`);
  };

  const submitOverride = () => {
    if (!reason.trim()) {
      Alert.alert("Reason Required", "Amount/schedule changes require an audit reason.");
      return;
    }
    setOverrideModal({ visible: false, batch: null });
    setReason("");
    Alert.alert("Audit Logged", "Amount/schedule adjustment recorded with reason.");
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
        title="Batch Disbursement"
        subtitle="NEFT export, UTR tracking & schedule overrides"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {batches.map((b) => (
          <View
            key={b.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.batchId, { color: colors.primary }]}>{b.id}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{b.status}</Text>
              </View>
            </View>

            <Text style={[styles.scheme, { color: colors.text }]}>{b.scheme}</Text>
            <Text style={[styles.amount, { color: "#10B981" }]}>
              {b.amount} ({b.count} Scholars)
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{b.schedule}</Text>

            <View
              style={[
                styles.utrBox,
                { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
              ]}
            >
              <Ionicons name="receipt-outline" size={15} color={colors.textSecondary} />
              <Text style={[styles.utrText, { color: colors.text }]}>{b.utr}</Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => setOverrideModal({ visible: true, batch: b })}
                style={[styles.btnOutline, { borderColor: colors.primary }]}
              >
                <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 12 }}>
                  Adjust Schedule
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => exportNeft(b.id)}
                style={styles.btnSolid}
              >
                <Text style={{ color: "#F2C44D", fontWeight: "700", fontSize: 12 }}>
                  Export NEFT
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={overrideModal.visible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? colors.card : "#fff" },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Amount / Schedule Change (Audit)
            </Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              {overrideModal.batch?.id} — {overrideModal.batch?.scheme}
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="Enter mandatory approval reason..."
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
                  setOverrideModal({ visible: false, batch: null });
                  setReason("");
                }}
                style={styles.modalCancel}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitOverride} style={styles.modalSubmit}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>Save & Log</Text>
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
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  batchId: { fontSize: 12, fontWeight: "800" },
  badge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#4F46E5" },
  scheme: { fontSize: 16, fontWeight: "800", marginTop: 6 },
  amount: { fontSize: 20, fontWeight: "800", marginTop: 4 },
  meta: { fontSize: 12, marginTop: 2 },
  utrBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  utrText: { fontSize: 12, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  btnOutline: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  btnSolid: {
    flex: 1,
    backgroundColor: "#333",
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
