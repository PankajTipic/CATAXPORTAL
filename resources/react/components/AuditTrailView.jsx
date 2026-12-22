import React, { useState, useEffect, useMemo } from "react";
import api from "../api/client";
import {
  CSpinner,
  CBadge,
  CAlert,
  CButton,
  CFormInput,
  CFormSelect,
} from "@coreui/react";
import {
  ShieldCheck,
  Search,
  RefreshCw,
  Filter,
  Calendar,
  User,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Download,
  AlertCircle,
  Briefcase,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function AuditTrailView({ currentUser, onNavigateToCase }) {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    total_events: 0,
    actions_today: 0,
    assigned_cases: 0,
    active_employees: 0,
  });
  const [employeeList, setEmployeeList] = useState([]);
  const [alert, setAlert] = useState({ type: "", text: "" });

  // Filter state
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedAction, setSelectedAction] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all"); // 'all' | 'today' | '7days' | '30days'
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Metadata expand state
  const [expandedRow, setExpandedRow] = useState(null);

  const fetchAuditData = async () => {
    setLoading(true);
    setAlert({ type: "", text: "" });
    try {
      const params = {};
      if (selectedEmployee !== "all") params.employee_id = selectedEmployee;
      if (selectedAction !== "all") params.action = selectedAction;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      if (dateFilter === "today") {
        const todayStr = new Date().toISOString().split("T")[0];
        params.from_date = todayStr;
        params.to_date = todayStr;
      } else if (dateFilter === "7days") {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        params.from_date = d.toISOString().split("T")[0];
      } else if (dateFilter === "30days") {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        params.from_date = d.toISOString().split("T")[0];
      }

      const res = await api.get("/admin/audit-trail", { params });
      if (res.data?.status === "success") {
        setEvents(res.data.data || []);
        if (res.data.stats) setStats(res.data.stats);
        if (res.data.employees) setEmployeeList(res.data.employees);
      }
    } catch (err) {
      console.error("Failed to load audit trail:", err);
      setAlert({
        type: "danger",
        text: err.response?.data?.message || "Failed to load employee audit trail. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, [selectedEmployee, selectedAction, dateFilter]);

  // Handle live search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAuditData();
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Client pagination
  const totalPages = Math.ceil(events.length / pageSize) || 1;
  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return events.slice(start, start + pageSize);
  }, [events, currentPage, pageSize]);

  // Export to CSV
  const handleExportCSV = () => {
    if (!events.length) return;
    const headers = [
      "Timestamp",
      "Actor Name",
      "Actor Email",
      "Actor Role",
      "Client Name",
      "Client PAN",
      "Case ID",
      "Action",
      "From Status",
      "To Status",
      "Notes",
    ];
    const rows = events.map((e) => [
      `"${e.date_formatted || e.created_at || ""}"`,
      `"${e.actor?.name || ""}"`,
      `"${e.actor?.email || ""}"`,
      `"${e.actor?.role || ""}"`,
      `"${e.case?.client_name || ""}"`,
      `"${e.case?.pan || ""}"`,
      `"${e.case?.id ? `CASE-${e.case.id}` : ""}"`,
      `"${e.action || ""}"`,
      `"${e.from_status || ""}"`,
      `"${e.to_status || ""}"`,
      `"${(e.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Employee_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Action badge color helper
  const getActionBadge = (action, toStatus) => {
    const act = (action || toStatus || "").toUpperCase();
    if (act.includes("ASSIGN")) {
      return {
        bg: "rgba(99, 102, 241, 0.12)",
        color: "#4F46E5",
        border: "1px solid rgba(99, 102, 241, 0.3)",
        label: "Case Assigned",
        icon: "👥",
      };
    }
    if (act.includes("VERIF")) {
      return {
        bg: "rgba(16, 185, 129, 0.12)",
        color: "#059669",
        border: "1px solid rgba(16, 185, 129, 0.3)",
        label: "Doc Verified",
        icon: "✓",
      };
    }
    if (act.includes("REJECT")) {
      return {
        bg: "rgba(239, 68, 68, 0.12)",
        color: "#DC2626",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        label: "Doc Rejected",
        icon: "✕",
      };
    }
    if (act.includes("DRAFT") || act.includes("RETURN_DRAFT")) {
      return {
        bg: "rgba(245, 158, 11, 0.12)",
        color: "#D97706",
        border: "1px solid rgba(245, 158, 11, 0.3)",
        label: "Draft Computed",
        icon: "📝",
      };
    }
    if (act.includes("QUALITY") || act.includes("GATE")) {
      return {
        bg: "rgba(168, 85, 247, 0.12)",
        color: "#7E22CE",
        border: "1px solid rgba(168, 85, 247, 0.3)",
        label: "Quality Sign-Off",
        icon: "🛡️",
      };
    }
    if (act.includes("FILE") || act.includes("COMPLETED")) {
      return {
        bg: "rgba(13, 148, 136, 0.12)",
        color: "#0F766E",
        border: "1px solid rgba(13, 148, 136, 0.3)",
        label: "ITR Filed",
        icon: "🚀",
      };
    }
    return {
      bg: "rgba(59, 130, 246, 0.1)",
      color: "#2563EB",
      border: "1px solid rgba(59, 130, 246, 0.25)",
      label: act.replace(/_/g, " "),
      icon: "⚡",
    };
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
              background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              boxShadow: "0 4px 14px rgba(99, 102, 241, 0.4)",
            }}
          >
            <ShieldCheck size={26} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800", letterSpacing: "-0.3px" }}>
                Staff Filing Audit Trail & Compliance Log
              </h3>
              <span
                style={{
                  background: "rgba(99, 102, 241, 0.25)",
                  color: "#A5B4FC",
                  border: "1px solid rgba(165, 180, 252, 0.3)",
                  fontSize: "10px",
                  fontWeight: "700",
                  padding: "2px 8px",
                  borderRadius: "100px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Immutable Ledger
              </span>
            </div>
            <p style={{ margin: "4px 0 0 0", color: "#94A3B8", fontSize: "12px" }}>
              Real-time audit record of employee case assignments, status advancements, document validations, draft return preparations, and e-filing milestones.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={fetchAuditData}
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "#FFFFFF",
              borderRadius: "8px",
              padding: "7px 12px",
              fontSize: "12px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            title="Refresh Audit Trail"
          >
            <RefreshCw size={14} className={loading ? "spin-icon" : ""} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={events.length === 0}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
              border: "none",
              color: "#FFFFFF",
              borderRadius: "8px",
              padding: "7px 14px",
              fontSize: "12px",
              fontWeight: "700",
              cursor: events.length === 0 ? "not-allowed" : "pointer",
              opacity: events.length === 0 ? 0.6 : 1,
              boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
            }}
            title="Export to CSV Spreadsheet"
          >
            <Download size={14} />
            <span>Export CSV</span>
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

      {/* ── STATS CARDS ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "12px",
        }}
      >
        {[
          {
            title: "Total Audit Events",
            value: stats.total_events || events.length,
            subtitle: "Recorded across all cases",
            icon: "📜",
            gradient: "linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)",
          },
          {
            title: "Actions Today",
            value: stats.actions_today,
            subtitle: "Past 24 hours activity",
            icon: "⚡",
            gradient: "linear-gradient(135deg, #059669 0%, #10B981 100%)",
          },
          {
            title: "Assigned Files Tracked",
            value: stats.assigned_cases,
            subtitle: "Files allocated to staff",
            icon: "📁",
            gradient: "linear-gradient(135deg, #D97706 0%, #F59E0B 100%)",
          },
          {
            title: "Active Tax Agent Personnel",
            value: stats.active_employees,
            subtitle: "Employees & administrators",
            icon: "👥",
            gradient: "linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%)",
          },
        ].map((c, i) => (
          <div
            key={i}
            style={{
              background: "#FFFFFF",
              borderRadius: "12px",
              padding: "14px 18px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#64748B", textTransform: "uppercase" }}>
                {c.title}
              </div>
              <div style={{ fontSize: "22px", fontWeight: "900", color: "#0F172A", marginTop: "2px" }}>
                {c.value}
              </div>
              <div style={{ fontSize: "10.5px", color: "#94A3B8", marginTop: "2px" }}>
                {c.subtitle}
              </div>
            </div>
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                background: c.gradient,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                color: "#FFFFFF",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              }}
            >
              {c.icon}
            </div>
          </div>
        ))}
      </div>

      {/* ── FILTER & SEARCH BAR ── */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "12px",
          padding: "12px 16px",
          border: "1px solid #E2E8F0",
          boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        {/* Search */}
        <div style={{ flex: "1 1 220px", position: "relative" }}>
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
            placeholder="Search PAN, Client Name, Staff, Case #..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              width: "100%",
              padding: "7px 10px 7px 32px",
              borderRadius: "8px",
              border: "1px solid #CBD5E1",
              fontSize: "12px",
              color: "#1E293B",
              background: "#F8FAFC",
              outline: "none",
            }}
          />
        </div>

        {/* Employee Dropdown */}
        <div style={{ minWidth: "180px" }}>
          <select
            value={selectedEmployee}
            onChange={(e) => {
              setSelectedEmployee(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              width: "100%",
              padding: "7px 10px",
              borderRadius: "8px",
              border: "1px solid #CBD5E1",
              fontSize: "12px",
              color: "#334155",
              background: "#FFFFFF",
              fontWeight: "600",
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="all">👥 All Tax Agent Staff & Admins</option>
            {employeeList.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.role === "admin" ? "Admin" : "Employee"})
              </option>
            ))}
          </select>
        </div>

        {/* Action Category Filter */}
        <div style={{ minWidth: "160px" }}>
          <select
            value={selectedAction}
            onChange={(e) => {
              setSelectedAction(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              width: "100%",
              padding: "7px 10px",
              borderRadius: "8px",
              border: "1px solid #CBD5E1",
              fontSize: "12px",
              color: "#334155",
              background: "#FFFFFF",
              fontWeight: "600",
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="all">⚡ All Action Categories</option>
            <option value="CASE_ASSIGNED">Case Assigned</option>
            <option value="DOCUMENT_VERIFIED">Document Verified</option>
            <option value="DOCUMENT_REJECTED">Document Rejected</option>
            <option value="RETURN_DRAFT_UPDATED">Draft Computed</option>
            <option value="QUALITY_GATE_SIGNED_OFF">Quality Gate Sign-off</option>
            <option value="RETURN_FILED">ITR Return Filed</option>
          </select>
        </div>

        {/* Date Filter */}
        <div style={{ display: "flex", gap: "4px", background: "#F1F5F9", padding: "3px", borderRadius: "8px" }}>
          {[
            { id: "all", label: "All Time" },
            { id: "today", label: "Today" },
            { id: "7days", label: "7 Days" },
            { id: "30days", label: "30 Days" },
          ].map((df) => (
            <button
              key={df.id}
              onClick={() => {
                setDateFilter(df.id);
                setCurrentPage(1);
              }}
              style={{
                border: "none",
                background: dateFilter === df.id ? "#FFFFFF" : "transparent",
                color: dateFilter === df.id ? "#0F172A" : "#64748B",
                fontWeight: dateFilter === df.id ? "800" : "600",
                fontSize: "11px",
                padding: "4px 8px",
                borderRadius: "6px",
                cursor: "pointer",
                boxShadow: dateFilter === df.id ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                transition: "all 0.15s ease",
              }}
            >
              {df.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── AUDIT LOG TABLE / TIMELINE ── */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "14px",
          border: "1px solid #E2E8F0",
          boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
          overflow: "hidden",
        }}
      >
        {loading ? (
          <div style={{ padding: "60px 20px", textAlign: "center", color: "#64748B" }}>
            <CSpinner color="primary" />
            <div style={{ marginTop: "12px", fontSize: "13px", fontWeight: "600" }}>
              Loading audit logs & employee activity timeline...
            </div>
          </div>
        ) : events.length === 0 ? (
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "#F1F5F9",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                color: "#64748B",
                marginBottom: "12px",
              }}
            >
              🔍
            </div>
            <div style={{ fontSize: "15px", fontWeight: "800", color: "#1E293B" }}>
              No audit actions match your filters
            </div>
            <div style={{ fontSize: "12px", color: "#64748B", marginTop: "4px", maxWidth: "420px", margin: "4px auto 14px" }}>
              Try clearing the search query or changing the employee / action filter to inspect earlier events.
            </div>
            <button
              onClick={() => {
                setSelectedEmployee("all");
                setSelectedAction("all");
                setDateFilter("all");
                setSearchQuery("");
                setCurrentPage(1);
              }}
              style={{
                background: "#0F172A",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "8px",
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", textAlign: "left" }}>
              <thead>
                <tr
                  style={{
                    background: "#F8FAFC",
                    borderBottom: "1px solid #E2E8F0",
                    color: "#475569",
                    fontSize: "11px",
                    fontWeight: "800",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  <th style={{ padding: "12px 14px" }}>Date & Time</th>
                  <th style={{ padding: "12px 14px" }}>Tax Agent Staff / Actor</th>
                  <th style={{ padding: "12px 14px" }}>Client & Case</th>
                  <th style={{ padding: "12px 14px" }}>Action / Milestone</th>
                  <th style={{ padding: "12px 14px" }}>Audit Details & Notes</th>
                  <th style={{ padding: "12px 14px", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEvents.map((evt) => {
                  const badge = getActionBadge(evt.action, evt.to_status);
                  const isExpanded = expandedRow === evt.id;

                  return (
                    <React.Fragment key={evt.id}>
                      <tr
                        style={{
                          borderBottom: "1px solid #F1F5F9",
                          transition: "background 0.15s ease",
                          verticalAlign: "top",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        {/* 1. Date & Time */}
                        <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                          <div style={{ fontWeight: "700", color: "#1E293B" }}>
                            {evt.date_formatted ? evt.date_formatted.split(",")[0] : "Recent"}
                          </div>
                          <div style={{ fontSize: "10.5px", color: "#64748B", display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                            <Clock size={11} />
                            <span>{evt.date_formatted ? evt.date_formatted.split(",")[1] : ""}</span>
                          </div>
                          {evt.created_at_human && (
                            <span
                              style={{
                                display: "inline-block",
                                marginTop: "3px",
                                fontSize: "9.5px",
                                color: "#0284C7",
                                background: "rgba(2, 132, 199, 0.08)",
                                padding: "1px 5px",
                                borderRadius: "4px",
                                fontWeight: "600",
                              }}
                            >
                              {evt.created_at_human}
                            </span>
                          )}
                        </td>

                        {/* 2. CA Staff / Actor */}
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "50%",
                                background:
                                  evt.actor?.role === "admin"
                                    ? "linear-gradient(135deg, #FF1493 0%, #7C3AED 100%)"
                                    : "linear-gradient(135deg, #0284C7 0%, #2563EB 100%)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#FFFFFF",
                                fontWeight: "800",
                                fontSize: "11px",
                                flexShrink: 0,
                              }}
                            >
                              {evt.actor?.name
                                ? evt.actor.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")
                                    .toUpperCase()
                                : "Tax Agent"}
                            </div>
                            <div>
                              <div style={{ fontWeight: "800", color: "#0F172A", display: "flex", alignItems: "center", gap: "4px" }}>
                                {evt.actor?.name || "System"}
                                <span
                                  style={{
                                    fontSize: "9px",
                                    padding: "1px 5px",
                                    borderRadius: "100px",
                                    fontWeight: "800",
                                    background:
                                      evt.actor?.role === "admin"
                                        ? "rgba(255, 20, 147, 0.12)"
                                        : "rgba(37, 99, 235, 0.12)",
                                    color: evt.actor?.role === "admin" ? "#BE185D" : "#1D4ED8",
                                    textTransform: "uppercase",
                                  }}
                                >
                                  {evt.actor?.role || "Staff"}
                                </span>
                              </div>
                              <div style={{ fontSize: "11px", color: "#64748B", marginTop: "1px" }}>
                                {evt.actor?.email || "internal@tiqtax.com"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 3. Client & Case */}
                        <td style={{ padding: "12px 14px" }}>
                          {evt.case ? (
                            <div>
                              <div style={{ fontWeight: "800", color: "#1E293B" }}>
                                {evt.case.client_name || "Client File"}
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "3px", flexWrap: "wrap" }}>
                                <span
                                  style={{
                                    background: "#F1F5F9",
                                    border: "1px solid #CBD5E1",
                                    color: "#334155",
                                    fontSize: "10px",
                                    fontWeight: "800",
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                    letterSpacing: "0.5px",
                                    fontFamily: "monospace",
                                  }}
                                >
                                  {evt.case.pan || "PAN N/A"}
                                </span>
                                <span
                                  style={{
                                    background: "rgba(100, 116, 139, 0.1)",
                                    color: "#475569",
                                    fontSize: "10px",
                                    fontWeight: "700",
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  #{evt.case.id}
                                </span>
                                {evt.case.assessment_year && (
                                  <span style={{ fontSize: "10px", color: "#64748B", fontWeight: "600" }}>
                                    {evt.case.assessment_year}
                                  </span>
                                )}
                              </div>
                              {evt.case.assigned_employee && (
                                <div style={{ fontSize: "10.5px", color: "#6366F1", marginTop: "3px", fontWeight: "600" }}>
                                  Assigned to: {evt.case.assigned_employee.name}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: "#94A3B8" }}>General / Unlinked</span>
                          )}
                        </td>

                        {/* 4. Action / Milestone */}
                        <td style={{ padding: "12px 14px" }}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              background: badge.bg,
                              color: badge.color,
                              border: badge.border,
                              fontSize: "10.5px",
                              fontWeight: "800",
                              padding: "2px 8px",
                              borderRadius: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.3px",
                            }}
                          >
                            <span>{badge.icon}</span>
                            <span>{badge.label}</span>
                          </span>

                          {evt.from_status && evt.to_status && evt.from_status !== evt.to_status && (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "10px",
                                color: "#64748B",
                                marginTop: "5px",
                                fontWeight: "600",
                              }}
                            >
                              <span style={{ textTransform: "capitalize" }}>{evt.from_status.replace(/_/g, " ")}</span>
                              <ArrowRight size={10} color="#94A3B8" />
                              <span style={{ color: "#0F172A", fontWeight: "800", textTransform: "capitalize" }}>
                                {evt.to_status.replace(/_/g, " ")}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* 5. Notes */}
                        <td style={{ padding: "12px 14px", maxWidth: "340px" }}>
                          <div style={{ color: "#334155", fontSize: "11.5px", lineHeight: "1.4", fontWeight: "500" }}>
                            {evt.notes || "Action performed successfully."}
                          </div>

                          {evt.metadata && Object.keys(evt.metadata).length > 0 && (
                            <button
                              onClick={() => setExpandedRow(isExpanded ? null : evt.id)}
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "#6366F1",
                                fontSize: "10.5px",
                                fontWeight: "700",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                                padding: 0,
                                marginTop: "4px",
                                cursor: "pointer",
                              }}
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp size={12} /> Hide Metadata
                                </>
                              ) : (
                                <>
                                  <ChevronDown size={12} /> View Metadata
                                </>
                              )}
                            </button>
                          )}
                        </td>

                        {/* 6. Quick Action */}
                        <td style={{ padding: "12px 14px", textAlign: "right" }}>
                          {evt.case?.id && onNavigateToCase && (
                            <button
                              onClick={() => onNavigateToCase(evt.case.id)}
                              style={{
                                background: "#F1F5F9",
                                border: "1px solid #CBD5E1",
                                color: "#0F172A",
                                borderRadius: "6px",
                                padding: "4px 8px",
                                fontSize: "11px",
                                fontWeight: "700",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                transition: "all 0.15s ease",
                              }}
                              title="Open Client Filing Workspace"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = "#0F172A";
                                e.currentTarget.style.color = "#FFFFFF";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = "#F1F5F9";
                                e.currentTarget.style.color = "#0F172A";
                              }}
                            >
                              <span>Open Case</span>
                              <ExternalLink size={11} />
                            </button>
                          )}
                        </td>
                      </tr>

                      {/* Collapsible Metadata Drawer */}
                      {isExpanded && evt.metadata && (
                        <tr style={{ background: "#F8FAFC" }}>
                          <td colSpan={6} style={{ padding: "10px 18px", borderBottom: "1px solid #E2E8F0" }}>
                            <div
                              style={{
                                background: "#FFFFFF",
                                border: "1px solid #CBD5E1",
                                borderRadius: "8px",
                                padding: "10px 14px",
                                fontSize: "11px",
                                fontFamily: "monospace",
                                color: "#334155",
                                maxHeight: "180px",
                                overflowY: "auto",
                              }}
                            >
                              <div style={{ fontWeight: "700", color: "#475569", marginBottom: "4px", fontFamily: "sans-serif" }}>
                                📋 Audit Payload & Extended Metadata:
                              </div>
                              <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                                {JSON.stringify(evt.metadata, null, 2)}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── PAGINATION CONTROLS ── */}
        {events.length > pageSize && (
          <div
            style={{
              padding: "12px 18px",
              borderTop: "1px solid #E2E8F0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              background: "#F8FAFC",
            }}
          >
            <div style={{ fontSize: "12px", color: "#64748B", fontWeight: "600" }}>
              Showing {(currentPage - 1) * pageSize + 1} to{" "}
              {Math.min(currentPage * pageSize, events.length)} of {events.length} audit entries
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{
                  border: "1px solid #CBD5E1",
                  background: currentPage === 1 ? "#F1F5F9" : "#FFFFFF",
                  color: currentPage === 1 ? "#94A3B8" : "#0F172A",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                }}
              >
                ← Prev
              </button>

              <span style={{ fontSize: "11.5px", fontWeight: "800", color: "#0F172A", padding: "0 6px" }}>
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  border: "1px solid #CBD5E1",
                  background: currentPage === totalPages ? "#F1F5F9" : "#FFFFFF",
                  color: currentPage === totalPages ? "#94A3B8" : "#0F172A",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
