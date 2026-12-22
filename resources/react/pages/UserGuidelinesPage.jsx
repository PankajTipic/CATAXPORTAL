import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import UserGuidelinesModal from "../components/UserGuidelinesModal";
import api from "../api/client";
import { BookOpen, Download, CheckCircle2, ArrowRight, ShieldCheck, Sparkles, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function UserGuidelinesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [guidelines, setGuidelines] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchG = async () => {
      try {
        const res = await api.get("/guidelines");
        if (res.data?.status === "success") {
          setGuidelines(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load guidelines:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchG();
  }, []);

  return (
    <div style={{ background: "#F8FAFC", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main style={{ flex: 1, padding: "40px 20px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          {/* Hero Banner */}
          <div
            style={{
              background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
              borderRadius: "20px",
              padding: "36px 32px",
              color: "#FFFFFF",
              boxShadow: "0 10px 30px rgba(15, 23, 42, 0.15)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "rgba(255, 20, 147, 0.2)",
                  color: "#F472B6",
                  border: "1px solid rgba(255, 20, 147, 0.3)",
                  fontSize: "11px",
                  fontWeight: "800",
                  padding: "3px 10px",
                  borderRadius: "100px",
                  textTransform: "uppercase",
                  marginBottom: "10px",
                }}
              >
                <Sparkles size={13} />
                <span>Taxpayer Education & Compliance</span>
              </div>
              <h1 style={{ fontSize: "28px", fontWeight: "900", margin: "0 0 8px 0", letterSpacing: "-0.5px" }}>
                {guidelines?.title || "TIQTAX – User Guidance & Tax Filing Guide"}
              </h1>
              <p style={{ fontSize: "14px", color: "#94A3B8", maxWidth: "680px", margin: 0, lineHeight: "1.5" }}>
                {guidelines?.subtitle ||
                  "A practical guide to help taxpayers understand the filing process, prepare documents and review their return with confidence."}
              </p>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                onClick={() => setModalOpen(true)}
                style={{
                  background: "linear-gradient(135deg, #FF1493 0%, #7C3AED 100%)",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  fontSize: "13px",
                  fontWeight: "800",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(255, 20, 147, 0.3)",
                }}
              >
                <BookOpen size={16} />
                <span>Open Interactive Guide</span>
              </button>

              {guidelines?.pdf_url && (
                <a
                  href={guidelines.pdf_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    background: "rgba(255,255,255,0.12)",
                    border: "1px solid rgba(255,255,255,0.25)",
                    color: "#FFFFFF",
                    borderRadius: "10px",
                    padding: "10px 18px",
                    fontSize: "13px",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    textDecoration: "none",
                  }}
                >
                  <Download size={16} />
                  <span>Download Official PDF</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Highlight Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "16px",
              marginTop: "24px",
            }}
          >
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "14px",
                padding: "22px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: "#EEF2FF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4F46E5",
                  }}
                >
                  <FileText size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#0F172A" }}>
                  20-Point Comprehensive Guidance
                </h3>
              </div>
              <p style={{ fontSize: "12.5px", color: "#475569", lineHeight: "1.6", margin: "0 0 14px 0" }}>
                Covers everything from AIS vs Form 26AS differences, bank account pre-validation, Old vs New tax regime choice, capital gains verification, to notice handling.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#4F46E5",
                  fontSize: "12px",
                  fontWeight: "800",
                  padding: 0,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span>Read All 20 Points</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "14px",
                padding: "22px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: "#ECFDF5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#059669",
                  }}
                >
                  <CheckCircle2 size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#0F172A" }}>
                  Interactive Pre-Submit Checklist
                </h3>
              </div>
              <p style={{ fontSize: "12.5px", color: "#475569", lineHeight: "1.6", margin: "0 0 14px 0" }}>
                A 14-item practical verification checklist so you never miss Form 16 reconciliation, foreign asset disclosure, or TDS credits before confirming your ITR.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#059669",
                  fontSize: "12px",
                  fontWeight: "800",
                  padding: 0,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span>Check Checklist Items</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Interactive Modal */}
      <UserGuidelinesModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

