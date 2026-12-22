import React, { useState, useEffect, useMemo } from "react";
import {
  CSpinner,
  CBadge,
  CAlert,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
} from "@coreui/react";
import {
  FolderLock,
  FileText,
  Download,
  Eye,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  User,
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Laptop,
  Briefcase,
  Layers,
  FileSpreadsheet,
  FileCheck,
  Building,
  DollarSign,
  Maximize2,
  Minimize2,
} from "lucide-react";
import api from "../api/client";
import DocumentVaultModal from "./DocumentVaultModal";

export default function AdminDocumentVault({ currentUser }) {
  // Tabs: 'self_filing' or 'hire_agent'
  const [activeTab, setActiveTab] = useState("self_filing");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    stats: {
      total_documents: 0,
      self_filing_customers_count: 0,
      hire_agent_customers_count: 0,
      total_self_docs: 0,
      total_hire_docs: 0,
    },
    self_filing_customers: [],
    hire_agent_customers: [],
  });

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAy, setSelectedAy] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [expandedCustomerIds, setExpandedCustomerIds] = useState(new Set());
  const [downloadingDocId, setDownloadingDocId] = useState(null);

  // Client Vault Modal (for single customer deep-dive)
  const [clientVaultModal, setClientVaultModal] = useState({
    visible: false,
    clientId: null,
    customerName: "",
    customerPan: "",
  });

  // Document Detail Preview Modal
  const [previewDoc, setPreviewDoc] = useState(null);

  const fetchAdminVault = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/admin/vault");
      if (res.data?.status === "success") {
        setData(res.data);
        // By default, auto-expand the first customer if available
        const currentList =
          activeTab === "self_filing"
            ? res.data.self_filing_customers
            : res.data.hire_agent_customers;
        if (currentList && currentList.length > 0) {
          setExpandedCustomerIds(new Set([currentList[0].user_id]));
        }
      }
    } catch (err) {
      console.error("Failed to fetch admin document vault:", err);
      setError("Unable to load document vault data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminVault();
  }, []);

  // Handle accordion toggle
  const toggleCustomer = (userId) => {
    setExpandedCustomerIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const expandAll = () => {
    const activeList =
      activeTab === "self_filing"
        ? data.self_filing_customers
        : data.hire_agent_customers;
    setExpandedCustomerIds(new Set(activeList.map((c) => c.user_id)));
  };

  const collapseAll = () => {
    setExpandedCustomerIds(new Set());
  };

  // Secure download handler
  const handleDownload = async (doc) => {
    if (!doc.id) return;
    setDownloadingDocId(doc.id);
    try {
      if (typeof doc.id === "string" && doc.id.startsWith("ar_") && doc.download_url) {
        window.open(doc.download_url, "_blank");
        return;
      }
      const res = await api.get(`/documents/${doc.id}/download`, {
        responseType: "blob",
      });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", doc.original_filename || `document_${doc.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Document download failed:", err);
      if (doc.download_url) {
        window.open(doc.download_url, "_blank");
      } else {
        alert("Failed to download document file.");
      }
    } finally {
      setDownloadingDocId(null);
    }
  };

  // Filter customers and their documents
  const currentCustomerList =
    activeTab === "self_filing"
      ? data.self_filing_customers
      : data.hire_agent_customers;

  const filteredCustomers = useMemo(() => {
    return currentCustomerList
      .map((customer) => {
        // Filter documents inside this customer
        const docs = customer.documents.filter((doc) => {
          if (selectedAy !== "all" && doc.assessment_year !== selectedAy) {
            return false;
          }
          if (selectedType !== "all" && doc.type !== selectedType) {
            return false;
          }
          if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const matchCustName = (customer.name || "").toLowerCase().includes(q);
            const matchCustPan = (customer.pan || "").toLowerCase().includes(q);
            const matchCustEmail = (customer.email || "").toLowerCase().includes(q);
            const matchDocTitle = (doc.title || "").toLowerCase().includes(q);
            const matchDocFile = (doc.original_filename || "").toLowerCase().includes(q);
            return (
              matchCustName ||
              matchCustPan ||
              matchCustEmail ||
              matchDocTitle ||
              matchDocFile
            );
          }
          return true;
        });

        // Also check if customer itself matches search query even if all docs didn't filter out
        const q = searchQuery.toLowerCase().trim();
        const customerMatchesQuery =
          !q ||
          (customer.name || "").toLowerCase().includes(q) ||
          (customer.pan || "").toLowerCase().includes(q) ||
          (customer.email || "").toLowerCase().includes(q) ||
          (customer.phone || "").toLowerCase().includes(q);

        return {
          ...customer,
          matchedDocuments: docs,
          hasMatch: docs.length > 0 || customerMatchesQuery,
        };
      })
      .filter((customer) => {
        if (!searchQuery.trim() && selectedAy === "all" && selectedType === "all") {
          return true;
        }
        return customer.matchedDocuments.length > 0;
      });
  }, [currentCustomerList, searchQuery, selectedAy, selectedType]);

  // Unique AY list across all customers
  const allAys = useMemo(() => {
    const ays = new Set();
    currentCustomerList.forEach((c) => {
      (c.assessment_years || []).forEach((ay) => ays.add(ay));
    });
    return Array.from(ays).sort().reverse();
  }, [currentCustomerList]);

  // Type badge styling helper
  const getTypeBadge = (type) => {
    switch (type) {
      case "form16":
        return { bg: "#DCFCE7", text: "#166534", border: "#86EFAC", label: "Form 16" };
      case "form26as":
        return { bg: "#FEF3C7", text: "#92400E", border: "#FCD34D", label: "Form 26AS" };
      case "ais_tis":
        return { bg: "#E0E7FF", text: "#3730A3", border: "#A5B4FC", label: "AIS / TIS" };
      case "itr_ack":
      case "itr_return":
        return { bg: "#F3E8FF", text: "#6B21A8", border: "#D8B4FE", label: "ITR Ack" };
      case "salary_slip":
        return { bg: "#F1F5F9", text: "#334155", border: "#CBD5E1", label: "Salary Slip" };
      case "capital_gains":
        return { bg: "#FFEDD5", text: "#9A3412", border: "#FDBA74", label: "Capital Gains" };
      default:
        return { bg: "#F8FAFC", text: "#475569", border: "#E2E8F0", label: type || "Document" };
    }
  };

  return (
    <div style={{ width: "100%", paddingBottom: "40px" }}>
      {/* ── TOP HERO HEADER ── */}
      <div
        style={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
          borderRadius: "12px",
          padding: "16px 20px",
          color: "#ffffff",
          marginBottom: "16px",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              boxShadow: "0 4px 12px rgba(99, 102, 241, 0.4)",
            }}
          >
            📁
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h5 style={{ fontWeight: "800", margin: 0, fontSize: "17px", letterSpacing: "-0.3px" }}>
                Platform Document Vault
              </h5>
              <span
                style={{
                  background: "rgba(99, 102, 241, 0.25)",
                  color: "#A5B4FC",
                  border: "1px solid rgba(99, 102, 241, 0.4)",
                  padding: "1px 7px",
                  borderRadius: "100px",
                  fontSize: "9.5px",
                  fontWeight: "800",
                }}
              >
                ADMIN REPOSITORY
              </span>
            </div>
            <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "#94A3B8" }}>
              Central repository of client tax proofs, Form 16, Form 26AS, AIS/TIS & filed returns
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={fetchAdminVault}
            disabled={loading}
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "#ffffff",
              padding: "6px 12px",
              borderRadius: "8px",
              fontSize: "11.5px",
              fontWeight: "700",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              transition: "all 0.15s ease",
            }}
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh Vault</span>
          </button>
        </div>
      </div>

      {/* ── ERROR ALERT ── */}
      {error && (
        <CAlert color="danger" dismissible className="mb-3 fw-bold" style={{ fontSize: "12px" }}>
          {error}
        </CAlert>
      )}

      {/* ── STATS CARDS GRID ── */}
      <div className="row g-2 mb-3">
        {/* Total Documents */}
        <div className="col-6 col-md-3">
          <div
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              padding: "10px 14px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <span style={{ fontSize: "9px", fontWeight: "800", color: "#64748B", textTransform: "uppercase" }}>
                TOTAL VAULT DOCUMENTS
              </span>
              <span
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "5px",
                  background: "#EEF2FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                }}
              >
                📑
              </span>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "900", color: "#0F172A", marginTop: "2px" }}>
              {data.stats.total_documents || 0}
            </div>
            <div style={{ fontSize: "9.5px", color: "#6366F1", fontWeight: "700", marginTop: "1px" }}>
              Across all filing years
            </div>
          </div>
        </div>

        {/* Self-Filing Customers */}
        <div className="col-6 col-md-3">
          <div
            onClick={() => setActiveTab("self_filing")}
            style={{
              background: activeTab === "self_filing" ? "#F0FDF4" : "#ffffff",
              borderRadius: "10px",
              padding: "10px 14px",
              border: activeTab === "self_filing" ? "1.5px solid #16A34A" : "1px solid #E2E8F0",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <span style={{ fontSize: "9px", fontWeight: "800", color: "#166534", textTransform: "uppercase" }}>
                SELF-FILING CLIENTS
              </span>
              <span
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "5px",
                  background: "#DCFCE7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                }}
              >
                💻
              </span>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "900", color: "#166534", marginTop: "2px" }}>
              {data.stats.self_filing_customers_count || 0}
            </div>
            <div style={{ fontSize: "9.5px", color: "#15803D", fontWeight: "700", marginTop: "1px" }}>
              {data.stats.total_self_docs || 0} document(s) uploaded
            </div>
          </div>
        </div>

        {/* Hire Agent Customers */}
        <div className="col-6 col-md-3">
          <div
            onClick={() => setActiveTab("hire_agent")}
            style={{
              background: activeTab === "hire_agent" ? "#FAF5FF" : "#ffffff",
              borderRadius: "10px",
              padding: "10px 14px",
              border: activeTab === "hire_agent" ? "1.5px solid #9333EA" : "1px solid #E2E8F0",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <span style={{ fontSize: "9px", fontWeight: "800", color: "#7E22CE", textTransform: "uppercase" }}>
                HIRE AGENT CLIENTS
              </span>
              <span
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "5px",
                  background: "#F3E8FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                }}
              >
                👨‍💼
              </span>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "900", color: "#7E22CE", marginTop: "2px" }}>
              {data.stats.hire_agent_customers_count || 0}
            </div>
            <div style={{ fontSize: "9.5px", color: "#9333EA", fontWeight: "700", marginTop: "1px" }}>
              {data.stats.total_hire_docs || 0} document(s) uploaded
            </div>
          </div>
        </div>

        {/* Security & Audit */}
        <div className="col-6 col-md-3">
          <div
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              padding: "10px 14px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <span style={{ fontSize: "9px", fontWeight: "800", color: "#64748B", textTransform: "uppercase" }}>
                VAULT SECURITY
              </span>
              <span
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "5px",
                  background: "#ECFDF5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                }}
              >
                🛡️
              </span>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "900", color: "#0A8E4B", marginTop: "2px" }}>
              AES-256
            </div>
            <div style={{ fontSize: "9.5px", color: "#059669", fontWeight: "700", marginTop: "1px" }}>
              SHA-256 Hash Verified
            </div>
          </div>
        </div>
      </div>

      {/* ── TWO MAIN TABS (Self Filing vs Hire Agent) ── */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "12px",
          border: "1px solid #E2E8F0",
          boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
          marginBottom: "16px",
          padding: "6px",
        }}
      >
        <div style={{ display: "flex", gap: "6px" }}>
          {/* Tab 1: Self Filing */}
          <button
            onClick={() => setActiveTab("self_filing")}
            style={{
              flex: 1,
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              background:
                activeTab === "self_filing"
                  ? "linear-gradient(135deg, #0A8E4B 0%, #059669 100%)"
                  : "transparent",
              color: activeTab === "self_filing" ? "#ffffff" : "#475569",
              fontWeight: activeTab === "self_filing" ? "800" : "600",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              transition: "all 0.15s ease",
              boxShadow:
                activeTab === "self_filing"
                  ? "0 4px 10px rgba(10, 142, 75, 0.25)"
                  : "none",
            }}
          >
            <Laptop size={16} />
            <span>Self-Filing Customers</span>
            <span
              style={{
                background:
                  activeTab === "self_filing"
                    ? "rgba(255, 255, 255, 0.25)"
                    : "#F1F5F9",
                color: activeTab === "self_filing" ? "#ffffff" : "#64748B",
                padding: "2px 8px",
                borderRadius: "100px",
                fontSize: "11px",
                fontWeight: "800",
              }}
            >
              {data.stats.self_filing_customers_count || 0}
            </span>
          </button>

          {/* Tab 2: Hire Agent */}
          <button
            onClick={() => setActiveTab("hire_agent")}
            style={{
              flex: 1,
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              background:
                activeTab === "hire_agent"
                  ? "linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)"
                  : "transparent",
              color: activeTab === "hire_agent" ? "#ffffff" : "#475569",
              fontWeight: activeTab === "hire_agent" ? "800" : "600",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              transition: "all 0.15s ease",
              boxShadow:
                activeTab === "hire_agent"
                  ? "0 4px 10px rgba(124, 58, 237, 0.25)"
                  : "none",
            }}
          >
            <Briefcase size={16} />
            <span>Hire Agent (Agent Assisted) Customers</span>
            <span
              style={{
                background:
                  activeTab === "hire_agent"
                    ? "rgba(255, 255, 255, 0.25)"
                    : "#F1F5F9",
                color: activeTab === "hire_agent" ? "#ffffff" : "#64748B",
                padding: "2px 8px",
                borderRadius: "100px",
                fontSize: "11px",
                fontWeight: "800",
              }}
            >
              {data.stats.hire_agent_customers_count || 0}
            </span>
          </button>
        </div>
      </div>

      {/* ── SEARCH & FILTER CONTROLS BAR ── */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "10px",
          border: "1px solid #E2E8F0",
          padding: "10px 14px",
          marginBottom: "14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        {/* Search Input */}
        <div style={{ flex: "1 1 260px", minWidth: "220px", position: "relative" }}>
          <Search
            size={14}
            style={{
              position: "absolute",
              left: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#94A3B8",
            }}
          />
          <input
            type="text"
            placeholder="Search customer name, PAN, email, or filename..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "6px 12px 6px 30px",
              borderRadius: "6px",
              border: "1px solid #CBD5E1",
              fontSize: "12px",
              outline: "none",
              color: "#0F172A",
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "#94A3B8",
                cursor: "pointer",
                fontSize: "12px",
                padding: 0,
              }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {/* AY filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748B" }}>AY:</span>
            <select
              value={selectedAy}
              onChange={(e) => setSelectedAy(e.target.value)}
              style={{
                padding: "5px 8px",
                borderRadius: "6px",
                border: "1px solid #CBD5E1",
                fontSize: "11.5px",
                color: "#1E293B",
                fontWeight: "600",
                background: "#ffffff",
                cursor: "pointer",
              }}
            >
              <option value="all">All AYs</option>
              <option value="2026-27">AY 2026-27</option>
              <option value="2025-26">AY 2025-26</option>
              <option value="2024-25">AY 2024-25</option>
              {allAys
                .filter((ay) => !["2026-27", "2025-26", "2024-25"].includes(ay))
                .map((ay) => (
                  <option key={ay} value={ay}>
                    AY {ay}
                  </option>
                ))}
            </select>
          </div>

          {/* Doc Type filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748B" }}>Type:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{
                padding: "5px 8px",
                borderRadius: "6px",
                border: "1px solid #CBD5E1",
                fontSize: "11.5px",
                color: "#1E293B",
                fontWeight: "600",
                background: "#ffffff",
                cursor: "pointer",
              }}
            >
              <option value="all">All Types</option>
              <option value="form16">Form 16</option>
              <option value="form26as">Form 26AS</option>
              <option value="ais_tis">AIS / TIS</option>
              <option value="salary_slip">Salary Slip</option>
              <option value="itr_ack">ITR Ack</option>
              <option value="capital_gains">Capital Gains</option>
            </select>
          </div>

          {/* Expand/Collapse All */}
          <button
            onClick={expandAll}
            title="Expand All Customers"
            style={{
              padding: "5px 8px",
              borderRadius: "6px",
              border: "1px solid #E2E8F0",
              background: "#F8FAFC",
              fontSize: "11px",
              fontWeight: "700",
              color: "#475569",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <Maximize2 size={12} />
            <span>Expand All</span>
          </button>

          <button
            onClick={collapseAll}
            title="Collapse All Customers"
            style={{
              padding: "5px 8px",
              borderRadius: "6px",
              border: "1px solid #E2E8F0",
              background: "#F8FAFC",
              fontSize: "11px",
              fontWeight: "700",
              color: "#475569",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <Minimize2 size={12} />
            <span>Collapse</span>
          </button>
        </div>
      </div>

      {/* ── CUSTOMER LIST SECTION ── */}
      {loading ? (
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #E2E8F0",
            padding: "50px 20px",
            textAlign: "center",
          }}
        >
          <CSpinner color="primary" />
          <div style={{ marginTop: "12px", fontWeight: "700", color: "#1E293B", fontSize: "14px" }}>
            Loading Document Vault Repository...
          </div>
          <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748B" }}>
            Decentralizing customer records and secure vault manifests
          </p>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #E2E8F0",
            padding: "50px 20px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "40px", marginBottom: "8px" }}>📭</div>
          <h6 style={{ fontWeight: "800", color: "#1E293B", fontSize: "15px" }}>
            No customer documents found
          </h6>
          <p style={{ fontSize: "12.5px", color: "#64748B", maxWidth: "440px", margin: "4px auto 0 auto" }}>
            {searchQuery || selectedAy !== "all" || selectedType !== "all"
              ? "No customers or vault records match your active search and filter criteria."
              : activeTab === "self_filing"
              ? "No self-filing customer has uploaded tax documents to the Vault yet."
              : "No hire-agent customer has submitted documents to the Vault yet."}
          </p>
          {(searchQuery || selectedAy !== "all" || selectedType !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedAy("all");
                setSelectedType("all");
              }}
              style={{
                marginTop: "14px",
                background: "#F1F5F9",
                border: "1px solid #CBD5E1",
                padding: "6px 14px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "700",
                color: "#334155",
                cursor: "pointer",
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {filteredCustomers.map((customer) => {
            const isExpanded = expandedCustomerIds.has(customer.user_id);
            const docs = customer.matchedDocuments || customer.documents;
            const initials = (customer.name || "C")
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={customer.user_id}
                style={{
                  background: "#ffffff",
                  borderRadius: "10px",
                  border: isExpanded
                    ? activeTab === "self_filing"
                      ? "1.5px solid #0A8E4B"
                      : "1.5px solid #7C3AED"
                    : "1px solid #E2E8F0",
                  boxShadow: isExpanded
                    ? "0 4px 16px rgba(0,0,0,0.06)"
                    : "0 1px 3px rgba(0,0,0,0.02)",
                  transition: "all 0.15s ease",
                  overflow: "hidden",
                }}
              >
                {/* ── CUSTOMER CARD HEADER ── */}
                <div
                  style={{
                    padding: "10px 14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "10px",
                    background: isExpanded
                      ? activeTab === "self_filing"
                        ? "rgba(10, 142, 75, 0.03)"
                        : "rgba(124, 58, 237, 0.03)"
                      : "#ffffff",
                    cursor: "pointer",
                  }}
                  onClick={() => toggleCustomer(customer.user_id)}
                >
                  {/* Left: Avatar + Name + Contact */}
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background:
                          activeTab === "self_filing"
                            ? "linear-gradient(135deg, #0A8E4B 0%, #10B981 100%)"
                            : "linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)",
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "900",
                        fontSize: "12px",
                        flexShrink: 0,
                        boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
                      }}
                    >
                      {initials}
                    </div>

                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span style={{ fontWeight: "800", color: "#0F172A", fontSize: "13.5px" }}>
                          {customer.name}
                        </span>

                        {/* PAN Badge */}
                        <span
                          style={{
                            background: "#FEF3C7",
                            color: "#92400E",
                            border: "1px solid #FCD34D",
                            padding: "1px 7px",
                            borderRadius: "4px",
                            fontSize: "10px",
                            fontWeight: "800",
                            letterSpacing: "0.5px",
                          }}
                        >
                          {customer.pan && customer.pan !== "N/A"
                            ? customer.pan
                            : "PAN NOT LINKED"}
                        </span>

                        {/* Customer Mode Badge */}
                        <span
                          style={{
                            background:
                              customer.source_type === "self_filing" ? "#ECFDF5" : "#F5F3FF",
                            color:
                              customer.source_type === "self_filing" ? "#065F46" : "#5B21B6",
                            padding: "1px 6px",
                            borderRadius: "4px",
                            fontSize: "9.5px",
                            fontWeight: "700",
                          }}
                        >
                          {customer.source_type === "self_filing" ? "💻 Self Filing" : "👨‍💼 Agent Assisted"}
                        </span>
                      </div>

                      {/* Contact metadata */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          fontSize: "11px",
                          color: "#64748B",
                          marginTop: "2px",
                          flexWrap: "wrap",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                          <Mail size={11} /> {customer.email}
                        </span>
                        {customer.phone && customer.phone !== "N/A" && (
                          <>
                            <span>•</span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                              <Phone size={11} /> {customer.phone}
                            </span>
                          </>
                        )}
                        {customer.latest_upload && (
                          <>
                            <span>•</span>
                            <span style={{ color: "#94A3B8" }}>
                              Last Active: {customer.latest_upload}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: AY Badges + Doc Count + Quick Actions */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* AY Badges */}
                    {(customer.assessment_years || []).map((ay) => (
                      <span
                        key={ay}
                        style={{
                          background: "#F1F5F9",
                          color: "#334155",
                          border: "1px solid #E2E8F0",
                          padding: "2px 7px",
                          borderRadius: "5px",
                          fontSize: "10px",
                          fontWeight: "700",
                        }}
                      >
                        AY {ay}
                      </span>
                    ))}

                    {/* Document count pill */}
                    <span
                      style={{
                        background:
                          activeTab === "self_filing" ? "#DCFCE7" : "#F3E8FF",
                        color:
                          activeTab === "self_filing" ? "#166534" : "#7E22CE",
                        border:
                          activeTab === "self_filing"
                            ? "1px solid #86EFAC"
                            : "1px solid #D8B4FE",
                        padding: "2px 9px",
                        borderRadius: "100px",
                        fontSize: "10.5px",
                        fontWeight: "800",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <span>📁</span>
                      <span>
                        {docs.length} Doc{docs.length !== 1 ? "s" : ""}
                      </span>
                    </span>

                    {/* Direct Client Vault Modal Opener */}
                    <button
                      onClick={() =>
                        setClientVaultModal({
                          visible: true,
                          clientId: customer.user_id,
                          customerName: customer.name,
                          customerPan: customer.pan,
                        })
                      }
                      title="Inspect Full Client Vault with direct upload & action controls"
                      style={{
                        background: "#ffffff",
                        border: "1px solid #CBD5E1",
                        color: "#1E293B",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: "700",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <FolderLock size={12} color="#6366F1" />
                      <span>Client Vault</span>
                    </button>

                    {/* Toggle expand button */}
                    <button
                      onClick={() => toggleCustomer(customer.user_id)}
                      style={{
                        background: isExpanded ? "#0F172A" : "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        color: isExpanded ? "#ffffff" : "#475569",
                        width: "28px",
                        height: "28px",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* ── EXPANDABLE DOCUMENTS TABLE ── */}
                {isExpanded && (
                  <div
                    style={{
                      borderTop: "1px solid #E2E8F0",
                      background: "#FAFAFA",
                      padding: "10px 14px",
                    }}
                  >
                    {docs.length === 0 ? (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "18px",
                          color: "#64748B",
                          fontSize: "12px",
                        }}
                      >
                        No documents matching active filters for this customer.
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <table
                          className="table table-sm align-middle mb-0"
                          style={{
                            fontSize: "11.5px",
                            background: "#ffffff",
                            borderRadius: "8px",
                            overflow: "hidden",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          <thead style={{ background: "#F1F5F9", color: "#475569" }}>
                            <tr>
                              <th style={{ padding: "8px 12px", fontWeight: "800" }}>DOCUMENT</th>
                              <th style={{ padding: "8px 10px", fontWeight: "800" }}>TYPE</th>
                              <th style={{ padding: "8px 10px", fontWeight: "800" }}>AY</th>
                              <th style={{ padding: "8px 10px", fontWeight: "800" }}>SIZE</th>
                              <th style={{ padding: "8px 10px", fontWeight: "800" }}>DATE</th>
                              <th style={{ padding: "8px 10px", fontWeight: "800" }}>EXTRACTED DATA / HIGHLIGHTS</th>
                              <th style={{ padding: "8px 12px", fontWeight: "800", textAlign: "right" }}>ACTIONS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {docs.map((doc) => {
                              const badge = getTypeBadge(doc.type);
                              const parsed = doc.parsed_data || {};
                              const hasSalary = parsed.grossSalary > 0;
                              const hasTds = parsed.totalTds > 0;
                              const isDownloading = downloadingDocId === doc.id;

                              return (
                                <tr key={doc.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                                  {/* Document Title & File Info */}
                                  <td style={{ padding: "8px 12px", maxWidth: "260px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                      <div
                                        style={{
                                          width: "28px",
                                          height: "28px",
                                          borderRadius: "6px",
                                          background: badge.bg,
                                          color: badge.text,
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          flexShrink: 0,
                                        }}
                                      >
                                        <FileText size={15} />
                                      </div>
                                      <div style={{ minWidth: 0, overflow: "hidden" }}>
                                        <div
                                          style={{
                                            fontWeight: "800",
                                            color: "#0F172A",
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                          }}
                                          title={doc.title || doc.original_filename}
                                        >
                                          {doc.title || doc.original_filename}
                                        </div>
                                        <div
                                          style={{
                                            fontSize: "10px",
                                            color: "#64748B",
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                          }}
                                        >
                                          {doc.original_filename}
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Category Badge */}
                                  <td style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>
                                    <span
                                      style={{
                                        background: badge.bg,
                                        color: badge.text,
                                        border: `1px solid ${badge.border}`,
                                        padding: "2px 7px",
                                        borderRadius: "4px",
                                        fontSize: "10px",
                                        fontWeight: "800",
                                      }}
                                    >
                                      {doc.category_label || badge.label}
                                    </span>
                                  </td>

                                  {/* Assessment Year */}
                                  <td style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>
                                    <span
                                      style={{
                                        background: "#F8FAFC",
                                        color: "#334155",
                                        border: "1px solid #E2E8F0",
                                        padding: "1px 6px",
                                        borderRadius: "4px",
                                        fontSize: "10px",
                                        fontWeight: "700",
                                      }}
                                    >
                                      AY {doc.assessment_year}
                                    </span>
                                  </td>

                                  {/* Size */}
                                  <td style={{ padding: "8px 10px", color: "#64748B", whiteSpace: "nowrap" }}>
                                    {doc.formatted_size || "N/A"}
                                  </td>

                                  {/* Uploaded Date */}
                                  <td style={{ padding: "8px 10px", color: "#64748B", whiteSpace: "nowrap", fontSize: "10.5px" }}>
                                    {doc.created_at || "—"}
                                  </td>

                                  {/* Extracted Highlights */}
                                  <td style={{ padding: "8px 10px" }}>
                                    {hasSalary || hasTds || parsed.employerName ? (
                                      <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", alignItems: "center" }}>
                                        {parsed.employerName && (
                                          <span
                                            style={{
                                              background: "#F1F5F9",
                                              color: "#0F172A",
                                              padding: "1px 6px",
                                              borderRadius: "4px",
                                              fontSize: "9.5px",
                                              fontWeight: "700",
                                            }}
                                            title={`Employer: ${parsed.employerName}`}
                                          >
                                            🏢 {parsed.employerName.slice(0, 18)}
                                            {parsed.employerName.length > 18 ? "…" : ""}
                                          </span>
                                        )}
                                        {hasSalary && (
                                          <span
                                            style={{
                                              background: "#ECFDF5",
                                              color: "#065F46",
                                              padding: "1px 6px",
                                              borderRadius: "4px",
                                              fontSize: "9.5px",
                                              fontWeight: "800",
                                            }}
                                          >
                                            Salary ₹{Number(parsed.grossSalary).toLocaleString("en-IN")}
                                          </span>
                                        )}
                                        {hasTds && (
                                          <span
                                            style={{
                                              background: "#FEF3C7",
                                              color: "#92400E",
                                              padding: "1px 6px",
                                              borderRadius: "4px",
                                              fontSize: "9.5px",
                                              fontWeight: "800",
                                            }}
                                          >
                                            TDS ₹{Number(parsed.totalTds).toLocaleString("en-IN")}
                                          </span>
                                        )}
                                      </div>
                                    ) : doc.tags && doc.tags.length > 0 ? (
                                      <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                                        {doc.tags.map((tag, tIdx) => (
                                          <span
                                            key={tIdx}
                                            style={{
                                              background: "#EFF6FF",
                                              color: "#1E40AF",
                                              padding: "1px 5px",
                                              borderRadius: "3px",
                                              fontSize: "9.5px",
                                              fontWeight: "700",
                                            }}
                                          >
                                            {tag}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <span style={{ color: "#94A3B8", fontSize: "10.5px" }}>
                                        Uploaded File Archived
                                      </span>
                                    )}
                                  </td>

                                  {/* Actions: View & Download */}
                                  <td style={{ padding: "8px 12px", textAlign: "right", whiteSpace: "nowrap" }}>
                                    <div style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                      {/* View / Metadata modal */}
                                      <button
                                        onClick={() => setPreviewDoc(doc)}
                                        title="View Document Details & Parsed Fields"
                                        style={{
                                          background: "#F8FAFC",
                                          border: "1px solid #CBD5E1",
                                          color: "#334155",
                                          padding: "3px 8px",
                                          borderRadius: "5px",
                                          fontSize: "11px",
                                          fontWeight: "700",
                                          cursor: "pointer",
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "3px",
                                        }}
                                      >
                                        <Eye size={12} />
                                        <span>Details</span>
                                      </button>

                                      {/* Download Button */}
                                      <button
                                        onClick={() => handleDownload(doc)}
                                        disabled={isDownloading}
                                        title="Download original file"
                                        style={{
                                          background:
                                            activeTab === "self_filing"
                                              ? "#0A8E4B"
                                              : "#7C3AED",
                                          border: "none",
                                          color: "#ffffff",
                                          padding: "3px 9px",
                                          borderRadius: "5px",
                                          fontSize: "11px",
                                          fontWeight: "700",
                                          cursor: isDownloading ? "not-allowed" : "pointer",
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "4px",
                                          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                                        }}
                                      >
                                        {isDownloading ? (
                                          <CSpinner size="sm" />
                                        ) : (
                                          <Download size={12} />
                                        )}
                                        <span>{isDownloading ? "..." : "Download"}</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── CLIENT VAULT MODAL (For full client management) ── */}
      {clientVaultModal.visible && (
        <DocumentVaultModal
          visible={clientVaultModal.visible}
          onClose={() =>
            setClientVaultModal({
              visible: false,
              clientId: null,
              customerName: "",
              customerPan: "",
            })
          }
          clientId={clientVaultModal.clientId}
          customerName={clientVaultModal.customerName}
          customerPan={clientVaultModal.customerPan}
        />
      )}

      {/* ── DOCUMENT DETAILS & PARSED DATA PREVIEW MODAL ── */}
      {previewDoc && (
        <CModal
          visible={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
          size="lg"
          alignment="center"
        >
          <CModalHeader style={{ background: "#0F172A", color: "#ffffff", border: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FileText size={18} color="#A5B4FC" />
              <CModalTitle style={{ fontSize: "14px", fontWeight: "800" }}>
                Document Vault Details — {previewDoc.title || previewDoc.original_filename}
              </CModalTitle>
            </div>
          </CModalHeader>
          <CModalBody style={{ padding: "16px" }}>
            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <div style={{ background: "#F8FAFC", padding: "10px", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "700" }}>DOCUMENT TITLE</div>
                  <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                    {previewDoc.title || "—"}
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div style={{ background: "#F8FAFC", padding: "10px", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "700" }}>ORIGINAL FILENAME</div>
                  <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                    {previewDoc.original_filename || "—"}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div style={{ background: "#F8FAFC", padding: "10px", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "700" }}>ASSESSMENT YEAR</div>
                  <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                    AY {previewDoc.assessment_year}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div style={{ background: "#F8FAFC", padding: "10px", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "700" }}>CATEGORY TYPE</div>
                  <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                    {previewDoc.category_label || previewDoc.type}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div style={{ background: "#F8FAFC", padding: "10px", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "700" }}>FILE SIZE</div>
                  <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                    {previewDoc.formatted_size || "—"}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div style={{ background: "#F8FAFC", padding: "10px", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "700" }}>SOURCE</div>
                  <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#0F172A", marginTop: "2px" }}>
                    {previewDoc.source === "self_filing"
                      ? "Self Filing"
                      : previewDoc.source === "hire_ca"
                      ? "Hire Tax Agent"
                      : previewDoc.source}
                  </div>
                </div>
              </div>
            </div>

            {/* Extracted Structured JSON Data */}
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "11px", fontWeight: "800", color: "#475569", marginBottom: "6px" }}>
                EXTRACTED PARSED FIELDS & TAX DATA
              </div>
              {previewDoc.parsed_data && Object.keys(previewDoc.parsed_data).length > 0 ? (
                <pre
                  style={{
                    background: "#0F172A",
                    color: "#A5B4FC",
                    padding: "12px",
                    borderRadius: "8px",
                    fontSize: "11px",
                    maxHeight: "220px",
                    overflowY: "auto",
                  }}
                >
                  {JSON.stringify(previewDoc.parsed_data, null, 2)}
                </pre>
              ) : (
                <div
                  style={{
                    background: "#F8FAFC",
                    border: "1px dashed #CBD5E1",
                    borderRadius: "8px",
                    padding: "14px",
                    color: "#64748B",
                    fontSize: "11.5px",
                    textAlign: "center",
                  }}
                >
                  No parsed JSON schema attached to this document. The raw original file is archived safely.
                </div>
              )}
            </div>
          </CModalBody>
          <CModalFooter style={{ borderTop: "1px solid #E2E8F0", padding: "10px 16px" }}>
            <button
              onClick={() => handleDownload(previewDoc)}
              style={{
                background: "#0A8E4B",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <Download size={13} />
              <span>Download File</span>
            </button>
            <button
              onClick={() => setPreviewDoc(null)}
              style={{
                background: "#F1F5F9",
                color: "#475569",
                border: "1px solid #CBD5E1",
                borderRadius: "6px",
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </CModalFooter>
        </CModal>
      )}
    </div>
  );
}

