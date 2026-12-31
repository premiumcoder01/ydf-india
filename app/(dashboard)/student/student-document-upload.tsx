import { AppHeader, Button } from "@/components";
import OcrPrefillCard from "@/components/OcrPrefillCard";
import { useTheme } from "@/context/ThemeContext";
import { API_CONFIG } from "@/utils/apiConfig";
import { getUserProfile } from "@/utils/api";
import { exchangeAuthorizationCodeForToken, loginWithDigiLocker, useDigiLockerWebView } from "@/utils/digilockerAuth";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import * as Sharing from "expo-sharing";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  NativeModules
} from "react-native";
import WebView from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";

let SafePdfComponent: any = null;
try {
  SafePdfComponent = require("react-native-pdf").default;
} catch (e) {
  console.warn("Native PDF module not available:", e);
}




type Document = {
  id: number;
  name: string; // The "Save as" name provided by user
  fileType: string;
  mimeType: string;
  uri: string;
  size: string;
  uploadDate: string;
};

type TrackedDocStatus =
  | "Verified"
  | "Needs Re-upload"
  | "Manual Verification"
  | "Expiring Soon"
  | "Expired";

type TrackedDocItem = {
  id: string;
  docType: string;
  attemptsUsed: number;
  maxAttempts: number;
  status: TrackedDocStatus;
  expiryDate: string;
  expiryNote: string;
  isExpired?: boolean;
  isExpiringSoon?: boolean;
  lastFileName?: string;
};

const MAX_DOC_ATTEMPTS = 3;
const DOC_TRACKING_STORAGE_KEY = "ydf_student_doc_tracking_v1";

const INITIAL_TRACKED_DOCS: TrackedDocItem[] = [
  {
    id: "income-cert",
    docType: "Family Income Certificate",
    attemptsUsed: 2,
    maxAttempts: MAX_DOC_ATTEMPTS,
    status: "Expiring Soon",
    expiryDate: "15 Jan 2027",
    expiryNote: "Expires in 17 days",
    isExpiringSoon: true,
    lastFileName: "Income_Cert_2025.pdf",
  },
  {
    id: "bonafide-cert",
    docType: "College Bonafide / Fee Receipt",
    attemptsUsed: 1,
    maxAttempts: MAX_DOC_ATTEMPTS,
    status: "Expired",
    expiryDate: "10 Dec 2026",
    expiryNote: "Expired 19 days ago",
    isExpired: true,
    lastFileName: "Bonafide_Sem2.pdf",
  },
  {
    id: "marksheet-cert",
    docType: "Latest Academic Marksheet",
    attemptsUsed: 3,
    maxAttempts: MAX_DOC_ATTEMPTS,
    status: "Manual Verification",
    expiryDate: "30 Jun 2027",
    expiryNote: "Valid till 30 Jun 2027",
    lastFileName: "Marksheet_Sem3_v3.pdf",
  },
  {
    id: "aadhaar-kyc",
    docType: "Aadhaar / Identity Proof",
    attemptsUsed: 1,
    maxAttempts: MAX_DOC_ATTEMPTS,
    status: "Verified",
    expiryDate: "No Expiry",
    expiryNote: "Verified via DigiLocker",
    lastFileName: "Aadhaar_DigiLocker.pdf",
  },
];

type DigiLockerFileItem = {
  type: "file" | "dir";
  name: string;
  mime: string;
  uri: string;
  date?: string;
  size?: string | number;
  itemsCount?: string | number;
  issuer?: string;
  description?: string;
  id?: string;
  parent?: string;
};


export default function DocumentUploadScreen() {
  const { isDark, colors } = useTheme();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedFile, setSelectedFile] = useState<{
    uri: string;
    name: string;
    mimeType: string;
    size: number;
  } | null>(null);
  const [saveAsName, setSaveAsName] = useState("");
  const [authorName, setAuthorName] = useState("Student Ydf");
  const inset = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [digilockerFiles, setDigilockerFiles] = useState<DigiLockerFileItem[]>([]);
  const [digilockerModalVisible, setDigilockerModalVisible] = useState(false);
  const [digilockerLoading, setDigilockerLoading] = useState(false);
  const [digilockerAccessToken, setDigilockerAccessToken] = useState<string | null>(null);
  const [digilockerHistory, setDigilockerHistory] = useState<{ id: string; name: string }[]>([]);
  const [downloadingUri, setDownloadingUri] = useState<string | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewFile, setPreviewFile] = useState<{
    uri: string;
    mime: string;
    name: string;
    isUploaded?: boolean;
  } | null>(null);
  const [savingPreview, setSavingPreview] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const [trackedDocs, setTrackedDocs] = useState<TrackedDocItem[]>(INITIAL_TRACKED_DOCS);
  const [trackerExpanded, setTrackerExpanded] = useState(true);
  const { WebViewComponent, show: showWebView } = useDigiLockerWebView();

  const loadTrackedDocs = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(DOC_TRACKING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTrackedDocs(parsed);
        }
      }
    } catch {
      // fallback to defaults
    }
  }, []);

  const handleTrackedReupload = async (docItem: TrackedDocItem) => {
    if (docItem.attemptsUsed >= docItem.maxAttempts) {
      Alert.alert(
        "Manual Verification Required",
        `You have reached the ${docItem.maxAttempts}/${docItem.maxAttempts} upload attempt limit for ${docItem.docType}. Back Office Operations will manually verify this document.`
      );
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        multiple: false,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      const nextAttempts = Math.min(docItem.maxAttempts, docItem.attemptsUsed + 1);
      const hitLimit = nextAttempts >= docItem.maxAttempts;

      const updatedList: TrackedDocItem[] = trackedDocs.map((item) => {
        if (item.id !== docItem.id) return item;
        return {
          ...item,
          attemptsUsed: nextAttempts,
          lastFileName: asset.name,
          isExpired: false,
          isExpiringSoon: false,
          expiryDate: "31 Dec 2027",
          expiryNote: hitLimit
            ? "3/3 cap reached • Sent to Back Office"
            : "Renewed • Valid till 31 Dec 2027",
          status: hitLimit ? "Manual Verification" : "Verified",
        };
      });

      setTrackedDocs(updatedList);
      await AsyncStorage.setItem(DOC_TRACKING_STORAGE_KEY, JSON.stringify(updatedList));

      if (hitLimit) {
        Alert.alert(
          "3/3 Attempt Limit Reached",
          `${docItem.docType} (${asset.name}) has reached 3/3 attempts and is now routed to Manual Verification by Back Office Operations.`
        );
      } else {
        Alert.alert(
          "Document Updated",
          `${docItem.docType} uploaded (${nextAttempts}/${docItem.maxAttempts} attempts used). Expiry alert cleared.`
        );
      }
    } catch {
      Alert.alert("Error", "Unable to select file. Please try again.");
    }
  };

  const getTrackedStatusBadge = (status: TrackedDocStatus) => {
    switch (status) {
      case "Verified":
        return { bg: isDark ? "#16A34A26" : "#DCFCE7", text: isDark ? "#4ADE80" : "#15803D" };
      case "Manual Verification":
        return { bg: isDark ? "#8B5CF626" : "#EDE9FE", text: isDark ? "#C4B5FD" : "#6D28D9" };
      case "Expired":
        return { bg: isDark ? "#DC262626" : "#FEE2E2", text: isDark ? "#FCA5A5" : "#B91C1C" };
      default:
        return { bg: isDark ? "#F59E0B26" : "#FEF3C7", text: isDark ? "#FCD34D" : "#B45309" };
    }
  };

  const formatFileSize = (value?: string | number) => {
    if (value === undefined || value === null) return "—";
    const bytes = typeof value === "string" ? Number(value) : value;
    if (!Number.isFinite(bytes)) return "—";
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(1)} GB`;
  };

  const formatFileDate = (value?: string) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString();
  };

  const getMimeIcon = (mime?: string) => {
    if (mime?.startsWith("image/")) return "image-outline";
    if (mime === "application/pdf") return "document-text-outline";
    return "document-outline";
  };

  const getMimeColor = (mime?: string) => {
    if (mime?.startsWith("image/")) return "#7C4DFF";
    if (mime === "application/pdf") return "#E53935";
    return "#2196F3";
  };

  // Load Documents on focus
  useFocusEffect(
    useCallback(() => {
      loadDocuments();
      loadTrackedDocs();
    }, [loadTrackedDocs])
  );

  // Removed local storage effect as we now sync with server

  const loadDocuments = async () => {
    try {
      setIsLoading(true);
      const authDataStr = await AsyncStorage.getItem("authData");
      const authData = authDataStr ? JSON.parse(authDataStr) : null;
      const token = authData?.token;
      if (!token) {
        console.error("No token found");
        return;
      }

      // Load user profile for Author name
      getUserProfile(token).then((res) => {
        if (res.success && res.data) {
          const u = res.data.student || res.data.user || res.data;
          if (u.firstname && u.lastname) {
            setAuthorName(`${u.firstname} ${u.lastname}`);
          } else if (u.fullname) {
            setAuthorName(u.fullname);
          }
        }
      }).catch(err => console.error(err));
      const url = `${API_CONFIG.BASE_URL}webservice/rest/server.php?wsfunction=local_mobileapi_get_my_documents&moodlewsrestformat=json&wstoken=${token}&page=1&per_page=100`;
      console.log("Fetching documents from:", url);
      const response = await fetch(url);
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        const mappedDocs: Document[] = result.data.map((item: any) => ({
          id: item.id,
          name: item.filename,
          fileType: item.mimetype && item.mimetype.includes('image') ? 'Image' : 'PDF', // Simple inference
          mimeType: item.mimetype || (item.mimetype && item.mimetype.includes('image') ? 'image/jpeg' : 'application/pdf'),
          uri: item.fileurl ? item.fileurl.replace(/&amp;/g, "&") : "",
          size: (item.filesize / 1024).toFixed(2) + ' KB', // Assuming bytes
          uploadDate: item.uploaded_at,
        }));
        setDocuments(mappedDocs);
      } else {
        console.warn("Failed to fetch documents or empty format", result);
      }

    } catch (error) {
      console.error("Failed to load documents", error);
    } finally {
      setIsLoading(false);
    }
  };



  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedFile({
          uri: asset.uri,
          name: asset.name,
          mimeType: asset.mimeType || "application/unknown",
          size: asset.size || 0,
        });
        // Auto-fill "Save as" name if empty
        if (!saveAsName.trim()) {
          setSaveAsName(asset.name.split('.')[0]);
        }
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick document");
    }
  };

  const uploadFile = async (file: { uri: string; name: string; mimeType: string }) => {
    setIsUploading(true);

    try {
      const authDataStr = await AsyncStorage.getItem("authData");
      const authData = authDataStr ? JSON.parse(authDataStr) : null;
      const token = authData?.token;
      if (!token) {
        Alert.alert("Error", "Authentication token not found. Please login again.");
        return;
      }
      const uploadUrl = `${API_CONFIG.BASE_URL}local/mobileapi/upload_document.php?wstoken=${token}`;
      const formData = new FormData();
      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType,
      } as any);
      formData.append("mode", "private");

      console.log("Starting upload to:", uploadUrl);
      const response = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      console.log("Upload result:", result);
      if (response.ok && (result.success || result.status === true || result[0]?.status === true)) {
        setSelectedFile(null);
        setSaveAsName("");
        Alert.alert("Success", "File uploaded successfully!");
        loadDocuments();
      } else {
        Alert.alert("Upload Failed", result.message || "Something went wrong during upload.");
      }
    } catch (error) {
      console.error("Upload Error:", error);
      Alert.alert("Error", "Failed to upload file. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !saveAsName.trim()) {
      Alert.alert("Error", "Please select a file and provide a name.");
      return;
    }

    await uploadFile(selectedFile);
  };

  const fetchDigiLockerFiles = async (accessToken: string, folderId: string = "") => {
    setDigilockerLoading(true);
    try {
      const allItems: DigiLockerFileItem[] = [];
      let fetchError: string | null = null;

      // 1. If at root, fetch official Issued Documents first (marksheets, certificates, Aadhaar, etc.)
      if (!folderId) {
        try {
          const issuedUrl = "https://digilocker.meripehchaan.gov.in/public/oauth2/2/files/issued";
          const issuedRes = await fetch(issuedUrl, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          });
          const issuedResult = await issuedRes.json();
          console.log(issuedResult, "digilocker issued documents response");

          if (issuedRes.ok) {
            const rawItems = issuedResult?.items || issuedResult?.data?.items || (Array.isArray(issuedResult) ? issuedResult : []);
            if (Array.isArray(rawItems)) {
              const formatted: DigiLockerFileItem[] = rawItems.map((item: any) => {
                let resolvedMime = "application/pdf";
                if (Array.isArray(item.mime)) {
                  if (item.mime.some((m: string) => typeof m === "string" && m.toLowerCase().includes("pdf"))) {
                    resolvedMime = "application/pdf";
                  } else {
                    const img = item.mime.find((m: string) => typeof m === "string" && m.toLowerCase().startsWith("image/"));
                    resolvedMime = img || item.mime[0] || "application/pdf";
                  }
                } else if (typeof item.mime === "string" && item.mime) {
                  resolvedMime = item.mime;
                }

                let cleanName = item.name || item.description || "Issued Document";
                if (resolvedMime === "application/pdf" && !cleanName.toLowerCase().endsWith(".pdf")) {
                  cleanName += ".pdf";
                }

                return {
                  type: (item.type === "dir" ? "dir" : "file") as "file" | "dir",
                  name: cleanName,
                  mime: resolvedMime,
                  uri: item.uri,
                  date: item.date,
                  size: item.size || 0,
                  issuer: item.issuer || item.issuerid || "",
                  description: item.description || "",
                  doctype: item.doctype,
                };
              });
              allItems.push(...formatted);
            }
          } else {
            console.warn("DigiLocker issued docs warning:", issuedResult?.error_description || issuedResult?.error);
            fetchError = issuedResult?.error_description || issuedResult?.error;
          }
        } catch (err) {
          console.warn("Failed to fetch issued docs:", err);
        }
      }

      // 2. Fetch Uploaded / Drive Files (or specific folder if navigating)
      try {
        const filesUrl = folderId 
          ? `https://digilocker.meripehchaan.gov.in/public/oauth2/1/files/${folderId}`
          : "https://digilocker.meripehchaan.gov.in/public/oauth2/1/files";

        const filesRes = await fetch(filesUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        });
        const filesResult = await filesRes.json();
        console.log(filesResult, "digilocker uploaded files response");

        if (filesRes.ok) {
          const rawItems = filesResult?.items || filesResult?.data?.items || (Array.isArray(filesResult) ? filesResult : []);
          if (Array.isArray(rawItems)) {
            allItems.push(...rawItems);
          }
        } else {
          console.warn("DigiLocker uploaded files warning:", filesResult?.error_description || filesResult?.error);
          if (!fetchError) {
            fetchError = filesResult?.error_description || filesResult?.error;
          }
        }
      } catch (err) {
        console.warn("Failed to fetch uploaded files:", err);
      }

      if (allItems.length > 0) {
        setDigilockerFiles(allItems);
      } else if (fetchError) {
        throw new Error(fetchError);
      } else {
        setDigilockerFiles([]);
      }
    } finally {
      setDigilockerLoading(false);
    }
  };

  const downloadDigiLockerFile = async (file: DigiLockerFileItem) => {
    if (!digilockerAccessToken) {
      throw new Error("DigiLocker access token missing.");
    }
    const downloadUrl = `https://digilocker.meripehchaan.gov.in/public/oauth2/1/file/${file.uri}`;
    const cleanName = (file.name || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    const isPdf = file.mime?.includes("pdf") || !cleanName.match(/\.(png|jpe?g|gif|webp)$/i);
    const fileName = isPdf && !cleanName.toLowerCase().endsWith(".pdf")
      ? `${cleanName}.pdf`
      : cleanName;
    const filePath = FileSystem.documentDirectory + fileName;

    console.log("Downloading DigiLocker file:", { downloadUrl, filePath });
    const result = await FileSystem.downloadAsync(downloadUrl, filePath, {
      headers: {
        Authorization: `Bearer ${digilockerAccessToken}`,
        Accept: isPdf ? "application/pdf, application/octet-stream, */*" : "*/*",
      },
    });
    console.log("Download result status:", result.status, "uri:", result.uri);
    return result.uri;
  };

  const viewDigiLockerFile = async (file: DigiLockerFileItem) => {
    if (!digilockerAccessToken) {
      Alert.alert("Error", "DigiLocker access token missing. Please reconnect.");
      return;
    }

    if (file.type === "dir") {
      try {
        setDigilockerHistory(prev => [...prev, { id: file.id || "", name: file.name }]);
        await fetchDigiLockerFiles(digilockerAccessToken, file.id);
      } catch (error: any) {
        Alert.alert("Error", error.message || "Failed to opening folder");
      }
      return;
    }

    try {
      setDownloadingUri(file.uri);
      const localUri = await downloadDigiLockerFile(file);
      let displayName = file.name;
      const isPdf = file.mime === "application/pdf" || (!file.mime?.startsWith("image/") && !displayName.toLowerCase().endsWith(".pdf"));
      if (isPdf && !displayName.toLowerCase().endsWith(".pdf")) {
        displayName += ".pdf";
      }
      const nextPreview = { 
        uri: localUri, 
        mime: isPdf ? "application/pdf" : file.mime, 
        name: displayName 
      };
      setPreviewFile(nextPreview);
      setPreviewVisible(true);
      console.log("Preview file set:", nextPreview);
      return;
    } catch (error) {
      console.error("Failed to open DigiLocker file:", error);
      Alert.alert("Error", "Unable to open this file. Please try again.");
    } finally {
      setDownloadingUri(null);
    }
  };

  const viewUploadedFile = async (doc: Document) => {
    try {
      setDownloadingUri(doc.uri);
      const filePath = FileSystem.documentDirectory + doc.name;
      const result = await FileSystem.downloadAsync(doc.uri, filePath);
      const nextPreview = { 
        uri: result.uri, 
        mime: doc.mimeType, 
        name: doc.name,
        isUploaded: true 
      };
      setPreviewFile(nextPreview);
      setPreviewVisible(true);
    } catch (error) {
      console.error("Failed to open uploaded file:", error);
      Alert.alert("Error", "Unable to open this file. Please try again.");
    } finally {
      setDownloadingUri(null);
    }
  };

  const handleDigiLockerBack = async () => {
    if (!digilockerAccessToken || digilockerHistory.length === 0) return;

    const newHistory = [...digilockerHistory];
    newHistory.pop();
    setDigilockerHistory(newHistory);

    const parentFolderId = newHistory.length > 0 ? newHistory[newHistory.length - 1].id : "";
    try {
      await fetchDigiLockerFiles(digilockerAccessToken, parentFolderId);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to navigate back");
    }
  };

  const savePreviewFile = async () => {
    if (!previewFile) return;
    try {
      setSavingPreview(true);
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert("Not Available", "File sharing is not available on this device.");
        return;
      }

      await Sharing.shareAsync(previewFile.uri, {
        mimeType: previewFile.mime,
        dialogTitle: "Save DigiLocker file",
        UTI: previewFile.mime,
      });
      Alert.alert("Saved", "Use Files app to choose where to save.");
    } catch (error) {
      console.error("Save file error:", error);
      Alert.alert("Error", "Unable to save this file. Please try again.");
    } finally {
      setSavingPreview(false);
    }
  };

  const handleUploadPreviewFile = async () => {
    if (!previewFile) return;
    try {
      setUploadingPreview(true);
      const info = await FileSystem.getInfoAsync(previewFile.uri);
      const file = {
        uri: previewFile.uri,
        name: previewFile.name,
        mimeType: previewFile.mime,
        size: info?.exists && !info.isDirectory ? (info as any).size || 0 : 0,
      };
      setSelectedFile(file);
      if (!saveAsName.trim()) {
        const baseName = previewFile.name.split(".").slice(0, -1).join(".") || previewFile.name;
        setSaveAsName(baseName);
      }
      await uploadFile(file);
      setPreviewVisible(false);
    } catch (error) {
      console.error("Upload DigiLocker file error:", error);
      Alert.alert("Error", "Unable to upload this file. Please try again.");
    } finally {
      setUploadingPreview(false);
    }
  };



  const handleDigiLockerClick = async () => {
    try {
      console.log("🔐 Opening DigiLocker WebView...");
      const digiLockerResult = await loginWithDigiLocker(showWebView);
      if (!digiLockerResult) {
        console.log("ℹ️ DigiLocker login cancelled by user");
        return;
      }

      console.log("✅ DigiLocker authorization code received");
      console.log("📋 DigiLocker Auth Result:", digiLockerResult);

      const data = await exchangeAuthorizationCodeForToken(
        digiLockerResult.authorizationCode,
        digiLockerResult.codeVerifier
      );
      console.log("✅ DigiLocker Data:", data);

      setDigilockerLoading(true);
      setDigilockerAccessToken(data.access_token);
      setDigilockerHistory([]); // Reset history on new login
      await fetchDigiLockerFiles(data.access_token);
      setDigilockerModalVisible(true);
    } catch (error) {
      console.error("❌ DigiLocker Login Error:", error);
      Alert.alert("Error", "DigiLocker login failed. Please try again.");
    } finally {
      setDigilockerLoading(false);
    }
  };

  const handleDeleteDocument = (docId: number) => {
    Alert.alert(
      "Delete File",
      "Are you sure you want to delete this file?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const authDataStr = await AsyncStorage.getItem("authData");
              const authData = authDataStr ? JSON.parse(authDataStr) : null;
              const token = authData?.token;
              if (!token) {
                Alert.alert("Error", "Authentication token not found.");
                return;
              }
              const url = `${API_CONFIG.BASE_URL}webservice/rest/server.php?wsfunction=local_mobileapi_delete_document&moodlewsrestformat=json&wstoken=${token}&document_id=${docId}`;
              const response = await fetch(url, { method: 'POST' });
              const result = await response.json();
              if (result.success === true || result.status === true) {
                Alert.alert("Success", "Document deleted successfully");
                loadDocuments();
              } else {
                Alert.alert("Error", result.message || "Failed to delete document");
              }

            } catch (error) {
              console.error("Delete Error:", error);
              Alert.alert("Error", "An error occurred while deleting.");
            }
          },
        },
      ]
    );
  };


  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDark ? ["#121212", "#121212", "#1e1e1e"] : ["#fff", "#fff", "#f2c44d"]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <AppHeader
        title="Private Files"
        onBack={() => router.back()}
        rightIcon={<View />}
      />

      {WebViewComponent}
      <Modal
        visible={digilockerModalVisible}
        animationType="slide"
        onRequestClose={() => setDigilockerModalVisible(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.card, paddingTop: inset.top }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {digilockerHistory.length > 0 && (
                <TouchableOpacity onPress={handleDigiLockerBack} style={styles.modalBackBtn}>
                  <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
              )}
              <View>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {digilockerHistory.length > 0 ? digilockerHistory[digilockerHistory.length - 1].name : "DigiLocker Files"}
                </Text>
                {digilockerHistory.length > 0 && (
                  <Text style={{ fontSize: 12, color: colors.textSecondary }}>DigiLocker Drive</Text>
                )}
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => {
                if (digilockerHistory.length > 0) {
                  // If in a subfolder, X returns to the root list instead of closing everything
                  setDigilockerHistory([]);
                  if (digilockerAccessToken) fetchDigiLockerFiles(digilockerAccessToken, "");
                } else {
                  setDigilockerModalVisible(false);
                }
              }} 
              style={styles.modalCloseAbsolute}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          {digilockerLoading ? (
            <View style={styles.modalLoading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.modalLoadingText, { color: colors.textSecondary }]}>Loading files...</Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
              <View style={[styles.digiHero, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.digiHeroRow}>
                  <View style={[styles.digiHeroIcon, { backgroundColor: isDark ? "rgba(33,150,243,0.2)" : "#E8F1FF" }]}>
                    <Ionicons name="cloud-outline" size={22} color={isDark ? colors.primary : "#2B5CAD"} />
                  </View>
                  <View style={styles.digiHeroText}>
                    <Text style={[styles.digiHeroTitle, { color: colors.text }]}>DigiLocker Library</Text>
                    <Text style={[styles.digiHeroSubtitle, { color: colors.textSecondary }]}>
                      Browse your verified files and import them.
                    </Text>
                  </View>
                  <View style={[styles.countPill, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#F1F3F7" }]}>
                    <Text style={[styles.countPillText, { color: colors.text }]}>{digilockerFiles.length} files</Text>
                  </View>
                </View>
              </View>

              <View style={styles.uploadedSection}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Available Documents</Text>
                  <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Tap to preview</Text>
                </View>
                {digilockerFiles.length === 0 ? (
                  <View style={styles.emptyState}>
                    <View style={[styles.emptyIcon, { backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#F4F6FA" }]}>
                      <Ionicons name="folder-open-outline" size={26} color={colors.textSecondary} />
                    </View>
                    <Text style={[styles.modalEmptyText, { color: colors.textSecondary }]}>
                      No DigiLocker files found.
                    </Text>
                  </View>
                ) : (
                  <View style={styles.digilockerList}>
                    {digilockerFiles.map((file) => {
                      const mimeColor = getMimeColor(file.mime);
                      return (
                        <TouchableOpacity
                          key={file.id || file.uri}
                          style={[styles.digiFileCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                          onPress={() => viewDigiLockerFile(file)}
                          activeOpacity={0.8}
                        >
                          <View style={styles.digiFileRow}>
                            <View style={[styles.digiFileIcon, { backgroundColor: file.type === "dir" ? "rgba(33,150,243,0.1)" : `${mimeColor}1A` }]}>
                              <Ionicons 
                                name={file.type === "dir" ? "folder" : getMimeIcon(file.mime) as any} 
                                size={22} 
                                color={file.type === "dir" ? "#2196F3" : mimeColor} 
                              />
                            </View>
                            <View style={styles.digiFileInfo}>
                              <Text style={[styles.fileItemName, { color: colors.text }]} numberOfLines={1}>
                                {file.name}
                              </Text>
                              <View style={styles.digiMetaRow}>
                                <Text style={[styles.fileItemMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                                  {file.type === "dir" ? "Folder" : file.mime}
                                </Text>
                                <View style={styles.metaDot} />
                                <Text style={[styles.fileItemMeta, { color: colors.textSecondary }]}>
                                  {file.type === "dir" ? `${file.itemsCount || "—"} items` : formatFileSize(file.size)}
                                </Text>
                                <View style={styles.metaDot} />
                                <Text style={[styles.fileItemMeta, { color: colors.textSecondary }]}>
                                  {formatFileDate(file.date)}
                                </Text>
                              </View>
                              {file.issuer ? (
                                <Text style={[styles.fileIssuer, { color: colors.textSecondary }]} numberOfLines={1}>
                                  Issuer: {file.issuer}
                                </Text>
                              ) : null}
                            </View>
                            <View style={styles.fileAction}>
                              {downloadingUri === file.uri ? (
                                <ActivityIndicator size="small" color={colors.primary} />
                              ) : (
                                <Ionicons 
                                  name={file.type === "dir" ? "chevron-forward" : "eye-outline"} 
                                  size={20} 
                                  color={isDark ? colors.primary : "#2B5CAD"} 
                                />
                              )}
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

      <Modal
        visible={previewVisible}
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.card, paddingTop: inset.top }]}>
          <View style={[styles.previewHeader, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
            <View style={styles.previewHeaderText}>
              <Text style={[styles.previewHeaderTitle, { color: colors.text }]} numberOfLines={1}>
                {previewFile?.name || "DigiLocker File"}
              </Text>
              <Text style={[styles.previewHeaderSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
                {previewFile?.mime || "Preview"}
              </Text>
            </View>
            <View style={styles.previewHeaderActions}>
              <TouchableOpacity onPress={savePreviewFile} style={styles.modalActionBtn} disabled={savingPreview}>
                {savingPreview ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Ionicons name="download-outline" size={22} color={colors.text} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setPreviewVisible(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
          {previewFile ? (
            previewFile.mime.startsWith("image/") ? (
              <View style={[styles.previewBody, { backgroundColor: isDark ? "#101114" : "#F5F6FA" }]}>
                <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Image source={{ uri: previewFile.uri }} style={styles.previewMedia} resizeMode="contain" />
                </View>
              </View>
            ) : (
              <View style={[styles.previewBody, { backgroundColor: isDark ? "#101114" : "#F5F6FA" }]}>
                <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  {SafePdfComponent ? (
                    <SafePdfComponent 
                      source={{ uri: previewFile.uri }} 
                      style={styles.previewPdf}
                      onError={(err: any) => console.warn("SafePdfComponent error:", err)}
                    />
                  ) : (
                    <WebView
                      source={{ uri: previewFile.uri.startsWith('http') ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(previewFile.uri)}` : previewFile.uri }}
                      style={styles.previewPdf}
                      originWhitelist={['*']}
                      allowFileAccess={true}
                      allowFileAccessFromFileURLs={true}
                      allowUniversalAccessFromFileURLs={true}
                      allowingReadAccessToURL={previewFile.uri}
                      javaScriptEnabled={true}
                      domStorageEnabled={true}
                    />
                  )}
                </View>
              </View>
            )
          ) : (
            <View style={styles.modalLoading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.modalLoadingText, { color: colors.textSecondary }]}>Preparing preview...</Text>
            </View>
          )}
          {!previewFile?.isUploaded && (
            <View style={[styles.previewFooter, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
              <Button
                title={uploadingPreview || isUploading ? "Uploading..." : "Upload to My Files"}
                onPress={handleUploadPreviewFile}
                disabled={uploadingPreview || isUploading}
                variant="primary"
              />
            </View>
          )}
        </View>
      </Modal>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* DigiLocker Banner */}
          <TouchableOpacity
            style={[styles.digilockerBanner, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleDigiLockerClick}
          >
            <View style={styles.digilockerContent}>
              <Image
                source={require("@/assets/appImages/digi.png")}
                style={styles.digilockerIcon}
              />
              <View style={styles.digilockerTextContainer}>
                <Text style={[styles.digilockerTitle, { color: isDark ? colors.primary : "#052c65" }]}>Connect DigiLocker</Text>
                <Text style={[styles.digilockerSubtitle, { color: colors.textSecondary }]}>Import documents from DigiLocker</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={isDark ? colors.textSecondary : "#052c65"} />
            </View>
          </TouchableOpacity>

          {/* Document 3-Attempt Cap & Expiry Tracking (Section 3.5) */}
          {(() => {
            const expiredCount = trackedDocs.filter((d) => d.isExpired).length;
            const expiringSoonCount = trackedDocs.filter((d) => d.isExpiringSoon).length;
            const manualCount = trackedDocs.filter((d) => d.status === "Manual Verification").length;

            return (
              <View
                style={[
                  styles.trackerCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDark ? "#333333" : "#E5E7EB",
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setTrackerExpanded((prev) => !prev)}
                  style={styles.trackerHeader}
                >
                  <View style={styles.trackerHeaderLeft}>
                    <View
                      style={[
                        styles.trackerIconBox,
                        { backgroundColor: isDark ? "#F2C44D24" : "#FEF3C7" },
                      ]}
                    >
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={20}
                        color={isDark ? "#F2C44D" : "#B45309"}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.trackerTitle, { color: colors.text }]}>
                        Document Attempts & Expiry Alerts
                      </Text>
                      <Text style={[styles.trackerSubtitle, { color: colors.textSecondary }]}>
                        Max 3 attempts/doc • Auto manual review on 3/3
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name={trackerExpanded ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                {(expiredCount > 0 || expiringSoonCount > 0) && (
                  <View
                    style={[
                      styles.expiryAlertBanner,
                      {
                        backgroundColor: expiredCount > 0
                          ? isDark ? "#DC262622" : "#FEF2F2"
                          : isDark ? "#F59E0B22" : "#FFFBEB",
                        borderColor: expiredCount > 0
                          ? isDark ? "#DC262655" : "#FECACA"
                          : isDark ? "#F59E0B55" : "#FDE68A",
                      },
                    ]}
                  >
                    <Ionicons
                      name="warning-outline"
                      size={18}
                      color={expiredCount > 0 ? "#DC2626" : "#D97706"}
                    />
                    <Text
                      style={[
                        styles.expiryAlertText,
                        { color: expiredCount > 0 ? (isDark ? "#FCA5A5" : "#991B1B") : (isDark ? "#FCD34D" : "#92400E") },
                      ]}
                    >
                      {expiredCount > 0 ? `${expiredCount} expired` : ""}
                      {expiredCount > 0 && expiringSoonCount > 0 ? " • " : ""}
                      {expiringSoonCount > 0 ? `${expiringSoonCount} expiring soon` : ""}
                      {manualCount > 0 ? ` • ${manualCount} in Manual Review` : ""}
                    </Text>
                  </View>
                )}

                {trackerExpanded && (
                  <View style={styles.trackedList}>
                    {trackedDocs.map((item) => {
                      const badge = getTrackedStatusBadge(item.status);
                      const isCapped = item.attemptsUsed >= item.maxAttempts;
                      const attemptColor =
                        item.attemptsUsed >= 3
                          ? "#7C3AED"
                          : item.attemptsUsed === 2
                          ? "#D97706"
                          : "#16A34A";

                      return (
                        <View
                          key={item.id}
                          style={[
                            styles.trackedRow,
                            {
                              backgroundColor: isDark ? "#181818" : "#F9FAFB",
                              borderColor: item.isExpired
                                ? "#DC262655"
                                : item.isExpiringSoon
                                ? "#F59E0B55"
                                : isDark
                                ? "#2C2C2C"
                                : "#E5E7EB",
                            },
                          ]}
                        >
                          <View style={styles.trackedTopRow}>
                            <Text style={[styles.trackedDocName, { color: colors.text }]} numberOfLines={1}>
                              {item.docType}
                            </Text>
                            <View style={[styles.trackedStatusPill, { backgroundColor: badge.bg }]}>
                              <Text style={[styles.trackedStatusText, { color: badge.text }]}>
                                {item.status}
                              </Text>
                            </View>
                          </View>

                          {/* 3-Attempt Cap Counter & Dots */}
                          <View style={styles.attemptRow}>
                            <View style={styles.attemptDotsWrap}>
                              {[1, 2, 3].map((stepNum) => (
                                <View
                                  key={stepNum}
                                  style={[
                                    styles.attemptDot,
                                    {
                                      backgroundColor:
                                        stepNum <= item.attemptsUsed
                                          ? attemptColor
                                          : isDark
                                          ? "#333"
                                          : "#E5E7EB",
                                    },
                                  ]}
                                />
                              ))}
                              <Text style={[styles.attemptCountText, { color: attemptColor }]}>
                                {item.attemptsUsed}/{item.maxAttempts} Attempts
                              </Text>
                            </View>

                            <View style={styles.expiryChip}>
                              <Ionicons
                                name={item.isExpired ? "alert-circle" : "calendar-outline"}
                                size={12}
                                color={
                                  item.isExpired
                                    ? "#DC2626"
                                    : item.isExpiringSoon
                                    ? "#D97706"
                                    : colors.textSecondary
                                }
                              />
                              <Text
                                style={[
                                  styles.expiryChipText,
                                  {
                                    color: item.isExpired
                                      ? "#DC2626"
                                      : item.isExpiringSoon
                                      ? "#D97706"
                                      : colors.textSecondary,
                                  },
                                ]}
                              >
                                {item.expiryNote}
                              </Text>
                            </View>
                          </View>

                          {isCapped ? (
                            <View
                              style={[
                                styles.manualLockBox,
                                { backgroundColor: isDark ? "#8B5CF61A" : "#F5F3FF" },
                              ]}
                            >
                              <Ionicons name="lock-closed-outline" size={14} color="#7C3AED" />
                              <Text
                                style={[
                                  styles.manualLockText,
                                  { color: isDark ? "#C4B5FD" : "#5B21B6" },
                                ]}
                              >
                                3/3 limit reached — locked for Back Office manual verification.
                              </Text>
                            </View>
                          ) : (
                            <View style={styles.trackedFooterRow}>
                              <Text
                                style={[styles.trackedFileHint, { color: colors.textSecondary }]}
                                numberOfLines={1}
                              >
                                {item.lastFileName ? `File: ${item.lastFileName}` : "No file attached"}
                              </Text>
                              <TouchableOpacity
                                style={[
                                  styles.reuploadPillBtn,
                                  { backgroundColor: colors.primary },
                                ]}
                                onPress={() => handleTrackedReupload(item)}
                                activeOpacity={0.85}
                              >
                                <Ionicons name="cloud-upload-outline" size={13} color="#FFFFFF" />
                                <Text style={styles.reuploadPillText}>
                                  Re-upload ({item.attemptsUsed + 1}/3)
                                </Text>
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })()}

          {/* OCR Prefill & Validation (Sections 3.1 & 3.5) */}
          <OcrPrefillCard
            mode="upload-docs"
            existingName={authorName}
            onConfirmPrefill={async ({ docType, fileName, fields }) => {
              try {
                await AsyncStorage.setItem(
                  "ydf_student_ocr_prefill_v1",
                  JSON.stringify({ docType, fileName, fields, confirmedAt: new Date().toISOString() })
                );
              } catch {
                // ignore storage failure
              }
              Alert.alert(
                "OCR Data Validated",
                `${Object.keys(fields).length} extracted fields from "${fileName}" are confirmed and ready to auto-prefill scholarship forms.`
              );
            }}
          />

          {/* Upload Form Section */}
          <View style={[styles.uploadForm, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: isDark ? 1 : 0 }]}>
            <Text style={[styles.uploadFormTitle, { color: colors.text }]}>Upload New File</Text>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Attachment</Text>
              <TouchableOpacity style={[styles.fileInput, { borderColor: colors.border, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "transparent" }]} onPress={pickDocument}>
                <Text style={[styles.fileInputText, { color: colors.text }, !selectedFile && { color: "#999" }]}>
                  {selectedFile ? selectedFile.name : "Choose file..."}
                </Text>
                <View style={[styles.browseButton, { backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#f2f2f2" }]}>
                  <Text style={[styles.browseButtonText, { color: colors.text }]}>Browse</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Save as</Text>
              <TextInput
                style={[styles.textInput, { borderColor: colors.border, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "transparent", color: colors.text }]}
                placeholder="Enter file name"
                value={saveAsName}
                onChangeText={setSaveAsName}
                placeholderTextColor="#999"
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Author</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: isDark ? "rgba(255,255,255,0.02)" : "#f5f5f5", color: colors.textSecondary, borderColor: colors.border }]}
                value={authorName}
                editable={false}
              />
            </View>

            <Button
              title={isUploading ? "Uploading..." : "Upload this file"}
              onPress={handleUpload}
              disabled={!selectedFile || !saveAsName.trim() || isUploading}
              variant="primary"
            />
          </View>

          {/* File List Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Files ({documents.length})</Text>
            {documents.length === 0 ? (
              <View style={[styles.emptyFilesState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="folder-open-outline" size={48} color={isDark ? colors.textSecondary : "#ccc"} />
                <Text style={[styles.emptyFilesText, { color: colors.textSecondary }]}>No files uploaded yet</Text>
              </View>
            ) : (
              <View style={styles.filesList}>
                {documents.map((doc) => (
                  <TouchableOpacity 
                    key={doc.id} 
                    style={[styles.fileItemCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: isDark ? 1 : 0 }]}
                    onPress={() => viewUploadedFile(doc)}
                    activeOpacity={0.9}
                  >
                    {/* Image/File Preview at the top */}
                    {doc.fileType === "Image" ? (
                      <View style={[styles.filePreview, { backgroundColor: isDark ? "#222" : "#eee" }]}>
                        <Image source={{ uri: doc.uri }} style={styles.previewImage} resizeMode="cover" />
                      </View>
                    ) : (
                      <View style={[styles.filePreview, { backgroundColor: isDark ? "#222" : "#eee", justifyContent: "center", alignItems: "center" }]}>
                        <Ionicons name="document-text" size={48} color="#F44336" />
                      </View>
                    )}

                    <View style={{ padding: 16 }}>
                      <Text style={[styles.fileItemName, { color: colors.text, fontSize: 16 }]} numberOfLines={1}>
                        {doc.name}
                      </Text>
                      <Text style={[styles.fileItemMeta, { color: colors.textSecondary, marginBottom: 8 }]}>
                        {doc.size} • {doc.uploadDate}
                      </Text>

                      {/* Attempt Cap & Validity Chips */}
                      <View style={styles.uploadedMetaBadgesRow}>
                        <View
                          style={[
                            styles.uploadedMiniBadge,
                            { backgroundColor: isDark ? "#16A34A22" : "#DCFCE7" },
                          ]}
                        >
                          <Ionicons name="repeat-outline" size={12} color="#16A34A" />
                          <Text
                            style={[
                              styles.uploadedMiniBadgeText,
                              { color: isDark ? "#4ADE80" : "#15803D" },
                            ]}
                          >
                            Attempt 1/3
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.uploadedMiniBadge,
                            { backgroundColor: isDark ? "#3B82F622" : "#EFF6FF" },
                          ]}
                        >
                          <Ionicons name="time-outline" size={12} color="#2563EB" />
                          <Text
                            style={[
                              styles.uploadedMiniBadgeText,
                              { color: isDark ? "#93C5FD" : "#1D4ED8" },
                            ]}
                          >
                            Expiry Tracked
                          </Text>
                        </View>
                      </View>

                      {/* Action Buttons at the bottom row */}
                      <View style={{ 
                        flexDirection: "row", 
                        borderTopWidth: 1, 
                        borderTopColor: colors.border, 
                        paddingTop: 12, 
                        marginTop: 4,
                        justifyContent: "space-between" 
                      }}>
                        {downloadingUri === doc.uri ? (
                          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                            <ActivityIndicator size="small" color={colors.primary} />
                          </View>
                        ) : (
                          <TouchableOpacity
                            onPress={() => viewUploadedFile(doc)}
                            style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}
                          >
                            <Ionicons name="eye-outline" size={20} color={isDark ? colors.primary : "#2B5CAD"} />
                            <Text style={{ color: colors.text, fontSize: 13 }}>View</Text>
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          onPress={() => Linking.openURL(doc.uri)}
                          style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.border }}
                        >
                          <Ionicons name="cloud-download-outline" size={20} color={isDark ? colors.primary : "#2196F3"} />
                          <Text style={{ color: colors.text, fontSize: 13 }}>Download</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => handleDeleteDocument(doc.id)}
                          style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}
                        >
                          <Ionicons name="trash-outline" size={20} color="#F44336" />
                          <Text style={{ color: "#F44336", fontSize: 13 }}>Delete</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>


        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 20,
    paddingBottom: 120,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  digilockerBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#052c65",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  digilockerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  digilockerIcon: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  digilockerTextContainer: {
    flex: 1,
  },
  digilockerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#052c65",
    marginBottom: 2,
  },
  digilockerSubtitle: {
    fontSize: 13,
    color: "#666",
  },
  filesList: {
    gap: 16,
    marginHorizontal: 20,
  },
  emptyFilesState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    borderStyle: "dashed",
    marginHorizontal: 20
  },
  emptyFilesText: {
    marginTop: 12,
    color: "#999",
    fontSize: 15
  },
  fileItemCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    overflow: "hidden"
  },
  filePreview: {
    height: 140,
    backgroundColor: "#eee"
  },
  previewImage: {
    width: "100%",
    height: "100%"
  },
  fileItemRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  fileIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  fileItemInfo: {
    flex: 1,
  },
  fileItemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  fileItemMeta: {
    fontSize: 12,
    color: "#888",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionBtn: {
    padding: 8,
  },
  uploadForm: {
    margin: 20,
    marginTop: 0,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  uploadFormTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
    marginBottom: 8,
  },
  fileInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 4,
    paddingLeft: 12,
  },
  fileInputText: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  browseButton: {
    backgroundColor: "#f2f2f2",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    marginLeft: 8,
  },
  browseButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: "#333",
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    padding: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalBackBtn: {
    marginRight: 4,
    padding: 4,
  },
  previewHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  previewHeaderText: {
    flex: 1,
  },
  previewHeaderTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  previewHeaderSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  previewHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  modalActions: {
    position: "absolute",
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  modalActionBtn: {
    padding: 6,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  modalClose: {
    padding: 6,
  },
  modalCloseAbsolute: {
    position: "absolute",
    right: 16,
    padding: 6,
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  digiHero: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
  },
  digiHeroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  digiHeroIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  digiHeroText: {
    flex: 1,
  },
  digiHeroTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  digiHeroSubtitle: {
    fontSize: 12,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  issuedSection: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  sectionSubtitle: {
    fontSize: 12,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "600",
  },
  issuedGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  issuedCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    minWidth: "48%",
    flexGrow: 1,
    flexBasis: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  issuedIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  issuedLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  issuedLoading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  issuedLoadingText: {
    fontSize: 12,
  },
  uploadedSection: {
    marginTop: 6,
  },
  digilockerList: {
    gap: 12,
  },
  digiFileCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  digiFileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  digiFileIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  digiFileInfo: {
    flex: 1,
  },
  digiMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#999",
  },
  fileIssuer: {
    fontSize: 11,
    marginTop: 4,
  },
  fileAction: {
    paddingLeft: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  modalEmptyText: {
    textAlign: "center",
    marginTop: 8,
    fontSize: 14,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  modalLoading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  modalLoadingText: {
    fontSize: 13,
  },
  previewBody: {
    flex: 1,
    padding: 16,
  },
  previewCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  previewMedia: {
    width: "100%",
    height: "100%",
  },
  previewPdf: {
    flex: 1,
  },
  previewModalWebView: {
    flex: 1,
  },
  previewFooter: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
  },
  trackerCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  trackerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  trackerHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  trackerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  trackerTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  trackerSubtitle: {
    fontSize: 11.5,
    marginTop: 2,
  },
  expiryAlertBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 12,
  },
  expiryAlertText: {
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },
  trackedList: {
    marginTop: 12,
    gap: 10,
  },
  trackedRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  trackedTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },
  trackedDocName: {
    fontSize: 13.5,
    fontWeight: "700",
    flex: 1,
  },
  trackedStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  trackedStatusText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  attemptRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  attemptDotsWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  attemptDot: {
    width: 14,
    height: 6,
    borderRadius: 3,
  },
  attemptCountText: {
    fontSize: 11.5,
    fontWeight: "700",
    marginLeft: 3,
  },
  expiryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  expiryChipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  manualLockBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  manualLockText: {
    fontSize: 11.5,
    fontWeight: "600",
    flex: 1,
  },
  trackedFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 2,
  },
  trackedFileHint: {
    fontSize: 11.5,
    flex: 1,
  },
  reuploadPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  reuploadPillText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "700",
  },
  uploadedMetaBadgesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  uploadedMiniBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  uploadedMiniBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
});