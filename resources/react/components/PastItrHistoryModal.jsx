import React, { useState, useEffect } from "react";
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
  FileText,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Laptop,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
} from "lucide-react";
import api from "../api/client";

const fmt = (val) => {
  if (val === null || val === undefined || isNaN(Number(val))) return "₹0";
  const num = Math.round(Number(val));
  if (num < 0) return `– ₹${Math.abs(num).toLocaleString("en-IN")}`;
  return `₹${num.toLocaleString("en-IN")}`;
};

export default function PastItrHistoryModal({
  visible,
  onClose,
  customerName = "Taxpayer",
  customerPan = "",
  onPrefill = null, // Callback to prefill dashboard from selected past return
}) {
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'self_filing' | 'hire_ca'
  const [expandedId, setExpandedId] = useState(null);
  const [copiedAck, setCopiedAck] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchFilings = async () => {
    try {
      setLoading(true);
      const res = await api.get("/itr/history");
      if (res.data?.status === "success" && Array.isArray(res.data?.data)) {
        setFilings(res.data.data);
      }
    } catch (err) {
      console.warn("Could not fetch past ITR filings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchFilings();
    }
  }, [visible]);

  const handleCopyAck = (ack) => {
    navigator.clipboard?.writeText(ack);
    setCopiedAck(ack);
    setTimeout(() => setCopiedAck(null), 2000);
  };

  const handleDownloadJson = async (filing) => {
    setDownloadingId(filing.id);
    try {
      const res = await api.get(`/itr/filings/${filing.id}/json`);
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ITR_${filing.assessment_year}_${filing.acknowledgement_number || filing.id}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      alert("Failed to download filing JSON.");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredFilings = filings.filter((f) => {
    if (activeTab === "self_filing") return f.track === "self_filing";
    if (activeTab === "hire_ca") return f.track === "hire_ca";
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
      <CModalHeader style={{ background: "linear-gradient(135deg, #0A2540 0%, #173866 100%)", color: "#ffffff", border: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FileText size={22} color="#60A5FA" />
          </div>
          <div>
            <CModalTitle style={{ fontSize: "17px", fontWeight: "900", color: "#ffffff", margin: 0 }}>
              📜 Past Filed ITR Returns &amp; Acknowledgements
            </CModalTitle>
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)", marginTop: "2px" }}>
              Taxpayer: <strong>{customerName}</strong> {customerPan ? `(${customerPan})` : ""} · Complete record of Self &amp; CA Filed Returns
            </div>
          </div>
        </div>
      </CModalHeader>

      <CModalBody style={{ background: "#F8FAFC", padding: "22px" }}>
        {/* Track Filter Tabs & Summary */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "18px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { id: "all", label: "All Returns", count: filings.length },
              { id: "self_filing", label: "💻 Self-Filed Online", count: filings.filter((f) => f.track === "self_filing").length },
              { id: "hire_ca", label: "👨‍💼 CA Filed", count: filings.filter((f) => f.track === "hire_ca").length },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: "20px",
                    border: `1.5px solid ${isActive ? "#1D4ED8" : "#CBD5E1"}`,
                    background: isActive ? "#EFF6FF" : "#FFFFFF",
                    color: isActive ? "#1D4ED8" : "#475569",
                    fontWeight: isActive ? "800" : "600",
                    fontSize: "12.5px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      background: isActive ? "#1D4ED8" : "#F1F5F9",
                      color: isActive ? "#FFFFFF" : "#64748B",
                      padding: "1px 7px",
                      borderRadius: "10px",
                      fontSize: "10.5px",
                      fontWeight: "800",
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: "12px", color: "#64748B", fontWeight: "600" }}>
            🔒 ITD Verified Returns Stored Permanently
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <CSpinner style={{ color: "#1D4ED8", width: "2.5rem", height: "2.5rem" }} />
            <div style={{ marginTop: "12px", fontWeight: "700", color: "#475569", fontSize: "14px" }}>
              Loading your previous ITR returns…
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredFilings.length === 0 && (
          <div
            style={{
              background: "#FFFFFF",
              border: "1.5px dashed #CBD5E1",
              borderRadius: "14px",
              padding: "50px 24px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "42px", marginBottom: "10px" }}>📂</div>
            <h5 style={{ fontWeight: "800", color: "#0F172A", margin: "0 0 6px" }}>
              No past filed returns found in this view
            </h5>
            <p style={{ fontSize: "13px", color: "#64748B", maxWidth: "460px", margin: "0 auto" }}>
              Whenever you generate and submit an ITR return on self-filing or complete a filing through your Chartered Accountant, it will be automatically archived here.
            </p>
          </div>
        )}

        {/* Filings List */}
        {!loading && filteredFilings.length > 0 && (
          <div style={{ display: "grid", gap: "16px" }}>
            {filteredFilings.map((filing) => {
              const isExpanded = expandedId === filing.id;
              const isSelf = filing.track === "self_filing";
              const isRefund = filing.refund_or_payable > 0;
              const comp = filing.computation_summary || {};

              return (
                <div
                  key={`${filing.track}-${filing.id}`}
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: "1.5px solid #E2E8F0",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                    overflow: "hidden",
                    transition: "all 0.2s ease",
                  }}
                >
                  {/* Top Bar / Header */}
                  <div
                    style={{
                      background: isSelf ? "#F0FDF4" : "#F5F3FF",
                      borderBottom: `1px solid ${isSelf ? "#BBF7D0" : "#DDD6FE"}`,
                      padding: "14px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span
                        style={{
                          background: isSelf ? "#15803D" : "#6D28D9",
                          color: "#FFFFFF",
                          fontWeight: "900",
                          fontSize: "12px",
                          padding: "4px 10px",
                          borderRadius: "8px",
                          letterSpacing: "0.5px",
                        }}
                      >
                        AY {filing.assessment_year}
                      </span>
                      <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "700" }}>
                        (FY {filing.financial_year})
                      </span>
                      <span
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #CBD5E1",
                          color: "#0F172A",
                          fontWeight: "800",
                          fontSize: "11.5px",
                          padding: "3px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        {filing.itr_form_type}
                      </span>
                      <span
                        style={{
                          background: isSelf ? "#ECFDF5" : "#EDE9FE",
                          color: isSelf ? "#047857" : "#5B21B6",
                          border: `1px solid ${isSelf ? "#A7F3D0" : "#C4B5FD"}`,
                          fontWeight: "800",
                          fontSize: "11px",
                          padding: "3px 9px",
                          borderRadius: "6px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {isSelf ? <Laptop size={12} /> : <UserCheck size={12} />}
                        {filing.track_label}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <CBadge color="success" style={{ padding: "5px 10px", fontSize: "11px" }}>
                        ✓ {filing.status_label || "Filed with ITD"}
                      </CBadge>
                      <span style={{ fontSize: "11.5px", color: "#64748B" }}>
                        Filed on: <strong>{new Date(filing.filed_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div style={{ padding: "18px 20px" }}>
                    {/* Ack number banner */}
                    <div
                      style={{
                        background: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        borderRadius: "10px",
                        padding: "10px 14px",
                        marginBottom: "16px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "8px",
                      }}
                    >
                      <div style={{ fontSize: "12.5px", color: "#334155" }}>
                        <span style={{ color: "#64748B", fontWeight: "700" }}>ACKNOWLEDGEMENT NO:</span>{" "}
                        <strong style={{ fontFamily: "monospace", fontSize: "13px", color: "#0F172A" }}>
                          {filing.acknowledgement_number || "ACK-PENDING"}
                        </strong>
                        <span style={{ marginLeft: "10px", fontSize: "11.5px", color: "#0A8E4B", fontWeight: "700" }}>
                          (Sec {filing.filing_section} {filing.filing_type?.toUpperCase()})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAck(filing.acknowledgement_number)}
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #CBD5E1",
                          color: "#475569",
                          borderRadius: "6px",
                          padding: "4px 10px",
                          fontSize: "11.5px",
                          fontWeight: "700",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {copiedAck === filing.acknowledgement_number ? (
                          <>
                            <Check size={12} color="#16A34A" /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy size={12} /> Copy Ack No
                          </>
                        )}
                      </button>
                    </div>

                    {/* CA info note if Hire CA */}
                    {filing.assigned_ca && (
                      <div
                        style={{
                          background: "#F5F3FF",
                          border: "1px solid #DDD6FE",
                          borderRadius: "8px",
                          padding: "8px 12px",
                          marginBottom: "14px",
                          fontSize: "12px",
                          color: "#5B21B6",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <ShieldCheck size={14} color="#7C3AED" />
                        <span>Certified &amp; filed by: <strong>{filing.assigned_ca}</strong></span>
                      </div>
                    )}

                    {/* Key Metrics Grid */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                        gap: "12px",
                        marginBottom: "16px",
                      }}
                    >
                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                        <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "700" }}>GROSS INCOME</div>
                        <div style={{ fontSize: "15px", fontWeight: "900", color: "#0F172A", marginTop: "3px" }}>
                          {fmt(filing.total_income)}
                        </div>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                        <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "700" }}>FINAL TAX LIABILITY</div>
                        <div style={{ fontSize: "15px", fontWeight: "900", color: "#0F172A", marginTop: "3px" }}>
                          {fmt(filing.total_tax_liability)}
                        </div>
                      </div>

                      <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                        <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "700" }}>TDS CREDIT CLAIMED</div>
                        <div style={{ fontSize: "15px", fontWeight: "900", color: "#0F172A", marginTop: "3px" }}>
                          {fmt(filing.total_tds_claimed)}
                        </div>
                      </div>

                      <div
                        style={{
                          background: isRefund ? "#F0FDF4" : "#FFF7ED",
                          padding: "12px 14px",
                          borderRadius: "10px",
                          border: `1px solid ${isRefund ? "#86EFAC" : "#FDBA74"}`,
                        }}
                      >
                        <div style={{ fontSize: "11px", color: isRefund ? "#166534" : "#9A3412", fontWeight: "800" }}>
                          {isRefund ? "REFUND CREDITED" : "TAX PAID / DUE"}
                        </div>
                        <div style={{ fontSize: "16px", fontWeight: "900", color: isRefund ? "#15803D" : "#C2410C", marginTop: "3px" }}>
                          {isRefund ? `+ ${fmt(filing.refund_or_payable)}` : fmt(Math.abs(filing.refund_or_payable))}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top">
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : filing.id)}
                          style={{
                            background: "#FFFFFF",
                            border: "1px solid #CBD5E1",
                            color: "#0F172A",
                            fontSize: "12px",
                            fontWeight: "700",
                            padding: "6px 12px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp size={14} /> Hide Details
                            </>
                          ) : (
                            <>
                              <ChevronDown size={14} /> View ITR-V Summary
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={downloadingId === filing.id}
                          onClick={() => handleDownloadJson(filing)}
                          style={{
                            background: "#FFFFFF",
                            border: "1px solid #CBD5E1",
                            color: "#1E40AF",
                            fontSize: "12px",
                            fontWeight: "700",
                            padding: "6px 12px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          {downloadingId === filing.id ? <CSpinner size="sm" /> : <Download size={13} />}
                          <span>Download ITR JSON</span>
                        </button>
                      </div>

                      {onPrefill && (
                        <CButton
                          color="success"
                          size="sm"
                          onClick={() => onPrefill(filing)}
                          style={{
                            background: "#0A8E4B",
                            border: "none",
                            fontWeight: "800",
                            fontSize: "12px",
                            padding: "7px 16px",
                            borderRadius: "8px",
                            color: "#ffffff",
                            boxShadow: "0 2px 6px rgba(10, 142, 75, 0.2)",
                          }}
                        >
                          <Sparkles size={13} className="me-1" /> Pre-fill 2026-27 Return from this AY
                        </CButton>
                      )}
                    </div>

                    {/* Expandable Computation Dossier Details */}
                    {isExpanded && (
                      <div
                        style={{
                          marginTop: "16px",
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          borderRadius: "10px",
                          padding: "16px",
                        }}
                      >
                        <h6 style={{ fontWeight: "800", fontSize: "13px", color: "#0F172A", marginBottom: "10px" }}>
                          📊 Itemized Return Breakdown ({filing.regime || "New Tax Regime"})
                        </h6>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", fontSize: "12.5px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px dashed #E2E8F0" }}>
                            <span style={{ color: "#64748B" }}>Salary Income:</span>
                            <strong>{fmt(comp.salary_income || filing.total_income)}</strong>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px dashed #E2E8F0" }}>
                            <span style={{ color: "#64748B" }}>Other Income (Interest/Div):</span>
                            <strong>{fmt(comp.other_income || 0)}</strong>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px dashed #E2E8F0" }}>
                            <span style={{ color: "#64748B" }}>Total Chapter VI-A Deductions:</span>
                            <strong>{fmt(comp.total_deductions || comp.sec80c || 0)}</strong>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px dashed #E2E8F0" }}>
                            <span style={{ color: "#64748B" }}>Net Taxable Income:</span>
                            <strong>{fmt(comp.taxable_income || filing.total_income)}</strong>
                          </div>
                        </div>

                        {comp.capital_gains && (
                          <div style={{ marginTop: "10px", fontSize: "12px", background: "#EFF6FF", padding: "8px 12px", borderRadius: "6px", color: "#1E40AF" }}>
                            📈 Capital Gains Reported: STCG {fmt(comp.capital_gains?.stcg || 0)} · LTCG {fmt(comp.capital_gains?.ltcg || 0)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton color="secondary" onClick={onClose} style={{ fontWeight: "700" }}>
          Close
        </CButton>
      </CModalFooter>
    </CModal>
  );
}

