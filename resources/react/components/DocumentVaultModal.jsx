import React, { useState, useEffect, useRef } from "react";
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CSpinner,
  CBadge,
} from "@coreui/react";
import {
  FolderLock,
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
  X,
} from "lucide-react";
import api from "../api/client";

export default function DocumentVaultModal({
  visible,
  onClose,
  onSelectDocument,
  selectMode = false, // If true, shows "Use this document" CTA
  filterType = null,  // Optional filter e.g. 'form16'
  assessmentYear = "2026-27",
  clientId = null,
  customerName = null,
  customerPan = null,
}) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState(filterType || "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadType, setUploadType] = useState(filterType || "form16");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

  const fetchVault = async () => {
    try {
      setLoading(true);
      const url = clientId ? `/admin/clients/${clientId}/vault` : "/documents";
      const res = await api.get(url);
      if (res.data?.status === "success" || Array.isArray(res.data)) {
        const docs = res.data.data || res.data;
        setDocuments(docs);
      }
    } catch (err) {
      console.error("Failed to fetch vault documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchVault();
      if (filterType) setActiveTab(filterType);
    }
  }, [visible, filterType]);

  const handleUploadToVault = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Please select a file to upload.");
      return;
    }
    setUploadError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("type", uploadType);
      formData.append("assessment_year", assessmentYear);
      formData.append("source", "vault_direct");
      if (uploadTitle.trim()) {
        formData.append("title", uploadTitle.trim());
      }

      const res = await api.post("/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.status === "success" || res.data?.data) {
        setShowUploadForm(false);
        setUploadFile(null);
        setUploadTitle("");
        fetchVault();
      }
    } catch (err) {
      setUploadError(err.response?.data?.message || "Failed to upload document to vault.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm("Are you sure you want to remove this document from your vault?")) return;
    try {
      await api.delete(`/documents/${docId}`);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
    } catch (err) {
      alert("Failed to delete document.");
    }
  };

  const handleUseDocument = (doc) => {
    if (onSelectDocument) {
      onSelectDocument(doc);
    }
    onClose();
  };

  // Filter documents
  const filteredDocs = documents.filter((d) => {
    if (activeTab !== "all" && d.type !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (d.title || "").toLowerCase().includes(q);
      const matchFile = (d.original_filename || "").toLowerCase().includes(q);
      const matchAy = (d.assessment_year || "").toLowerCase().includes(q);
      return matchTitle || matchFile || matchAy;
    }
    return true;
  });

  return (
    <CModal
      visible={visible}
      onClose={onClose}
      size="xl"
      alignment="center"
      scrollable
      backdrop="static"
    >
      <CModalHeader style={{ background: "linear-gradient(135deg, #0E1B2E 0%, #1A2E4C 100%)", color: "#ffffff", border: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FolderLock size={20} color="#60A5FA" />
          </div>
          <div>
            <CModalTitle style={{ fontSize: "16px", fontWeight: "800", color: "#ffffff", margin: 0 }}>
              📁 Document Vault {customerName ? `· ${customerName}` : ""} {customerPan ? `(${customerPan})` : ""}
            </CModalTitle>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)" }}>
              Permanent secure archive · Stored documents for your ITR returns &amp; Tax Agent filings
            </span>
          </div>
        </div>
      </CModalHeader>

      <CModalBody style={{ background: "#F8FAFC", padding: "20px" }}>
        {/* Top Control Bar: Search + Upload New + Category Tabs */}
        <div style={{ background: "#ffffff", padding: "14px 16px", borderRadius: "14px", border: "1px solid #E2E8F0", marginBottom: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
            <div style={{ position: "relative", flex: 1, minWidth: "220px", maxWidth: "380px" }}>
              <Search size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
              <input
                type="text"
                placeholder="Search vault documents, employer, year..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  padding: "7px 12px 7px 34px",
                  borderRadius: "8px",
                  border: "1px solid #CBD5E1",
                  fontSize: "12.5px",
                  outline: "none",
                }}
              />
            </div>

            <button
              onClick={() => setShowUploadForm((prev) => !prev)}
              style={{
                background: showUploadForm ? "#475569" : "linear-gradient(135deg, #0A8E4B 0%, #059669 100%)",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "8px 16px",
                fontSize: "12.5px",
                fontWeight: "700",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 2px 6px rgba(10, 142, 75, 0.2)",
              }}
            >
              {showUploadForm ? <X size={15} /> : <Plus size={15} />}
              <span>{showUploadForm ? "Cancel Upload" : "Upload Document to Vault"}</span>
            </button>
          </div>

          {/* Quick Category Filter Pills */}
          <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
            {[
              { id: "all", label: "All Documents", count: documents.length },
              { id: "itr_return", label: "📜 Past Filed ITRs", count: documents.filter((d) => d.type === "itr_return").length },
              { id: "form16", label: "Form 16", count: documents.filter((d) => d.type === "form16").length },
              { id: "form26as", label: "Form 26AS", count: documents.filter((d) => d.type === "form26as").length },
              { id: "ais_tis", label: "AIS / TIS", count: documents.filter((d) => d.type === "ais_tis").length },
              { id: "salary_slip", label: "Salary Slips", count: documents.filter((d) => d.type === "salary_slip").length },
              { id: "investment_proof", label: "80C/80D Proofs", count: documents.filter((d) => d.type === "investment_proof").length },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    background: isSelected ? "#0E1B2E" : "#F1F5F9",
                    color: isSelected ? "#ffffff" : "#475569",
                    border: "none",
                    borderRadius: "20px",
                    padding: "4px 12px",
                    fontSize: "11.5px",
                    fontWeight: isSelected ? "800" : "600",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      style={{
                        background: isSelected ? "rgba(255,255,255,0.25)" : "#E2E8F0",
                        padding: "1px 6px",
                        borderRadius: "10px",
                        fontSize: "10px",
                      }}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsible Upload to Vault Form */}
        {showUploadForm && (
          <form
            onSubmit={handleUploadToVault}
            style={{
              background: "#ffffff",
              border: "2px dashed #0A8E4B",
              borderRadius: "14px",
              padding: "18px 20px",
              marginBottom: "18px",
            }}
          >
            <h6 style={{ fontWeight: "800", color: "#0A8E4B", fontSize: "14px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <Upload size={16} /> Add New Document to Your Permanent Vault
            </h6>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                  Document Type
                </label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value)}
                  style={{ width: "100%", padding: "7px 10px", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "12.5px" }}
                >
                  <option value="form16">Form 16 (Salary TDS Certificate)</option>
                  <option value="form26as">Form 26AS (Tax Credit Statement)</option>
                  <option value="ais_tis">Annual Information Statement (AIS/TIS)</option>
                  <option value="salary_slip">Salary Slip / Proof</option>
                  <option value="investment_proof">Section 80C/80D Proof (LIC, PPF, Mediclaim)</option>
                  <option value="capital_gains">Capital Gains P&L / Mutual Funds</option>
                  <option value="bank_statement">Bank Interest Certificate</option>
                  <option value="other">Other Supporting Document</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                  Document Label / Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Form 16 Infosys or LIC Policy Receipt"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  style={{ width: "100%", padding: "7px 10px", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "12.5px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#334155", display: "block", marginBottom: "4px" }}>
                  Select File (PDF, JPG, PNG up to 10MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  style={{ fontSize: "12px", width: "100%" }}
                />
              </div>
            </div>

            {uploadError && (
              <div style={{ color: "#dc2626", fontSize: "12px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "4px" }}>
                <AlertCircle size={14} /> {uploadError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setShowUploadForm(false)}
                style={{ background: "#F1F5F9", border: "1px solid #CBD5E1", padding: "6px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                style={{
                  background: "#0A8E4B",
                  color: "#ffffff",
                  border: "none",
                  padding: "6px 18px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                {uploading ? <CSpinner size="sm" /> : <Upload size={14} />}
                <span>{uploading ? "Uploading..." : "Save to Vault"}</span>
              </button>
            </div>
          </form>
        )}

        {/* Documents Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <CSpinner color="primary" />
            <div style={{ marginTop: "10px", fontSize: "13px", color: "#64748B" }}>Accessing secure Document Vault...</div>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px 20px", background: "#ffffff", borderRadius: "14px", border: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: "40px", marginBottom: "10px" }}>📂</div>
            <h6 style={{ fontWeight: "800", color: "#1E293B", fontSize: "15px" }}>No documents found in this view</h6>
            <p style={{ fontSize: "12.5px", color: "#64748B", maxWidth: "420px", margin: "0 auto 16px auto" }}>
              Upload your Form 16, AIS, or tax proofs once. They will stay permanently archived here for all future returns and Tax Agent sessions.
            </p>
            <button
              onClick={() => setShowUploadForm(true)}
              style={{
                background: "#0A8E4B",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "8px 18px",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <Upload size={14} /> Upload First Document
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "14px",
            }}
          >
            {filteredDocs.map((doc) => {
              const isForm16 = doc.type === "form16";
              const parsed = doc.parsed_data || {};
              const hasParsedSalary = parsed.grossSalary > 0;

              return (
                <div
                  key={doc.id}
                  style={{
                    background: "#ffffff",
                    borderRadius: "14px",
                    border: "1.5px solid #E2E8F0",
                    padding: "16px",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div>
                    {/* Header: Icon + Category + Year */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px", marginBottom: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div
                          style={{
                            width: "34px",
                            height: "34px",
                            borderRadius: "10px",
                            background: isForm16 ? "#ECFDF5" : "#EFF6FF",
                            color: isForm16 ? "#0A8E4B" : "#2563EB",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <FileText size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: "800", fontSize: "13.5px", color: "#0F172A", lineHeight: "1.3" }}>
                            {doc.title || doc.original_filename}
                          </div>
                          <div style={{ fontSize: "11px", color: "#64748B", display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
                            <span>{doc.category_label || doc.type}</span>
                            <span>•</span>
                            <span>{doc.formatted_size}</span>
                          </div>
                        </div>
                      </div>

                      <span
                        style={{
                          background: "#F1F5F9",
                          color: "#475569",
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "2px 8px",
                          borderRadius: "6px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        AY {doc.assessment_year}
                      </span>
                    </div>

                    {/* Parsed Highlights Box */}
                    {hasParsedSalary && (
                      <div
                        style={{
                          background: "#F0FDF4",
                          border: "1px solid #BBF7D0",
                          borderRadius: "10px",
                          padding: "10px 12px",
                          margin: "10px 0",
                          fontSize: "12px",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                          <span style={{ color: "#166534" }}>Gross Salary:</span>
                          <strong style={{ color: "#0F172A" }}>₹{Number(parsed.grossSalary).toLocaleString("en-IN")}</strong>
                        </div>
                        {parsed.totalTds > 0 && (
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                            <span style={{ color: "#166534" }}>TDS Deducted:</span>
                            <strong style={{ color: "#0A8E4B" }}>₹{Number(parsed.totalTds).toLocaleString("en-IN")}</strong>
                          </div>
                        )}
                        {parsed.employerName && (
                          <div style={{ fontSize: "11px", color: "#475569", marginTop: "4px" }}>
                            Employer: <strong>{parsed.employerName}</strong>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Metadata strip */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#94A3B8", marginTop: "4px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                        <ShieldCheck size={13} color="#0A8E4B" /> Encrypted Vault Stored
                      </span>
                      <span>•</span>
                      <span>Uploaded {new Date(doc.created_at).toLocaleDateString("en-IN")}</span>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      marginTop: "14px",
                      paddingTop: "10px",
                      borderTop: "1px solid #F1F5F9",
                    }}
                  >
                    {/* Primary Select / Use CTA */}
                    {selectMode || isForm16 ? (
                      <button
                        onClick={() => handleUseDocument(doc)}
                        style={{
                          background: "linear-gradient(135deg, #0A8E4B 0%, #059669 100%)",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "8px",
                          padding: "6px 14px",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          boxShadow: "0 2px 4px rgba(10, 142, 75, 0.2)",
                        }}
                      >
                        <Sparkles size={13} />
                        <span>Use This Document</span>
                      </button>
                    ) : (
                      <span style={{ fontSize: "11.5px", color: "#64748B", fontWeight: "600" }}>Stored in Vault</span>
                    )}

                    {/* Secondary Actions: Download & Delete */}
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <a
                        href={doc.download_url}
                        target="_blank"
                        rel="noreferrer"
                        download={doc.original_filename}
                        style={{
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          color: "#475569",
                          borderRadius: "6px",
                          padding: "6px",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          textDecoration: "none",
                        }}
                        title="Download Document"
                      >
                        <Download size={14} />
                      </a>

                      <button
                        onClick={() => handleDelete(doc.id)}
                        style={{
                          background: "#FEF2F2",
                          border: "1px solid #FECACA",
                          color: "#DC2626",
                          borderRadius: "6px",
                          padding: "6px",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                        title="Delete from Vault"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CModalBody>

      <CModalFooter style={{ background: "#ffffff", borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between" }}>
        <div style={{ fontSize: "12px", color: "#64748B", display: "flex", alignItems: "center", gap: "6px" }}>
          <span>🔒 256-Bit Encrypted Tax Vault</span>
          <span>•</span>
          <span>Auto-synchronized with Income Tax Dept Records</span>
        </div>
        <CButton color="secondary" variant="outline" onClick={onClose} style={{ fontSize: "13px", fontWeight: "600" }}>
          Close Vault
        </CButton>
      </CModalFooter>
    </CModal>
  );
}

