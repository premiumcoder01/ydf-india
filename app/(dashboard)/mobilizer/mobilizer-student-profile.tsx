import { AppHeader, Button } from "@/components";
import { useTheme } from "@/context/ThemeContext";
import { getMobilizerStudentProfile } from "@/utils/api";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Linking,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const safeParse = (v: string | object): Record<string, any> => {
    if (typeof v === "object" && v !== null) return v as any;
    try { return JSON.parse(v as string); } catch { return {}; }
};

const AVATAR_COLORS = [
    ["#6366F1", "#8B5CF6"], ["#EC4899", "#F43F5E"], ["#F59E0B", "#EF4444"],
    ["#10B981", "#059669"], ["#3B82F6", "#6366F1"], ["#14B8A6", "#06B6D4"],
    ["#F97316", "#EF4444"], ["#8B5CF6", "#A855F7"], ["#06B6D4", "#3B82F6"],
    ["#84CC16", "#10B981"], ["#EC4899", "#A855F7"], ["#F59E0B", "#F97316"],
];
const getGrad = (id: number): [string, string] => AVATAR_COLORS[id % AVATAR_COLORS.length] as [string, string];
const getInitials = (f?: string, l?: string) =>
    `${(f || "S").charAt(0)}${(l || "").charAt(0)}`.toUpperCase();

const STATUS_MAP: Record<string, { color: string; bg: string; label: string }> = {
    approved: { color: "#10B981", bg: "#D1FAE5", label: "Approved" },
    rejected: { color: "#EF4444", bg: "#FEE2E2", label: "Rejected" },
    new: { color: "#6366F1", bg: "#EDE9FE", label: "New" },
    in_progress: { color: "#F59E0B", bg: "#FEF3C7", label: "In Progress" },
};
const getStatus = (s: string) => STATUS_MAP[s] ?? { color: "#94A3B8", bg: "#F1F5F9", label: s };

const formatDate = (d: string) => {
    if (!d) return "";
    const date = new Date(d);
    if (isNaN(date.getTime())) return d;
    const day = date.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[date.getMonth()].toLowerCase();
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
};

const formatDOB = (v: any) => {
    if (!v || v === "0" || v === 0 || v === "Select") return null;
    let d: Date;
    // Handle timestamp strings like "1013020200"
    if (!isNaN(Number(v)) && String(v).length >= 10) {
        d = new Date(Number(v) * 1000);
    } else {
        d = new Date(v);
    }
    if (isNaN(d.getTime())) return v;

    const day = d.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[d.getMonth()].toLowerCase();
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatStrip({ summary, isDark }: { summary: any; isDark: boolean }) {
    const stats = [
        { label: "Total", value: summary?.total ?? 0, color: "#6366F1", icon: "documents-outline" },
        { label: "In Progress", value: summary?.in_progress ?? 0, color: "#F59E0B", icon: "time-outline" },
        { label: "Approved", value: summary?.approved ?? 0, color: "#10B981", icon: "checkmark-circle-outline" },
        { label: "Rejected", value: summary?.rejected ?? 0, color: "#EF4444", icon: "close-circle-outline" },
    ];
    return (
        <View style={[stripStyles.row, { backgroundColor: isDark ? "#13131A" : "#fff", borderColor: isDark ? "#1E1E2E" : "#F1F5F9" }]}>
            {stats.map((s, i) => (
                <React.Fragment key={s.label}>
                    <View style={stripStyles.cell}>
                        <View style={[stripStyles.iconWrap, { backgroundColor: s.color + "18" }]}>
                            <Ionicons name={s.icon as any} size={16} color={s.color} />
                        </View>
                        <Text style={[stripStyles.num, { color: isDark ? "#F1F5F9" : "#0F172A" }]}>{s.value}</Text>
                        <Text style={[stripStyles.lbl, { color: isDark ? "#64748B" : "#94A3B8" }]}>{s.label}</Text>
                    </View>
                    {i < stats.length - 1 && (
                        <View style={[stripStyles.sep, { backgroundColor: isDark ? "#1E1E2E" : "#F1F5F9" }]} />
                    )}
                </React.Fragment>
            ))}
        </View>
    );
}

const stripStyles = StyleSheet.create({
    row: { flexDirection: "row", borderRadius: 20, borderWidth: 1, marginBottom: 20, overflow: "hidden" },
    cell: { flex: 1, alignItems: "center", paddingVertical: 14, gap: 4 },
    iconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 2 },
    num: { fontSize: 18, fontWeight: "900" },
    lbl: { fontSize: 10, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.3 },
    sep: { width: 1, marginVertical: 12 },
});

function SectionCard({
    icon, iconColor, title, rows, isDark,
}: {
    icon: string; iconColor: string; title: string;
    rows: { label: string; value?: any; icon: string; action?: () => void; actionIcon?: string }[];
    isDark: boolean;
}) {
    const valid = rows.filter(r => r.value && r.value !== "" && r.value !== "0" && r.value !== 0);
    if (!valid.length) return null;
    const bg = isDark ? "#13131A" : "#FFFFFF";
    const bdr = isDark ? "#1E1E2E" : "#F1F5F9";
    const sub = isDark ? "#64748B" : "#94A3B8";
    const main = isDark ? "#F1F5F9" : "#0F172A";

    // Format helper to replace "Select" values
    const formatValue = (val: any) => {
        if (val === undefined || val === null) return "";
        const s = String(val).trim();
        const lower = s.toLowerCase();
        if (lower === "select" || lower === "choose..." || lower === "select any one" || lower === "") {
            return "Not Provided";
        }
        return s;
    };

    return (
        <View style={[scStyles.card, { backgroundColor: bg, borderColor: bdr }]}>
            <View style={[scStyles.header, { borderBottomColor: bdr }]}>
                <View style={[scStyles.headerIcon, { backgroundColor: iconColor + "18" }]}>
                    <Ionicons name={icon as any} size={15} color={iconColor} />
                </View>
                <Text style={[scStyles.title, { color: main }]}>{title}</Text>
            </View>
            {rows.map((row, i) => {
                const formattedVal = formatValue(row.value);
                const isPlaceholder = formattedVal === "Not Provided";

                // Only skip if the value is truly empty/null AND it's not one of those "Select" placeholders
                // Wait, the logic should be: if it's "Not Provided", we show it, but if it's basically null or "0", we might skip.
                // Re-evaluating skip logic based on user request "use all info"
                const skip = !row.value && row.value !== 0 && row.value !== "0";
                if (skip) return null;

                return (
                    <TouchableOpacity
                        key={i}
                        onPress={row.action}
                        disabled={!row.action}
                        activeOpacity={0.7}
                        style={[scStyles.row, i === rows.length - 1 && scStyles.lastRow, { borderBottomColor: bdr }]}
                    >
                        <View style={[scStyles.rowIcon, { backgroundColor: isDark ? "#1C1C28" : "#F8FAFF" }]}>
                            <Ionicons name={row.icon as any} size={15} color={sub} />
                        </View>
                        <View style={scStyles.rowText}>
                            <Text style={[scStyles.rowLabel, { color: sub }]}>{row.label}</Text>
                            <Text style={[scStyles.rowValue, { color: isPlaceholder ? (isDark ? "#4B5563" : "#9CA3AF") : main, fontWeight: isPlaceholder ? '400' : '600', fontStyle: isPlaceholder ? 'italic' : 'normal' }]}>
                                {formattedVal}
                            </Text>
                        </View>
                        {row.action && (
                            <View style={[scStyles.actionPill, { backgroundColor: "#6366F118" }]}>
                                <Ionicons name={(row.actionIcon || "chevron-forward") as any} size={13} color="#6366F1" />
                            </View>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const scStyles = StyleSheet.create({
    card: { borderRadius: 20, borderWidth: 1, overflow: "hidden", marginBottom: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
    header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
    headerIcon: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.5 },
    row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1 },
    lastRow: { borderBottomWidth: 0 },
    rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
    rowText: { flex: 1, gap: 2 },
    rowLabel: { fontSize: 11, fontWeight: "500" },
    rowValue: { fontSize: 14, fontWeight: "600" },
    actionPill: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center" },
});

function RecentApplications({ apps, isDark, studentId, studentName }: { apps: any[]; isDark: boolean; studentId: number; studentName: string }) {
    if (!apps?.length) return null;
    const bg = isDark ? "#13131A" : "#FFFFFF";
    const bdr = isDark ? "#1E1E2E" : "#F1F5F9";
    const sub = isDark ? "#64748B" : "#94A3B8";
    const main = isDark ? "#F1F5F9" : "#0F172A";

    const handlePress = (app: any) => {
        router.push({
            pathname: "/(dashboard)/mobilizer/mobilizer-scholarship-details",
            params: {
                scholarshipId: app.scholarship?.id,
                applicationId: app.id,
                status: app.status,
                studentId,
                studentName
            }
        });
    };

    return (
        <View style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingHorizontal: 4 }}>
                <Text style={[raStyles.heading, { color: main, marginBottom: 0 }]}>Recent Applications</Text>

            </View>
            <View style={[raStyles.card, { backgroundColor: bg, borderColor: bdr }]}>
                {apps.map((app, i) => {
                    const st = getStatus(app.status);
                    return (
                        <TouchableOpacity
                            key={app.id}
                            activeOpacity={0.7}
                            onPress={() => handlePress(app)}
                            style={[raStyles.row, i === apps.length - 1 && raStyles.lastRow, { borderBottomColor: bdr }]}
                        >
                            <View style={[raStyles.numBadge, { backgroundColor: isDark ? "#1C1C2A" : "#F8FAFF" }]}>
                                <Ionicons name="document-text" size={14} color="#6366F1" />
                            </View>
                            <View style={raStyles.rowBody}>
                                <Text style={[raStyles.schName, { color: main }]} numberOfLines={1}>
                                    {app.scholarship?.name || "Unknown Scholarship"}
                                </Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <Text style={[raStyles.date, { color: sub }]}>
                                        {formatDate(app.created_at)}
                                    </Text>
                                    <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: sub + "44" }} />
                                    <Text style={[raStyles.date, { color: st.color, fontWeight: '700' }]}>
                                        {st.label}
                                    </Text>
                                </View>
                            </View>
                            <View style={raStyles.chevronWrap}>
                                <Ionicons name="chevron-forward" size={16} color={sub} />
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const raStyles = StyleSheet.create({
    heading: { fontSize: 16, fontWeight: "800", marginBottom: 12, marginLeft: 4 },
    card: { borderRadius: 20, borderWidth: 1, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
    row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 14, borderBottomWidth: 1, gap: 12 },
    lastRow: { borderBottomWidth: 0 },
    numBadge: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
    numText: { color: "#6366F1", fontSize: 12, fontWeight: "800" },
    rowBody: { flex: 1, gap: 3 },
    schName: { fontSize: 14, fontWeight: "700", lineHeight: 20 },
    date: { fontSize: 11, fontWeight: "500" },
    statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, flexShrink: 0 },
    statusText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
    chevronWrap: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function MobilizerStudentProfileScreen() {
    const { isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams();
    const studentId = params.studentId ? Number(params.studentId) : 0;

    const [student, setStudent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStudentProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            const authDataStr = await AsyncStorage.getItem("authData");
            if (!authDataStr) { setError("Authentication required"); setLoading(false); return; }
            const { token } = JSON.parse(authDataStr);
            const response = await getMobilizerStudentProfile(token, studentId);
            if (response.success && response.data) {
                const d = response.data.student || response.data;
                if (d.custom_fields) d.parsed_custom_fields = safeParse(d.custom_fields);
                setStudent(d);
            } else {
                setError(response.error || response.message || "Failed to load profile");
            }
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(useCallback(() => { if (studentId) fetchStudentProfile(); }, [studentId]));

    const grad = student ? getGrad(student.id) : (["#6366F1", "#8B5CF6"] as [string, string]);

    const sections = useMemo(() => {
        if (!student) return null;
        const cf = student.parsed_custom_fields || {};
        const ad = student.academic_details?.[0] || {};
        const handleCall = (n: string) => Linking.openURL(`tel:${n}`);
        const handleEmail = (e: string) => Linking.openURL(`mailto:${e}`);

        const flbk = (keys: string[], defaultVal: any = null) => {
            for (const k of keys) {
                const v = cf[k];
                if (v && String(v).trim() !== "" && !["select", "choose...", "select any one", "0", "nan"].includes(String(v).toLowerCase().trim())) {
                    return v;
                }
            }
            return defaultVal || cf[keys[0]];
        };

        const fi = safeParse(student.financial_info);
        const usedKeys = new Set([
            "Gender", "gender", "marital_status", "DOB", "date_of_birth", "date_of_birth_in_aadhar_card",
            "Religion", "religion", "Caste", "caste", "cast_in_the_caste_certificate",
            "category", "Category", "Caste_Category", "father", "father_name", "mother",
            "mother_name", "Family_income", "income_in_income_certificate", "income",
            "mobile", "phone_number", "whatsapp_number", "city", "City", "district",
            "domicile_district", "domicile_place_in_domicile", "College_District",
            "State", "state", "State_Name", "Village", "village", "house_detail", "area", "pincode", "address",
            "bank_name", "accountholder", "account_number", "ifsc", "account_type", "kyc", "kyc_status", "bank_branch", "branch_name", "bank_branch_name",
            "course", "course_name_1", "current_course_in_fee_receipt", "stream_in_12th",
            "course_stream_1", "university", "college_name", "college_university_name_1",
            "current_institute_name_in_fee_receipt", "grade_in_cgpa_1", "cgpa",
            "grade_in_percentage_1", "percentage", "session", "academic_session",
            "year_of_course", "current_course_year_in_fee_receipt",
            "expected_academic_end_date_1", "graduation_year", "stem_non_stem",
            "course_category_1", "12th_board", "board_12", "12th_passing_year",
            "percentage_12", "last_year_marksheet_percentage", "passing_10th",
            "board_10", "10th", "percentage_10", "name_in_aadhar_card", "aadhar_name",
            "aadhar_card", "idnumber", "aachar_card_number", "income_certificate",
            "income_cert_no", "issue_date_of_income_certificate",
            "issue_date_of_domicile_certificate", "Registering_as", "application_type",
            "source", "how_did_you_hear", "department", "marks_10_type", "marks_12_type",
            "marks_graduation_type"
        ]);

        const extraRows = Object.keys(cf)
            .filter(key => !usedKeys.has(key) && cf[key] && String(cf[key]).trim() !== "" && !["select", "choose...", "0", "nan"].includes(String(cf[key]).toLowerCase().trim()))
            .map(key => {
                const humanLabel = key.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
                return {
                    label: humanLabel,
                    value: String(cf[key]).trim(),
                    icon: "extension-puzzle-outline"
                };
            });

        const rawIdNum = student.idnumber || cf.idnumber || cf.student_id || cf.application_no || cf.reg_no;
        const studentIdDisplay = (rawIdNum && String(rawIdNum).trim() !== "")
            ? String(rawIdNum).trim()
            : ((student.id || studentId) ? (String(student.id || studentId).startsWith("YDFADM") ? String(student.id || studentId) : `YDFADM${student.id || studentId}`) : "");

        const list = [
            {
                tabId: "personal",
                icon: "person-circle-outline", iconColor: "#6366F1", title: "Personal Details",
                rows: [
                    { label: "Student ID", value: studentIdDisplay, icon: "id-card-outline" },
                    { label: "Full Name", value: student.fullname, icon: "person-outline" },
                    { label: "Username", value: student.username, icon: "at-outline" },
                    { label: "Gender", value: flbk(["Gender", "gender"]), icon: "transgender-outline" },
                    { label: "Marital Status", value: flbk(["marital_status"]), icon: "heart-outline" },
                    { label: "Date of Birth", value: formatDOB(flbk(["DOB", "date_of_birth", "date_of_birth_in_aadhar_card"])), icon: "calendar-outline" },
                    { label: "Religion", value: flbk(["Religion", "religion"]), icon: "moon-outline" },
                    { label: "Caste", value: flbk(["Caste", "caste", "cast_in_the_caste_certificate"]), icon: "people-outline" },
                    { label: "Category", value: flbk(["category", "Category", "Caste_Category"]), icon: "bookmark-outline" },
                    { label: "Father's Name", value: flbk(["father", "father_name"]), icon: "male-outline" },
                    { label: "Mother's Name", value: flbk(["mother", "mother_name"]), icon: "female-outline" },
                    { label: "Family Income", value: flbk(["Family_income", "income_in_income_certificate", "income"]), icon: "cash-outline" },
                ],
            },
            {
                tabId: "personal",
                icon: "call-outline", iconColor: "#10B981", title: "Contact Information",
                rows: [
                    { label: "Primary Phone", value: student.phone1, icon: "call-outline", action: () => handleCall(student.phone1), actionIcon: "call" },
                    { label: "Secondary Phone", value: student.phone2 || flbk(["mobile", "phone_number", "whatsapp_number"]), icon: "phone-portrait-outline" },
                    { label: "Email Address", value: student.email, icon: "mail-outline", action: () => handleEmail(student.email), actionIcon: "mail" },
                    { label: "City", value: student.city || flbk(["city", "City"]), icon: "location-outline" },
                    { label: "District", value: flbk(["district", "domicile_district", "domicile_place_in_domicile", "College_District"]), icon: "map-outline" },
                    { label: "State", value: flbk(["State", "state", "State_Name"]), icon: "earth-outline" },
                    { label: "House Number / Name", value: flbk(["house_detail"]), icon: "home-outline" },
                    { label: "Area / Locality", value: flbk(["area"]), icon: "map-outline" },
                    { label: "Village / City / Town", value: flbk(["Village", "village"]), icon: "location-outline" },
                    { label: "Pincode", value: flbk(["pincode"]), icon: "pin-outline" },
                    { label: "Address", value: student.address, icon: "navigate-outline" },
                ],
            },
            {
                tabId: "academic",
                icon: "school-outline", iconColor: "#F59E0B", title: "Current Education",
                rows: [
                    { label: "Course Name", value: ad.course_name || flbk(["course", "course_name_1", "current_course_in_fee_receipt"]), icon: "school-outline" },
                    { label: "Major / Stream", value: ad.major || flbk(["stream_in_12th", "course_stream_1"]), icon: "flask-outline" },
                    { label: "Institution", value: student.institution || ad.institution || flbk(["university", "college_name", "college_university_name_1", "current_institute_name_in_fee_receipt"]), icon: "business-outline" },
                    { label: "Current CGPA", value: ad.cgpa || flbk(["grade_in_cgpa_1", "cgpa"]), icon: "star-outline" },
                    { label: "Percentage %", value: ad.percentage || flbk(["grade_in_percentage_1", "percentage"]), icon: "pie-chart-outline" },
                    { label: "Academic Session", value: flbk(["session", "academic_session"]), icon: "time-outline" },
                    { label: "Course Year", value: flbk(["year_of_course", "current_course_year_in_fee_receipt"]) || ad.academic_year, icon: "calendar-number-outline" },
                    { label: "Exp. Graduation", value: ad.graduation_year || flbk(["expected_academic_end_date_1", "graduation_year"]), icon: "school-outline" },
                    { label: "Academic Type", value: flbk(["stem_non_stem", "course_category_1"]), icon: "hardware-chip-outline" },
                ],
            },
            {
                tabId: "academic",
                icon: "library-outline", iconColor: "#EC4899", title: "Education History",
                rows: [
                    { label: "12th Board", value: flbk(["12th_board", "board_12"]), icon: "library-outline" },
                    { label: "12th Stream", value: flbk(["stream_in_12th"]), icon: "flask-outline" },
                    { label: "12th Passing Year", value: flbk(["12th_passing_year"]), icon: "calendar-outline" },
                    { label: "12th Percentage", value: flbk(["percentage_12", "last_year_marksheet_percentage"]), icon: "pie-chart-outline" },
                    { label: "10th Board", value: flbk(["passing_10th", "board_10"]), icon: "book-outline" },
                    { label: "10th Percentage", value: flbk(["10th", "percentage_10"]), icon: "star-half-outline" },
                ],
            },
            {
                tabId: "financial",
                icon: "cash-outline", iconColor: "#10B981", title: "Financial & Bank Details",
                rows: [
                    { label: "Bank Name", value: fi.bank_name || flbk(["bank_name", "bankName"]), icon: "business-outline" },
                    { label: "Account Holder", value: fi.accountholder || flbk(["accountholder", "account_holder_name", "accountHolderName"]), icon: "person-outline" },
                    { label: "Account Number", value: fi.account_number || flbk(["account_number", "bank_account_no", "bankAccountNo"]), icon: "card-outline" },
                    { label: "IFSC Code", value: fi.ifsc || flbk(["ifsc", "ifsc_code", "ifscCode"]), icon: "barcode-outline" },
                    { label: "Account Type", value: fi.account_type || flbk(["account_type", "accountType"]), icon: "wallet-outline" },
                    { label: "Bank Branch Name", value: fi.bank_branch || flbk(["bank_branch", "branch_name", "bank_branch_name"]), icon: "git-branch-outline" },
                    { label: "KYC Status", value: fi.kyc || flbk(["kyc", "kyc_status"]), icon: "shield-checkmark-outline" },
                    { label: "Family Income", value: flbk(["Family_income", "income_in_income_certificate", "income"]), icon: "cash-outline" },
                ],
            },
            {
                tabId: "documents",
                icon: "card-outline", iconColor: "#3B82F6", title: "Documents & Registry",
                rows: [
                    { label: "Aadhar Name", value: flbk(["name_in_aadhar_card", "aadhar_name"]), icon: "person-circle-outline" },
                    { label: "Aadhar ID", value: flbk(["aadhar_card", "idnumber", "aachar_card_number"]), icon: "card-outline" },
                    { label: "Aadhar DOB", value: formatDOB(flbk(["date_of_birth_in_aadhar_card"])), icon: "calendar-clear-outline" },
                    { label: "Income Limit", value: flbk(["Family_income", "income"]), icon: "cash-outline" },
                    { label: "Income Cert ID", value: flbk(["income_certificate", "income_cert_no"]), icon: "document-text-outline" },
                    { label: "Income Cert Date", value: formatDOB(flbk(["issue_date_of_income_certificate"])), icon: "calendar-outline" },
                    { label: "Domicile Cert Date", value: formatDOB(flbk(["issue_date_of_domicile_certificate"])), icon: "calendar-number-outline" },
                    { label: "Registered As", value: flbk(["Registering_as", "application_type"]), icon: "information-circle-outline" },
                    { label: "Source", value: flbk(["source", "how_did_you_hear"]), icon: "search-outline" },
                    { label: "Department", value: student.department || flbk(["department"]), icon: "layers-outline" },
                ],
            },
        ];

        if (extraRows.length > 0) {
            list.push({
                tabId: "documents",
                icon: "extension-puzzle-outline",
                iconColor: "#8B5CF6",
                title: "Additional Profile Details",
                rows: extraRows,
            });
        }

        return list;
    }, [student]);

    const PROFILE_TABS = [
        { id: "personal", label: "Personal", icon: "person-outline", color: "#4CAF50" },
        { id: "academic", label: "Academic", icon: "school-outline", color: "#2196F3" },
        { id: "financial", label: "Financial", icon: "cash-outline", color: "#10B981" },
        { id: "documents", label: "Documents", icon: "document-text-outline", color: "#FF9800" },
    ];
    const [activeTab, setActiveTab] = useState<"personal" | "academic" | "financial" | "documents">("personal");

    const bg = isDark ? "#0A0A0F" : "#F4F6FF";

    return (
        <View style={[styles.root, { backgroundColor: bg }]}>
            <StatusBar barStyle="light-content" />

            <AppHeader
                title="Student Details"
                onBack={() => router.back()}
                rightElement={
                    <TouchableOpacity
                        onPress={() => router.push({ pathname: "/(dashboard)/mobilizer/mobilizer-edit-student", params: { studentId } })}
                        style={{
                            backgroundColor: isDark ? "rgba(255,255,255,0.12)" : "#6366F115",
                            paddingHorizontal: 14,
                            paddingVertical: 8,
                            borderRadius: 12,
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 6,
                            marginRight: -4
                        }}
                    >
                        <Ionicons name="create" size={16} color={isDark ? "#fff" : "#6366F1"} />
                        <Text style={{ color: isDark ? "#fff" : "#6366F1", fontSize: 12, fontWeight: "800", textTransform: 'uppercase', letterSpacing: 0.5 }}>Edit</Text>
                    </TouchableOpacity>
                }
            />

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#6366F1" />
                    <Text style={[styles.centerText, { color: isDark ? "#64748B" : "#9CA3AF" }]}>
                        Fetching profile…
                    </Text>
                </View>
            ) : error ? (
                <View style={styles.center}>
                    <View style={styles.errorIconWrap}>
                        <Ionicons name="alert-circle-outline" size={40} color="#EF4444" />
                    </View>
                    <Text style={[styles.centerText, { color: isDark ? "#F1F5F9" : "#0F172A" }]}>{error}</Text>
                    <Button title="Try Again" onPress={fetchStudentProfile} style={{ marginTop: 20, minWidth: 140 }} />
                </View>
            ) : !student ? (
                <View style={styles.center}>
                    <Text style={{ color: isDark ? "#64748B" : "#9CA3AF" }}>No data available</Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 28 }]}
                    showsVerticalScrollIndicator={false}
                >
                    {/* ── Hero Banner ── */}
                    <LinearGradient
                        colors={[grad[0], grad[1]]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={styles.hero}
                    >
                        {/* Avatar */}
                        <View style={styles.avatarRing}>
                            {student.picture ? (
                                <Image source={{ uri: student.picture }} style={styles.avatarImg} contentFit="cover" transition={400} />
                            ) : (
                                <LinearGradient colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]} style={styles.avatarFallback}>
                                    <Text style={styles.avatarInitials}>{getInitials(student.firstname, student.lastname)}</Text>
                                </LinearGradient>
                            )}
                        </View>

                        {/* Name + meta */}
                        <Text style={styles.heroName}>
                            {student.fullname || `${student.firstname} ${student.lastname}`}
                        </Text>
                        {student.institution ? (
                            <View style={styles.heroPill}>
                                <Ionicons name="business-outline" size={12} color="rgba(255,255,255,0.8)" />
                                <Text style={styles.heroPillText} numberOfLines={1}>{String(student.institution).trim()}</Text>
                            </View>
                        ) : null}
                        {student.city ? (
                            <View style={[styles.heroPill, { marginTop: 4 }]}>
                                <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.8)" />
                                <Text style={styles.heroPillText}>{String(student.city).trim()}, {student.country || "IN"}</Text>
                            </View>
                        ) : null}

                        {/* Active badge */}
                        <View style={styles.activeBadge}>
                            <View style={styles.activeDot} />
                            <Text style={styles.activeText}>Active Student</Text>
                        </View>

                        {/* Quick actions */}
                        <View style={styles.quickActions}>
                            <View style={{ flexDirection: "row", gap: 10, width: '100%', marginBottom: 10 }}>
                                <TouchableOpacity
                                    style={styles.qaBtn}
                                    activeOpacity={0.8}
                                    onPress={() => Linking.openURL(`tel:${student.phone1 || student.parsed_custom_fields?.phone_number}`)}
                                >
                                    <View style={[styles.qaIconPill, { backgroundColor: grad[0] + "15" }]}>
                                        <Ionicons name="call" size={18} color={grad[0]} />
                                    </View>
                                    <Text style={[styles.qaBtnText, { color: grad[0] }]}>Call</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.qaBtn}
                                    activeOpacity={0.8}
                                    onPress={() => Linking.openURL(`mailto:${student.email}`)}
                                >
                                    <View style={[styles.qaIconPill, { backgroundColor: grad[0] + "15" }]}>
                                        <Ionicons name="mail" size={18} color={grad[0]} />
                                    </View>
                                    <Text style={[styles.qaBtnText, { color: grad[0] }]}>Email</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.qaBtn}
                                    activeOpacity={0.8}
                                    onPress={() => router.push({ pathname: "/(dashboard)/mobilizer/mobilizer-edit-student", params: { studentId } })}
                                >
                                    <View style={[styles.qaIconPill, { backgroundColor: grad[0] + "15" }]}>
                                        <Ionicons name="create" size={18} color={grad[0]} />
                                    </View>
                                    <Text style={[styles.qaBtnText, { color: grad[0] }]}>Edit</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={{ flexDirection: "row", gap: 10, width: '100%' }}>
                                <TouchableOpacity
                                    style={styles.qaBtn}
                                    activeOpacity={0.8}
                                    onPress={() =>
                                        router.push({
                                            pathname: "/(dashboard)/mobilizer/student-scholarships",
                                            params: { studentId: student.id, studentName: student.fullname || `${student.firstname} ${student.lastname}` },
                                        })
                                    }
                                >
                                    <View style={[styles.qaIconPill, { backgroundColor: grad[0] + "15" }]}>
                                        <Ionicons name="school" size={18} color={grad[0]} />
                                    </View>
                                    <Text style={[styles.qaBtnText, { color: grad[0] }]}>Scholarships</Text>
                                </TouchableOpacity>

                            </View>
                        </View>
                    </LinearGradient>

                    {/* ── Application Stats ── */}
                    <StatStrip summary={student.applications_summary} isDark={isDark} />

                    {/* ── Recent Applications ── */}
                    <RecentApplications
                        apps={student.recent_applications}
                        isDark={isDark}
                        studentId={student.id}
                        studentName={student.fullname || `${student.firstname} ${student.lastname}`}
                    />

                    {/* ── Navigation Tabs ── */}
                    <View style={{ marginBottom: 16 }}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 2 }}>
                            {PROFILE_TABS.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <TouchableOpacity
                                        key={tab.id}
                                        onPress={() => setActiveTab(tab.id as any)}
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            gap: 8,
                                            paddingHorizontal: 16,
                                            paddingVertical: 10,
                                            borderRadius: 20,
                                            borderWidth: 1,
                                            backgroundColor: isActive ? tab.color : (isDark ? "rgba(255,255,255,0.08)" : "#fff"),
                                            borderColor: isActive ? tab.color : (isDark ? "rgba(255,255,255,0.15)" : "#E2E8F0"),
                                        }}
                                    >
                                        <Ionicons name={tab.icon as any} size={16} color={isActive ? "#fff" : (isDark ? "#94A3B8" : "#64748B")} />
                                        <Text style={{ fontSize: 13, color: isActive ? "#fff" : (isDark ? "#F1F5F9" : "#0F172A"), fontWeight: isActive ? "700" : "600", textTransform: "capitalize" }}>
                                            {tab.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>

                    {/* ── Info sections (Filtered by active tab) ── */}
                    {sections?.filter(s => (s as any).tabId === activeTab)?.map((s) => (
                        <SectionCard key={s.title} {...s} isDark={isDark} />
                    ))}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
    centerText: { fontSize: 14, fontWeight: "500", textAlign: "center" },
    errorIconWrap: { width: 72, height: 72, borderRadius: 20, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center", marginBottom: 4 },
    scroll: { paddingHorizontal: 16, paddingTop: 20 },

    // Hero
    hero: {
        borderRadius: 24, marginBottom: 20, paddingTop: 28,
        paddingBottom: 20, paddingHorizontal: 20, alignItems: "center",
        overflow: "hidden",
    },
    avatarRing: {
        width: 90, height: 90, borderRadius: 28,
        borderWidth: 3, borderColor: "rgba(255,255,255,0.5)",
        overflow: "hidden", marginBottom: 14,
        shadowColor: "#000", shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2, shadowRadius: 12, elevation: 8,
    },
    avatarImg: { width: "100%", height: "100%" },
    avatarFallback: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center" },
    avatarInitials: { color: "#fff", fontSize: 30, fontWeight: "900" },
    heroName: { color: "#fff", fontSize: 22, fontWeight: "900", letterSpacing: -0.3, textAlign: "center", marginBottom: 8 },
    heroPill: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 2 },
    heroPillText: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "500" },
    activeBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(255,255,255,0.18)", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, marginTop: 10, marginBottom: 16 },
    activeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#4ADE80" },
    activeText: { color: "#fff", fontSize: 12, fontWeight: "700" },

    // Quick actions
    quickActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12, width: '100%' },
    qaBtn: {
        flex: 1,
        flexDirection: "row", alignItems: "center", gap: 8,
        backgroundColor: "rgba(255,255,255,0.95)",
        paddingHorizontal: 12, paddingVertical: 14, borderRadius: 16,
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1, shadowRadius: 4, elevation: 3,
    },
    qaIconPill: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    qaBtnText: { flex: 1, fontSize: 9, fontWeight: "800", textTransform: 'uppercase', letterSpacing: 0.2 },
});
