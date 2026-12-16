import BackOfficeHeader from "@/components/BackOfficeHeader";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DOC_QUEUE = [
  {
    id: "DOC-901",
    appId: "APP-2026-1042",
    student: "Aarav Sharma",
    docType: "12th Marksheet",
    attempts: "3 / 3 (Manual Review)",
    source: "Upload + OCR",
    ocrExtracted: "Roll: 4419202 • Marks: 88.4% • Board: RBSE",
    status: "Manual Review Required",
  },
  {
    id: "DOC-897",
    appId: "APP-2026-1039",
    student: "Priya Verma",
    docType: "Income Certificate",
    attempts: "1 / 3",
    source: "DigiLocker Verified",
    ocrExtracted: "Annual Income: ₹1,85,000 • Valid Till: Mar 2027",
    status: "Ready to Verify",
  },
  {
    id: "DOC-892",
    appId: "APP-2026-1028",
    student: "Neha Gupta",
    docType: "Bank Passbook / Proof",
    attempts: "2 / 3",
    source: "Upload + OCR",
    ocrExtracted: "IFSC: SBIN0001421 • A/C: XXXX6712",
    status: "OCR Mismatch",
  },
];

export default function BackOfficeDocumentsScreen() {
  const { isDark, colors } = useTheme();
  const [docs, setDocs] = useState(DOC_QUEUE);

  const handleDecision = (id: string, decision: "Verified" | "Re-upload Requested") => {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: decision } : d))
    );
    Alert.alert("Updated", `Document ${id} marked as ${decision}.`);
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
        title="Document & OCR Verification"
        subtitle="3-attempt cap manual review & DigiLocker checks"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {docs.map((doc) => {
          const isCapReached = doc.attempts.startsWith("3");
          return (
            <View
              key={doc.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.96)",
                  borderColor: isDark ? colors.border : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.docId, { color: colors.primary }]}>
                  {doc.id} • {doc.appId}
                </Text>
                <View
                  style={[
                    styles.attemptBadge,
                    { backgroundColor: isCapReached ? "#FEE2E2" : "#EEF2FF" },
                  ]}
                >
                  <Text
                    style={[
                      styles.attemptText,
                      { color: isCapReached ? "#DC2626" : "#4F46E5" },
                    ]}
                  >
                    Attempts: {doc.attempts}
                  </Text>
                </View>
              </View>

              <Text style={[styles.docTitle, { color: colors.text }]}>{doc.docType}</Text>
              <Text style={[styles.studentText, { color: colors.textSecondary }]}>
                Student: {doc.student} • {doc.source}
              </Text>

              <View
                style={[
                  styles.ocrBox,
                  { backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC" },
                ]}
              >
                <Ionicons name="scan-outline" size={16} color={colors.primary} />
                <Text style={[styles.ocrText, { color: colors.text }]}>{doc.ocrExtracted}</Text>
              </View>

              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                Current Status: <Text style={{ fontWeight: "700", color: colors.text }}>{doc.status}</Text>
              </Text>

              <View style={styles.actions}>
                {!isCapReached && (
                  <TouchableOpacity
                    onPress={() => handleDecision(doc.id, "Re-upload Requested")}
                    style={[styles.btnOutline, { borderColor: "#F59E0B" }]}
                  >
                    <Text style={{ color: "#D97706", fontWeight: "700", fontSize: 12 }}>
                      Request Re-upload
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => handleDecision(doc.id, "Verified")}
                  style={styles.btnApprove}
                >
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>
                    Approve Document
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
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
  docId: { fontSize: 12, fontWeight: "800" },
  attemptBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  attemptText: { fontSize: 11, fontWeight: "700" },
  docTitle: { fontSize: 17, fontWeight: "800", marginTop: 8 },
  studentText: { fontSize: 13, marginTop: 2 },
  ocrBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  ocrText: { fontSize: 12, fontWeight: "600", flex: 1 },
  statusText: { fontSize: 12, marginTop: 10 },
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
});
