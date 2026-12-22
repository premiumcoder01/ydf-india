import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { Stack } from "expo-router";
import { StatusBar } from "react-native";


function RootLayoutContent() {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor="transparent"
        translucent
      />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Auth screens */}
        <Stack.Screen name="(auth)/welcome" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/sign-in" options={{ title: "Sign in" }} />
        <Stack.Screen name="(auth)/sign-up" options={{ title: "Create account" }} />
        <Stack.Screen name="(auth)/forgot" options={{ title: "Forgot password" }} />
        <Stack.Screen name="(auth)/otp" options={{ title: "Verify OTP" }} />
        <Stack.Screen name="(auth)/reset" options={{ title: "Reset password" }} />
        <Stack.Screen name="(auth)/roles" options={{ title: "Select role" }} />

        {/* Dashboard screens */}
        <Stack.Screen name="(dashboard)/student-mobilizer" options={{ title: "Student Mobilizer Dashboard" }} />
        <Stack.Screen name="(dashboard)/application-reviewer" options={{ title: "Application Reviewer Dashboard" }} />
        <Stack.Screen name="(dashboard)/scholarship-provider" options={{ title: "Scholarship Provider Dashboard" }} />
        <Stack.Screen name="(dashboard)/student-dashboard" options={{ title: "Student Dashboard" }} />
        <Stack.Screen name="(dashboard)/back-office-operations" options={{ title: "Back Office Operations" }} />

        {/* Back Office Operations Screens */}
        <Stack.Screen name="(dashboard)/back-office/applications" options={{ title: "Application Queue" }} />
        <Stack.Screen name="(dashboard)/back-office/documents" options={{ title: "Document Verification" }} />
        <Stack.Screen name="(dashboard)/back-office/mobilizer-kyc" options={{ title: "Mobilizer KYC" }} />
        <Stack.Screen name="(dashboard)/back-office/duplicates" options={{ title: "Duplicate Screening" }} />
        <Stack.Screen name="(dashboard)/back-office/bulk-operations" options={{ title: "Bulk Operations" }} />
        <Stack.Screen name="(dashboard)/back-office/renewals" options={{ title: "Renewals & Doc Expiry" }} />
        <Stack.Screen name="(dashboard)/back-office/reports" options={{ title: "Reports & Audit" }} />
        <Stack.Screen name="(dashboard)/back-office/profile" options={{ title: "Profile & Permissions" }} />

        {/* Field Outreach Operations Screens */}
        <Stack.Screen name="(dashboard)/field-outreach-operations" options={{ title: "Field Outreach Operations" }} />
        <Stack.Screen name="(dashboard)/field-outreach/mobilizers" options={{ title: "Mobilizer Network" }} />
        <Stack.Screen name="(dashboard)/field-outreach/students" options={{ title: "Field Student Onboarding" }} />
        <Stack.Screen name="(dashboard)/field-outreach/follow-ups" options={{ title: "Document Follow-ups" }} />
        <Stack.Screen name="(dashboard)/field-outreach/bulk-intake" options={{ title: "Bulk Field Intake" }} />
        <Stack.Screen name="(dashboard)/field-outreach/reports" options={{ title: "Outreach Reports & KPIs" }} />
        <Stack.Screen name="(dashboard)/field-outreach/profile" options={{ title: "Profile & Permissions" }} />

        {/* M&E / Program Lead Screens */}
        <Stack.Screen name="(dashboard)/me-dashboard" options={{ title: "M&E / Program Lead" }} />
        <Stack.Screen name="(dashboard)/me/approvals" options={{ title: "Stage 4: M&E Queue" }} />
        <Stack.Screen name="(dashboard)/me/impact" options={{ title: "Cohort & Impact Analytics" }} />
        <Stack.Screen name="(dashboard)/me/renewals" options={{ title: "Renewal & Continuation" }} />
        <Stack.Screen name="(dashboard)/me/reports" options={{ title: "Impact Reports & Exports" }} />
        <Stack.Screen name="(dashboard)/me/profile" options={{ title: "Profile & Permissions" }} />

        {/* Finance Screens */}
        <Stack.Screen name="(dashboard)/finance-dashboard" options={{ title: "Finance Console" }} />
        <Stack.Screen name="(dashboard)/finance/penny-drop" options={{ title: "₹1 Penny-Drop Check" }} />
        <Stack.Screen name="(dashboard)/finance/disbursements" options={{ title: "Batch Disbursement" }} />
        <Stack.Screen name="(dashboard)/finance/claims" options={{ title: "Multi-Installment Claims" }} />
        <Stack.Screen name="(dashboard)/finance/reconciliation" options={{ title: "Bank & API Reconciliation" }} />
        <Stack.Screen name="(dashboard)/finance/reports" options={{ title: "Financial Reports" }} />
        <Stack.Screen name="(dashboard)/finance/profile" options={{ title: "Profile & Permissions" }} />

        {/* Alumni Screens */}
        <Stack.Screen name="(dashboard)/alumni-dashboard" options={{ title: "Alumni Portal" }} />
        <Stack.Screen name="(dashboard)/alumni/scholarship-history" options={{ title: "Linked Scholarship History" }} />
        <Stack.Screen name="(dashboard)/alumni/events" options={{ title: "Events & Webinars Board" }} />
        <Stack.Screen name="(dashboard)/alumni/volunteering" options={{ title: "Volunteering Points Ledger" }} />
        <Stack.Screen name="(dashboard)/alumni/profile" options={{ title: "Alumni Profile" }} />

        {/* Support Role Screens */}
        <Stack.Screen name="(dashboard)/support-dashboard" options={{ title: "Support Console" }} />
        <Stack.Screen name="(dashboard)/support/tickets" options={{ title: "All Support Tickets" }} />
        <Stack.Screen name="(dashboard)/support/handovers" options={{ title: "Chatbot Human Handovers" }} />
        <Stack.Screen name="(dashboard)/support/calls" options={{ title: "Helpline & Call Logs" }} />
        <Stack.Screen name="(dashboard)/support/notifications" options={{ title: "Message Delivery Logs" }} />
        <Stack.Screen name="(dashboard)/support/profile" options={{ title: "Profile & Permissions" }} />

        {/* Student Module Screens */}
        <Stack.Screen name="(dashboard)/student/student-scholarship-listing" options={{ title: "Browse Scholarships" }} />
        <Stack.Screen name="(dashboard)/student/student-scholarship-details" options={{ title: "Scholarship Details" }} />
        <Stack.Screen name="(dashboard)/student/student-apply-form" options={{ title: "Apply for Scholarship" }} />
        <Stack.Screen name="(dashboard)/student/student-document-upload" options={{ title: "Document Upload" }} />
        <Stack.Screen name="(dashboard)/student/student-installment-claims" options={{ title: "Installment Claims" }} />
        <Stack.Screen name="(dashboard)/student/student-application-status" options={{ title: "Application Status" }} />
        <Stack.Screen name="(dashboard)/student/student-notifications" options={{ title: "Notifications" }} />
        <Stack.Screen name="(dashboard)/student/student-calendar" options={{ title: "Calendar & Reminders" }} />
        <Stack.Screen name="(dashboard)/student/student-profile" options={{ title: "Profile & Settings" }} />
        <Stack.Screen name="(dashboard)/student/student-profile-personal" options={{ title: "Personal Information" }} />
        <Stack.Screen name="(dashboard)/student/student-profile-academic" options={{ title: "Academic Details" }} />
        <Stack.Screen name="(dashboard)/student/student-profile-settings" options={{ title: "Settings" }} />
        <Stack.Screen name="(dashboard)/student/student-profile-about" options={{ title: "About & Support" }} />

        {/* Reviewer Module Screens */}
        <Stack.Screen name="(dashboard)/reviewer/notifications" options={{ title: "Reviewer Notifications" }} />
        <Stack.Screen name="(dashboard)/reviewer/applications" options={{ title: "All Applications" }} />
        <Stack.Screen name="(dashboard)/reviewer/application-details" options={{ title: "Application Details" }} />
        <Stack.Screen name="(dashboard)/reviewer/documents" options={{ title: "Check Documents" }} />
        <Stack.Screen name="(dashboard)/reviewer/reports" options={{ title: "Reports" }} />
        <Stack.Screen name="(dashboard)/reviewer/profile" options={{ title: "Profile" }} />
        <Stack.Screen name="(dashboard)/reviewer/settings" options={{ title: "Settings" }} />
        <Stack.Screen name="(dashboard)/reviewer/help-support" options={{ title: "Help & Support" }} />
        <Stack.Screen name="(dashboard)/reviewer/contact-support" options={{ title: "Contact Support" }} />
        <Stack.Screen name="(dashboard)/reviewer/terms-conditions" options={{ title: "Terms & Conditions" }} />
        <Stack.Screen name="(dashboard)/reviewer/about" options={{ title: "About" }} />

        {/* Provider Module Screens */}
        <Stack.Screen name="(dashboard)/provider/scholarship-details" options={{ title: "Scholarship Details" }} />
        <Stack.Screen name="(dashboard)/provider/add-scholarship" options={{ title: "Add Scholarship" }} />
        <Stack.Screen name="(dashboard)/provider/applicants" options={{ title: "Applicants" }} />
        <Stack.Screen name="(dashboard)/provider/applicant-details" options={{ title: "Applicant Details" }} />
        <Stack.Screen name="(dashboard)/provider/kyc" options={{ title: "KYC" }} />
        <Stack.Screen name="(dashboard)/provider/notifications" options={{ title: "Provider Notifications" }} />
        <Stack.Screen name="(dashboard)/provider/profile" options={{ title: "Provider Profile" }} />
        <Stack.Screen name="(dashboard)/provider/reports" options={{ title: "Reports & Analytics" }} />

        {/* Mobilizer Module Screens */}
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-scholarship-listing" options={{ title: "Scholarships" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-bookmarked-scholarships" options={{ title: "Bookmarked Scholarships" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-scholarship-details" options={{ title: "Scholarship Details" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-apply-form" options={{ title: "Apply for Scholarship" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-applications" options={{ title: "My Applications" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-students" options={{ title: "My Students" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-student-profile" options={{ title: "Student Profile" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-notifications" options={{ title: "Notifications" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-profile" options={{ title: "My Profile" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-account" options={{ title: "Account Details" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-privacy" options={{ title: "Privacy & Security" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-help" options={{ title: "Help & Support" }} />
        <Stack.Screen name="(dashboard)/mobilizer/mobilizer-about" options={{ title: "About App" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}

