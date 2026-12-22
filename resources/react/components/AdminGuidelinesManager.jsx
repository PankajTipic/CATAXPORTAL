import React, { useState, useEffect } from "react";
import api from "../api/client";
import {
  CSpinner,
  CAlert,
  CBadge,
} from "@coreui/react";
import {
  BookOpen,
  UploadCloud,
  FileText,
  Save,
  Plus,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
} from "lucide-react";
import UserGuidelinesModal from "./UserGuidelinesModal";

export default function AdminGuidelinesManager({ currentUser }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [version, setVersion] = useState("1.0");
  const [sections, setSections] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [reminder, setReminder] = useState("");
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfName, setPdfName] = useState(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("sections"); // 'sections' | 'pdf' | 'checklist' | 'reminder'

  const fetchGuidelines = async () => {
    setLoading(true);
    setAlert({ type: "", text: "" });
    try {
      const res = await api.get("/admin/guidelines");
      if (res.data?.status === "success" && res.data.data) {
        const d = res.data.data;
        setTitle(d.title || "TIQTAX – User Guidance & Tax Filing Guide");
        setSubtitle(d.subtitle || "");
        setVersion(d.version || "1.0");
        setSections(Array.isArray(d.sections) ? d.sections : []);
        setChecklist(Array.isArray(d.checklist) ? d.checklist : []);
        setReminder(d.reminder || "");
        setPdfUrl(d.pdf_url || null);
        setPdfName(d.pdf_original_name || null);
      }
    } catch (err) {
      console.error("Failed to load guidelines:", err);
      setAlert({
        type: "danger",
        text: err.response?.data?.message || "Failed to load guidelines configuration.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuidelines();
  }, []);

  // Save text / sections / checklist
  const handleSave = async () => {
    setSaving(true);
    setAlert({ type: "", text: "" });
    try {
      const res = await api.post("/admin/guidelines", {
        title,
        subtitle,
        version,
        sections,
        checklist,
        reminder,
      });

      if (res.data?.status === "success") {
        setAlert({
          type: "success",
          text: "✅ User Guidelines updated successfully! Changes are now live across Self-Filing, Hire-Agent and Landing Page.",
        });
      }
    } catch (err) {
      console.error("Save failed:", err);
      setAlert({
        type: "danger",
        text: err.response?.data?.message || "Failed to save guidelines. Please check fields.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Upload PDF file
  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setAlert({ type: "danger", text: "Please upload a valid PDF document (.pdf)." });
      return;
    }

    const formData = new FormData();
    formData.append("pdf_file", file);

    setUploadingPdf(true);
    setAlert({ type: "", text: "" });
    try {
      const res = await api.post("/admin/guidelines/upload-pdf", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.status === "success") {
        setPdfUrl(res.data.data.pdf_url);
        setPdfName(res.data.data.pdf_name);
        setAlert({
          type: "success",
          text: `📄 Official Guidelines PDF '${res.data.data.pdf_name}' uploaded and published successfully!`,
        });
      }
    } catch (err) {
      console.error("Upload failed:", err);
      setAlert({
        type: "danger",
        text: err.response?.data?.message || "Failed to upload PDF file. Max limit is 25MB.",
      });
    } finally {
      setUploadingPdf(false);
    }
  };

  // Section manipulation helpers
  const handleSectionChange = (idx, field, value) => {
    const updated = [...sections];
    updated[idx] = { ...updated[idx], [field]: value };
    setSections(updated);
  };

  const handleAddSection = () => {
    const newId = sections.length + 1;
    setSections([
      ...sections,
      {
        id: newId,
        title: `New Point ${newId}`,
        content: "Enter practical guidance explanation for taxpayers here...",
        category: "General",
        icon: "FileText",
      },
    ]);
  };

  const handleDeleteSection = (idx) => {
    if (!window.confirm("Are you sure you want to delete this guideline point?")) return;
    const updated = sections.filter((_, i) => i !== idx).map((s, i) => ({ ...s, id: i + 1 }));
    setSections(updated);
  };

  // Checklist helpers
  const handleChecklistChange = (idx, value) => {
    const updated = [...checklist];
    updated[idx] = value;
    setChecklist(updated);
  };

  const handleAddChecklist = () => {
    setChecklist([...checklist, "New verification checkpoint..."]);
  };

  const handleDeleteChecklist = (idx) => {
    setChecklist(checklist.filter((_, i) => i !== idx));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* ── HEADER BANNER ── */}
      <div
        style={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
          borderRadius: "14px",
          padding: "18px 24px",
          color: "#FFFFFF",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.15)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #FF1493 0%, #7C3AED 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              boxShadow: "0 4px 14px rgba(255, 20, 147, 0.4)",
            }}
          >
            <BookOpen size={26} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800", letterSpacing: "-0.3px" }}>
                User Guidelines & Filing Instructions Manager
              </h3>
              <span
                style={{
                  background: "rgba(255, 20, 147, 0.25)",
                  color: "#F472B6",
                  border: "1px solid rgba(244, 114, 182, 0.3)",
                  fontSize: "10px",
                  fontWeight: "700",
                  padding: "2px 8px",
                  borderRadius: "100px",
                  textTransform: "uppercase",
                }}
              >
                Dynamic CMS
              </span>
            </div>
            <p style={{ margin: "4px 0 0 0", color: "#94A3B8", fontSize: "12px" }}>
              Manage official guidelines text, 20-point checklist, and upload the official PDF document displayed to taxpayers.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={() => setPreviewOpen(true)}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              color: "#FFFFFF",
              borderRadius: "8px",
              padding: "7px 14px",
              fontSize: "12px",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
            }}
          >
            <Eye size={15} />
            <span>Preview as Taxpayer</span>
          </button>

          <button
            onClick={handleSave}
            disabled={saving || loading}
            style={{
              background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
              border: "none",
              color: "#FFFFFF",
              borderRadius: "8px",
              padding: "7px 16px",
              fontSize: "12px",
              fontWeight: "800",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
            }}
          >
            <Save size={15} />
            <span>{saving ? "Saving Changes..." : "Publish & Save"}</span>
          </button>
        </div>
      </div>

      {alert.text && (
        <CAlert
          color={alert.type}
          dismissible
          onClose={() => setAlert({ type: "", text: "" })}
          style={{ fontSize: "12.5px", padding: "10px 14px" }}
        >
          {alert.text}
        </CAlert>
      )}

      {/* ── TOP STATS & QUICK PDF UPLOADER ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "12px",
        }}
      >
        {/* PDF Document Upload Card */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "12px",
            padding: "16px 20px",
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: "11px", fontWeight: "800", color: "#64748B", textTransform: "uppercase" }}>
                Official Guidelines PDF
              </div>
              <div style={{ fontSize: "14px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                {pdfName || "No PDF Uploaded Yet"}
              </div>
              <div style={{ fontSize: "11px", color: pdfUrl ? "#059669" : "#94A3B8", marginTop: "2px", fontWeight: "600" }}>
                {pdfUrl ? "✓ Active & linked for taxpayer download" : "Default dynamic PDF will be generated"}
              </div>
            </div>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                boxShadow: "0 2px 8px rgba(239, 68, 68, 0.3)",
              }}
            >
              <FileText size={20} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <label
              style={{
                background: "#0F172A",
                color: "#FFFFFF",
                borderRadius: "6px",
                padding: "6px 12px",
                fontSize: "11.5px",
                fontWeight: "700",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                cursor: uploadingPdf ? "not-allowed" : "pointer",
                margin: 0,
              }}
            >
              <UploadCloud size={14} />
              <span>{uploadingPdf ? "Uploading..." : "Upload New PDF"}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handlePdfUpload}
                disabled={uploadingPdf}
                style={{ display: "none" }}
              />
            </label>

            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: "#F1F5F9",
                  border: "1px solid #CBD5E1",
                  color: "#0F172A",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  textDecoration: "none",
                }}
              >
                <ExternalLink size={13} />
                <span>View PDF</span>
              </a>
            )}
          </div>
        </div>

        {/* Quick Settings Card */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "12px",
            padding: "16px 20px",
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: "800", color: "#64748B", textTransform: "uppercase" }}>
            Header & Versioning
          </div>
          <div>
            <label style={{ fontSize: "10.5px", fontWeight: "700", color: "#475569", marginBottom: "2px", display: "block" }}>
              Guide Document Title:
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: "100%",
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid #CBD5E1",
                fontSize: "12px",
                fontWeight: "700",
                color: "#0F172A",
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: "10.5px", fontWeight: "700", color: "#475569", marginBottom: "2px", display: "block" }}>
              Document Subtitle:
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              style={{
                width: "100%",
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid #CBD5E1",
                fontSize: "11.5px",
                color: "#475569",
              }}
            />
          </div>
        </div>
      </div>

      {/* ── EDITOR NAVIGATION TABS ── */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "10px",
          padding: "6px 8px",
          border: "1px solid #E2E8F0",
          display: "flex",
          gap: "6px",
        }}
      >
        {[
          { id: "sections", label: `📖 Guidance Points (${sections.length})` },
          { id: "checklist", label: `✅ Quick Checklist (${checklist.length})` },
          { id: "reminder", label: "🔔 Statutory Reminder" },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                border: "none",
                background: active ? "#0F172A" : "transparent",
                color: active ? "#FFFFFF" : "#475569",
                fontWeight: active ? "800" : "600",
                fontSize: "12px",
                padding: "6px 14px",
                borderRadius: "6px",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── SECTIONS / GUIDANCE POINTS EDITOR ── */}
      {activeTab === "sections" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "600" }}>
              You can edit, add, or reorganize the numbered tax filing guidance points below.
            </span>
            <button
              onClick={handleAddSection}
              style={{
                background: "#EEF2FF",
                border: "1px solid #C7D2FE",
                color: "#4338CA",
                borderRadius: "6px",
                padding: "5px 12px",
                fontSize: "11.5px",
                fontWeight: "700",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                cursor: "pointer",
              }}
            >
              <Plus size={14} />
              <span>Add New Guidance Point</span>
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {sections.map((sec, idx) => (
              <div
                key={sec.id || idx}
                style={{
                  background: "#FFFFFF",
                  borderRadius: "10px",
                  padding: "14px 18px",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.02)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                    <span
                      style={{
                        background: "#0F172A",
                        color: "#FFFFFF",
                        fontSize: "11px",
                        fontWeight: "800",
                        padding: "2px 8px",
                        borderRadius: "6px",
                      }}
                    >
                      #{sec.id}
                    </span>
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => handleSectionChange(idx, "title", e.target.value)}
                      placeholder="Guideline Title..."
                      style={{
                        flex: 1,
                        padding: "4px 8px",
                        borderRadius: "6px",
                        border: "1px solid #CBD5E1",
                        fontSize: "12.5px",
                        fontWeight: "700",
                        color: "#0F172A",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="text"
                      value={sec.category || ""}
                      onChange={(e) => handleSectionChange(idx, "category", e.target.value)}
                      placeholder="Category..."
                      style={{
                        width: "140px",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        border: "1px solid #CBD5E1",
                        fontSize: "11px",
                        fontWeight: "600",
                        color: "#475569",
                      }}
                    />
                    <button
                      onClick={() => handleDeleteSection(idx)}
                      style={{
                        background: "#FEE2E2",
                        border: "none",
                        color: "#DC2626",
                        borderRadius: "6px",
                        padding: "4px 8px",
                        cursor: "pointer",
                      }}
                      title="Delete this point"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={sec.content}
                  onChange={(e) => handleSectionChange(idx, "content", e.target.value)}
                  placeholder="Enter detailed practical explanation..."
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: "1px solid #E2E8F0",
                    fontSize: "12px",
                    lineHeight: "1.45",
                    color: "#334155",
                    resize: "vertical",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHECKLIST EDITOR ── */}
      {activeTab === "checklist" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "600" }}>
              Quick Checklist – Before You Click “Submit” (Displayed interactively to taxpayers before final review)
            </span>
            <button
              onClick={handleAddChecklist}
              style={{
                background: "#ECFDF5",
                border: "1px solid #A7F3D0",
                color: "#059669",
                borderRadius: "6px",
                padding: "5px 12px",
                fontSize: "11.5px",
                fontWeight: "700",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                cursor: "pointer",
              }}
            >
              <Plus size={14} />
              <span>Add Checklist Item</span>
            </button>
          </div>

          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "12px",
              border: "1px solid #E2E8F0",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {checklist.map((item, idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: "800", color: "#059669", width: "24px" }}>
                  {idx + 1}.
                </span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => handleChecklistChange(idx, e.target.value)}
                  style={{
                    flex: 1,
                    padding: "6px 10px",
                    borderRadius: "6px",
                    border: "1px solid #CBD5E1",
                    fontSize: "12px",
                    color: "#1E293B",
                  }}
                />
                <button
                  onClick={() => handleDeleteChecklist(idx)}
                  style={{
                    background: "#FEE2E2",
                    border: "none",
                    color: "#DC2626",
                    borderRadius: "6px",
                    padding: "6px 8px",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── REMINDER EDITOR ── */}
      {activeTab === "reminder" && (
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "12px",
            border: "1px solid #E2E8F0",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ fontWeight: "800", fontSize: "14px", color: "#0F172A" }}>
            🔔 TIQTAX Statutory Reminder Text
          </div>
          <p style={{ margin: 0, fontSize: "11.5px", color: "#64748B" }}>
            This reminder appears highlighted at the bottom of the guidance modal and printed in the official PDF document.
          </p>
          <textarea
            rows={4}
            value={reminder}
            onChange={(e) => setReminder(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid #CBD5E1",
              fontSize: "12.5px",
              lineHeight: "1.5",
              color: "#1E293B",
            }}
          />
        </div>
      )}

      {/* ── PREVIEW MODAL ── */}
      {previewOpen && (
        <UserGuidelinesModal
          visible={previewOpen}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
}

