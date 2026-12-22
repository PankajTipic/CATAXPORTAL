import React, { useState, useEffect, useMemo } from "react";
import api from "../api/client";
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CSpinner,
  CBadge,
} from "@coreui/react";
import {
  BookOpen,
  Download,
  Search,
  CheckCircle2,
  FileText,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Compass,
  Layers,
  Landmark,
  Scale,
  Percent,
  TrendingUp,
  Globe,
  Receipt,
  Calculator,
  UploadCloud,
  ShieldAlert,
  Bot,
  CheckCheck,
  ClipboardCheck,
  Send,
  Bell,
  HelpCircle,
  Printer,
  Sparkles,
  Info,
} from "lucide-react";
import html2pdf from "html2pdf.js";

// Helper for dynamic Lucide icons
const iconMap = {
  Compass: <Compass size={18} color="#2563EB" />,
  FileCheck: <CheckCircle2 size={18} color="#059669" />,
  Layers: <Layers size={18} color="#7C3AED" />,
  FileText: <FileText size={18} color="#D97706" />,
  AlertCircle: <AlertTriangle size={18} color="#EA580C" />,
  Landmark: <Landmark size={18} color="#0D9488" />,
  Scale: <Scale size={18} color="#4F46E5" />,
  Percent: <Percent size={18} color="#16A34A" />,
  TrendingUp: <TrendingUp size={18} color="#0284C7" />,
  Globe: <Globe size={18} color="#6366F1" />,
  Receipt: <Receipt size={18} color="#8B5CF6" />,
  Calculator: <Calculator size={18} color="#059669" />,
  UploadCloud: <UploadCloud size={18} color="#3B82F6" />,
  ShieldAlert: <ShieldAlert size={18} color="#DC2626" />,
  Bot: <Bot size={18} color="#EC4899" />,
  CheckCheck: <CheckCheck size={18} color="#10B981" />,
  ClipboardCheck: <ClipboardCheck size={18} color="#7C3AED" />,
  Send: <Send size={18} color="#0284C7" />,
  Bell: <Bell size={18} color="#F59E0B" />,
  HelpCircle: <HelpCircle size={18} color="#64748B" />,
};

export default function UserGuidelinesModal({ visible, onClose, initialTab = "guide" }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab); // 'guide' | 'checklist' | 'pdf'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [checkedItems, setCheckedItems] = useState({});
  const [pdfGenerating, setPdfGenerating] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchGuidelines();
      setActiveTab(initialTab);
    }
  }, [visible, initialTab]);

  const fetchGuidelines = async () => {
    setLoading(true);
    try {
      const res = await api.get("/guidelines");
      if (res.data?.status === "success") {
        setData(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load guidelines:", err);
    } finally {
      setLoading(false);
    }
  };

  const sections = data?.sections || [];
  const checklist = data?.checklist || [];

  // Unique categories
  const categories = useMemo(() => {
    const cats = new Set(sections.map((s) => s.category).filter(Boolean));
    return ["all", ...Array.from(cats)];
  }, [sections]);

  // Filtered sections
  const filteredSections = useMemo(() => {
    return sections.filter((s) => {
      const matchCat = selectedCategory === "all" || s.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        (s.category && s.category.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [sections, selectedCategory, searchQuery]);

  // Toggle checklist
  const toggleCheck = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const checkedCount = Object.values(checkedItems).filter(Boolean).length;

  // Download PDF functionality
  const handleDownloadPdf = () => {
    if (data?.pdf_url) {
      // Direct download of uploaded PDF
      window.open(data.pdf_url, "_blank");
      return;
    }

    // Dynamic generation via html2pdf
    setPdfGenerating(true);
    const element = document.getElementById("tiqtax-printable-guidelines");
    if (!element) {
      setPdfGenerating(false);
      return;
    }

    const opt = {
      margin: [10, 10, 10, 10],
      filename: `TIQTAX_User_Guidance_Tax_Filing_Guide.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => setPdfGenerating(false))
      .catch((e) => {
        console.error("PDF generation failed:", e);
        setPdfGenerating(false);
      });
  };

  return (
    <CModal
      visible={visible}
      onClose={onClose}
      size="xl"
      scrollable
      backdrop="static"
      className="guidelines-modal"
    >
      {/* ── HEADER ── */}
      <CModalHeader
        style={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
          color: "#FFFFFF",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          padding: "16px 22px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", flexWrap: "wrap", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #FF1493 0%, #7C3AED 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                boxShadow: "0 4px 12px rgba(255, 20, 147, 0.35)",
              }}
            >
              <BookOpen size={22} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h5 style={{ margin: 0, fontWeight: "900", fontSize: "16px", letterSpacing: "-0.2px", color: "#FFFFFF" }}>
                  {data?.title || "TIQTAX – User Guidance & Tax Filing Guide"}
                </h5>
                <span
                  style={{
                    background: "rgba(56, 189, 248, 0.2)",
                    color: "#38BDF8",
                    border: "1px solid rgba(56, 189, 248, 0.3)",
                    fontSize: "9.5px",
                    fontWeight: "800",
                    padding: "2px 8px",
                    borderRadius: "100px",
                    textTransform: "uppercase",
                  }}
                >
                  Official Guide
                </span>
              </div>
              <p style={{ margin: "2px 0 0 0", color: "#94A3B8", fontSize: "11.5px" }}>
                {data?.subtitle || "A practical guide to help taxpayers understand the filing process, prepare documents and review with confidence."}
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={handleDownloadPdf}
              disabled={pdfGenerating}
              style={{
                background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "8px",
                padding: "6px 14px",
                fontSize: "11.5px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
                transition: "all 0.15s ease",
              }}
              title="Download Complete PDF Guide"
            >
              <Download size={14} />
              <span>{pdfGenerating ? "Generating..." : "Download PDF"}</span>
            </button>

            <button
              onClick={onClose}
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                color: "#CBD5E1",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "8px",
                padding: "6px 12px",
                fontSize: "11.5px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              ✕ Close
            </button>
          </div>
        </div>
      </CModalHeader>

      {/* ── TABS NAVIGATION ── */}
      <div
        style={{
          background: "#F8FAFC",
          borderBottom: "1px solid #E2E8F0",
          padding: "10px 22px 0 22px",
          display: "flex",
          gap: "8px",
          overflowX: "auto",
        }}
      >
        {[
          { id: "guide", label: "📖 20-Point Filing Guide", count: sections.length },
          { id: "checklist", label: "✅ Quick Pre-Filing Checklist", count: `${checkedCount}/${checklist.length}` },
          { id: "pdf", label: "📄 PDF Document View", badge: data?.pdf_url ? "Uploaded" : "Live" },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                border: "none",
                background: active ? "#FFFFFF" : "transparent",
                color: active ? "#0F172A" : "#64748B",
                fontWeight: active ? "800" : "600",
                fontSize: "12px",
                padding: "8px 16px",
                borderRadius: "8px 8px 0 0",
                borderBottom: active ? "3px solid #6366F1" : "3px solid transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: active ? "0 -2px 6px rgba(0,0,0,0.03)" : "none",
                transition: "all 0.15s ease",
              }}
            >
              <span>{tab.label}</span>
              {tab.count && (
                <span
                  style={{
                    background: active ? "rgba(99, 102, 241, 0.15)" : "rgba(100, 116, 139, 0.12)",
                    color: active ? "#4F46E5" : "#64748B",
                    fontSize: "10px",
                    fontWeight: "800",
                    padding: "1px 6px",
                    borderRadius: "100px",
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── BODY ── */}
      <CModalBody style={{ padding: "20px 22px", background: "#F1F5F9", minHeight: "450px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#64748B" }}>
            <CSpinner color="primary" />
            <div style={{ marginTop: "12px", fontSize: "13px", fontWeight: "600" }}>
              Loading official tax guidance & rules...
            </div>
          </div>
        ) : (
          <>
            {/* ═══════════ TAB 1: 20-POINT GUIDELINES ═══════════ */}
            {activeTab === "guide" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Welcome Card Banner */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #4338CA 0%, #6366F1 50%, #8B5CF6 100%)",
                    borderRadius: "12px",
                    padding: "16px 20px",
                    color: "#FFFFFF",
                    boxShadow: "0 4px 14px rgba(79, 70, 229, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Sparkles size={16} color="#FDE047" />
                      <span style={{ fontWeight: "800", fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        Welcome to TIQTAX
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px", lineHeight: "1.5", maxWidth: "780px", color: "#E0E7FF" }}>
                      TIQTAX is designed to make your income-tax filing journey simple, organised and transparent.
                      This guide explains important filing steps, documents and common areas taxpayers often miss.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("checklist")}
                    style={{
                      background: "rgba(255, 255, 255, 0.18)",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      color: "#FFFFFF",
                      borderRadius: "8px",
                      padding: "6px 14px",
                      fontSize: "11px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    View Quick Checklist →
                  </button>
                </div>

                {/* Filter & Search Bar */}
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "10px",
                    padding: "10px 14px",
                    border: "1px solid #E2E8F0",
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <div style={{ flex: "1 1 240px", position: "relative" }}>
                    <Search
                      size={14}
                      style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }}
                    />
                    <input
                      type="text"
                      placeholder="Search filing steps, Form 16, AIS, deductions, capital gains..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "6px 10px 6px 32px",
                        borderRadius: "6px",
                        border: "1px solid #CBD5E1",
                        fontSize: "12px",
                        outline: "none",
                        background: "#F8FAFC",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", gap: "4px", overflowX: "auto", flexWrap: "wrap" }}>
                    {categories.slice(0, 7).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        style={{
                          border: "none",
                          background: selectedCategory === cat ? "#0F172A" : "#F1F5F9",
                          color: selectedCategory === cat ? "#FFFFFF" : "#475569",
                          fontSize: "11px",
                          fontWeight: selectedCategory === cat ? "700" : "500",
                          padding: "4px 10px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {cat === "all" ? "All Points" : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid of 20 Guidance Points */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
                    gap: "12px",
                  }}
                >
                  {filteredSections.map((sec) => (
                    <div
                      key={sec.id}
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "12px",
                        padding: "16px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "#818CF8";
                        e.currentTarget.style.boxShadow = "0 6px 18px rgba(99, 102, 241, 0.08)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "#E2E8F0";
                        e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.02)";
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "32px",
                              height: "32px",
                              borderRadius: "8px",
                              background: "#EEF2FF",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {iconMap[sec.icon] || <FileText size={18} color="#4F46E5" />}
                          </div>
                          <div>
                            <span
                              style={{
                                fontSize: "10px",
                                fontWeight: "800",
                                color: "#6366F1",
                                textTransform: "uppercase",
                                letterSpacing: "0.5px",
                              }}
                            >
                              Point #{sec.id} • {sec.category || "General"}
                            </span>
                            <h6 style={{ margin: "2px 0 0 0", fontSize: "13px", fontWeight: "800", color: "#0F172A", lineHeight: "1.3" }}>
                              {sec.title}
                            </h6>
                          </div>
                        </div>
                      </div>

                      <p style={{ margin: "4px 0 0 0", color: "#475569", fontSize: "12px", lineHeight: "1.55" }}>
                        {sec.content}
                      </p>
                    </div>
                  ))}
                </div>

                {filteredSections.length === 0 && (
                  <div style={{ textAlign: "center", padding: "40px 20px", color: "#64748B", background: "#FFFFFF", borderRadius: "10px" }}>
                    🔍 No guidelines match your search. Try changing keywords or resetting category filter.
                  </div>
                )}

                {/* TIQTAX Reminder Box */}
                {data?.reminder && (
                  <div
                    style={{
                      background: "#FFFBEB",
                      border: "1px solid #FCD34D",
                      borderRadius: "12px",
                      padding: "16px 20px",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "14px",
                    }}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        background: "#FEF3C7",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#D97706",
                        flexShrink: 0,
                      }}
                    >
                      <Info size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: "800", color: "#92400E", fontSize: "13px" }}>
                        🔔 TIQTAX Reminder
                      </div>
                      <p style={{ margin: "4px 0 0 0", color: "#78350F", fontSize: "12px", lineHeight: "1.5" }}>
                        {data.reminder}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════ TAB 2: QUICK CHECKLIST ═══════════ */}
            {activeTab === "checklist" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div
                  style={{
                    background: "linear-gradient(135deg, #059669 0%, #10B981 100%)",
                    borderRadius: "12px",
                    padding: "18px 22px",
                    color: "#FFFFFF",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <div>
                    <h5 style={{ margin: 0, fontWeight: "900", fontSize: "16px" }}>
                      Quick Checklist – Before You Click “Submit”
                    </h5>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#D1FAE5" }}>
                      Verify all essential checkpoints before finalizing and submitting your Income Tax Return.
                    </p>
                  </div>
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.2)",
                      padding: "8px 16px",
                      borderRadius: "10px",
                      fontWeight: "800",
                      fontSize: "14px",
                    }}
                  >
                    {checkedCount} / {checklist.length} Verified
                  </div>
                </div>

                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    padding: "16px 20px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {checklist.map((item, idx) => {
                      const isChecked = !!checkedItems[idx];
                      return (
                        <div
                          key={idx}
                          onClick={() => toggleCheck(idx)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "10px 14px",
                            borderRadius: "8px",
                            background: isChecked ? "rgba(16, 185, 129, 0.08)" : "#F8FAFC",
                            border: isChecked ? "1px solid #10B981" : "1px solid #E2E8F0",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <div
                            style={{
                              width: "22px",
                              height: "22px",
                              borderRadius: "6px",
                              background: isChecked ? "#10B981" : "#FFFFFF",
                              border: isChecked ? "none" : "2px solid #CBD5E1",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#FFFFFF",
                              fontWeight: "800",
                              fontSize: "13px",
                              flexShrink: 0,
                            }}
                          >
                            {isChecked && "✓"}
                          </div>
                          <span
                            style={{
                              fontSize: "12.5px",
                              fontWeight: isChecked ? "700" : "500",
                              color: isChecked ? "#065F46" : "#1E293B",
                              textDecoration: isChecked ? "none" : "none",
                            }}
                          >
                            {item}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                    <button
                      onClick={() => {
                        const all = {};
                        checklist.forEach((_, i) => (all[i] = true));
                        setCheckedItems(all);
                      }}
                      style={{
                        background: "#F1F5F9",
                        border: "1px solid #CBD5E1",
                        color: "#334155",
                        borderRadius: "6px",
                        padding: "5px 12px",
                        fontSize: "11px",
                        fontWeight: "700",
                        cursor: "pointer",
                      }}
                    >
                      Check All Items
                    </button>
                    <button
                      onClick={() => setCheckedItems({})}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#64748B",
                        fontSize: "11px",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      Reset Checklist
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════ TAB 3: PDF DOCUMENT VIEW ═══════════ */}
            {activeTab === "pdf" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    padding: "16px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <div>
                    <h6 style={{ margin: 0, fontWeight: "800", fontSize: "14px", color: "#0F172A" }}>
                      {data?.pdf_name || "Official TIQTAX Tax Filing Guide (PDF)"}
                    </h6>
                    <span style={{ fontSize: "11.5px", color: "#64748B" }}>
                      Version {data?.version || "1.0"} • Updated on {data?.updated_at ? new Date(data.updated_at).toLocaleDateString("en-IN") : "Recent"}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={handleDownloadPdf}
                      style={{
                        background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "8px",
                        padding: "7px 16px",
                        fontSize: "12px",
                        fontWeight: "700",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        cursor: "pointer",
                      }}
                    >
                      <Download size={14} />
                      <span>Download PDF</span>
                    </button>

                    {data?.pdf_url && (
                      <a
                        href={data.pdf_url}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          background: "#F1F5F9",
                          border: "1px solid #CBD5E1",
                          color: "#0F172A",
                          borderRadius: "8px",
                          padding: "7px 14px",
                          fontSize: "12px",
                          fontWeight: "700",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          textDecoration: "none",
                        }}
                      >
                        <ExternalLink size={14} />
                        <span>Open in New Tab</span>
                      </a>
                    )}
                  </div>
                </div>

                {data?.pdf_url ? (
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      height: "600px",
                      overflow: "hidden",
                    }}
                  >
                    <iframe
                      src={`${data.pdf_url}#toolbar=1`}
                      title="Guidelines PDF Viewer"
                      width="100%"
                      height="100%"
                      style={{ border: "none" }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      padding: "40px 20px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "36px", marginBottom: "10px" }}>📄</div>
                    <h6 style={{ fontWeight: "800", color: "#1E293B" }}>
                      Direct PDF Viewer Ready
                    </h6>
                    <p style={{ fontSize: "12px", color: "#64748B", maxWidth: "460px", margin: "4px auto 16px" }}>
                      You can instantly generate and download the authentic complete 20-point PDF document right away.
                    </p>
                    <button
                      onClick={handleDownloadPdf}
                      style={{
                        background: "#0F172A",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "8px",
                        padding: "8px 20px",
                        fontSize: "12px",
                        fontWeight: "700",
                        cursor: "pointer",
                      }}
                    >
                      ⬇️ Download PDF Now
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* ── HIDDEN PRINTABLE CONTAINER FOR HTML2PDF ── */}
        <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
          <div
            id="tiqtax-printable-guidelines"
            style={{
              width: "750px",
              padding: "36px 40px",
              fontFamily: "Arial, sans-serif",
              color: "#1E293B",
              background: "#FFFFFF",
              lineHeight: "1.45",
            }}
          >
            <div style={{ borderBottom: "2px solid #0F172A", paddingBottom: "14px", marginBottom: "20px" }}>
              <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "900", color: "#0F172A" }}>
                TIQTAX – User Guidance & Tax Filing Guide
              </h2>
              <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748B", fontStyle: "italic" }}>
                A practical guide to help taxpayers understand the filing process, prepare documents and review their return with confidence.
              </p>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <h4 style={{ margin: "0 0 6px 0", fontSize: "14px", fontWeight: "800", color: "#0F172A" }}>
                Welcome to TIQTAX
              </h4>
              <p style={{ margin: 0, fontSize: "11px", color: "#334155" }}>
                TIQTAX is designed to make your income-tax filing journey simple, organised and transparent. This guide explains important filing steps, documents and common areas taxpayers often miss.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {sections.map((s) => (
                <div key={s.id} style={{ pageBreakInside: "avoid" }}>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#0F172A", marginBottom: "2px" }}>
                    {s.id}. {s.title}
                  </div>
                  <div style={{ fontSize: "10.5px", color: "#334155", textAlign: "justify" }}>
                    {s.content}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "24px", paddingTop: "14px", borderTop: "1px solid #CBD5E1", pageBreakInside: "avoid" }}>
              <div style={{ fontSize: "13px", fontWeight: "800", color: "#0F172A", marginBottom: "8px" }}>
                Quick Checklist – Before You Click “Submit”
              </div>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "10.5px", color: "#334155" }}>
                {checklist.map((c, i) => (
                  <li key={i} style={{ marginBottom: "3px" }}>{c}</li>
                ))}
              </ul>
            </div>

            {data?.reminder && (
              <div style={{ marginTop: "20px", padding: "10px 14px", background: "#FEF3C7", borderRadius: "6px", pageBreakInside: "avoid" }}>
                <div style={{ fontSize: "11.5px", fontWeight: "800", color: "#92400E", marginBottom: "3px" }}>
                  TIQTAX Reminder
                </div>
                <div style={{ fontSize: "10px", color: "#78350F" }}>
                  {data.reminder}
                </div>
              </div>
            )}
          </div>
        </div>
      </CModalBody>

      {/* ── FOOTER ── */}
      <CModalFooter style={{ background: "#FFFFFF", borderTop: "1px solid #E2E8F0", padding: "10px 22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
          <span style={{ fontSize: "11px", color: "#64748B" }}>
            Need expert assistance? You can connect with our Tax Agents or consult our AI Tax Assistant anytime.
          </span>
          <button
            onClick={onClose}
            style={{
              background: "#0F172A",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "6px",
              padding: "6px 16px",
              fontSize: "11.5px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            Done
          </button>
        </div>
      </CModalFooter>
    </CModal>
  );
}

