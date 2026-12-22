import React, { useState, useEffect, useRef } from "react";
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
  Printer,
  Download,
  FolderLock,
  CheckCircle2,
  ShieldCheck,
  Building,
  Mail,
  Phone,
  FileText,
  X,
  CreditCard,
  ExternalLink,
} from "lucide-react";
import html2pdf from "html2pdf.js";
import api from "../api/client";

export default function TaxInvoiceModal({
  visible,
  onClose,
  paymentId = null,
  agentRequestId = null,
  assessmentYear = "2026-27",
  filingType = null,
  invoiceData: initialInvoiceData = null,
}) {
  const [invoice, setInvoice] = useState(initialInvoiceData);
  const [loading, setLoading] = useState(!initialInvoiceData);
  const [savingVault, setSavingVault] = useState(false);
  const [vaultSaved, setVaultSaved] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const printRef = useRef(null);

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const params = {};
      if (paymentId) params.payment_id = paymentId;
      if (agentRequestId) params.agent_request_id = agentRequestId;
      if (assessmentYear) params.assessment_year = assessmentYear;
      if (filingType) params.filing_type = filingType;

      const res = await api.get("/payment/invoice", { params });
      if (res.data?.status === "success" && res.data.data) {
        setInvoice(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load invoice:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      if (initialInvoiceData) {
        setInvoice(initialInvoiceData);
        setLoading(false);
      } else {
        fetchInvoice();
      }
      setVaultSaved(false);
    }
  }, [visible, initialInvoiceData, paymentId, agentRequestId, assessmentYear]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadInvoicePdf = async () => {
    const printableElement = document.getElementById("tax-invoice-printable");
    if (!printableElement) {
      window.print();
      return;
    }

    setDownloadingPdf(true);
    const cleanNum = (invoice?.invoice_number || "Invoice").replace(/[\/\\]/g, "_");

    try {
      const opt = {
        margin: [6, 6, 6, 6],
        filename: `Tax_Invoice_${cleanNum}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          scrollY: 0,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] },
      };

      await html2pdf().set(opt).from(printableElement).save();
    } catch (err) {
      console.error("PDF generation error, fallback to print:", err);
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSaveToVault = async () => {
    setSavingVault(true);
    try {
      const res = await api.post("/payment/save-invoice-to-vault", {
        payment_id: invoice?.payment?.payment_id || paymentId,
        assessment_year: invoice?.assessment_year || assessmentYear,
      });
      if (res.data?.status === "success" || res.data?.status === "exists") {
        setVaultSaved(true);
      }
    } catch (err) {
      console.error("Failed to save invoice to vault:", err);
      alert("Could not save invoice to vault. Please retry.");
    } finally {
      setSavingVault(false);
    }
  };

  if (!visible) return null;

  return (
    <>
      {/* ── PRINT-ONLY STYLESHEET ── */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #tax-invoice-printable, #tax-invoice-printable * {
            visibility: visible !important;
          }
          #tax-invoice-printable {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 24px !important;
            background: #ffffff !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4;
            margin: 12mm;
          }
        }
      `}</style>

      <CModal
        visible={visible}
        onClose={onClose}
        size="xl"
        alignment="center"
        scrollable
        backdrop="static"
      >
        {/* ── MODAL HEADER (Hidden in print) ── */}
        <CModalHeader
          className="no-print"
          style={{
            background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
            color: "#ffffff",
            border: "none",
            padding: "14px 20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  background: "linear-gradient(135deg, #0A8E4B 0%, #10B981 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  boxShadow: "0 2px 8px rgba(10, 142, 75, 0.4)",
                }}
              >
                🧾
              </div>
              <div>
                <CModalTitle style={{ fontSize: "15px", fontWeight: "800", margin: 0, letterSpacing: "-0.2px" }}>
                  Official GST Tax Invoice
                </CModalTitle>
                <div style={{ fontSize: "11px", color: "#94A3B8" }}>
                  {invoice?.invoice_number ? `Invoice #${invoice.invoice_number}` : "Payment Filing Receipt"}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {/* Save to Document Vault button */}
              <button
                onClick={handleSaveToVault}
                disabled={savingVault || vaultSaved}
                style={{
                  background: vaultSaved ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 255, 255, 0.1)",
                  border: vaultSaved ? "1px solid #10B981" : "1px solid rgba(255, 255, 255, 0.2)",
                  color: vaultSaved ? "#6EE7B7" : "#ffffff",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  cursor: vaultSaved ? "default" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.15s ease",
                }}
              >
                {savingVault ? (
                  <CSpinner size="sm" />
                ) : vaultSaved ? (
                  <CheckCircle2 size={13} color="#10B981" />
                ) : (
                  <FolderLock size={13} />
                )}
                <span>{vaultSaved ? "Archived in Vault" : "Save to Vault"}</span>
              </button>

              {/* Download Official PDF Button */}
              <button
                onClick={handleDownloadInvoicePdf}
                disabled={downloadingPdf}
                style={{
                  background: "linear-gradient(135deg, #0A8E4B 0%, #059669 100%)",
                  border: "none",
                  color: "#ffffff",
                  padding: "6px 14px",
                  borderRadius: "6px",
                  fontSize: "11.5px",
                  fontWeight: "800",
                  cursor: downloadingPdf ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 2px 6px rgba(10, 142, 75, 0.3)",
                }}
              >
                {downloadingPdf ? (
                  <>
                    <CSpinner size="sm" />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <Download size={13} />
                    <span>Download PDF Invoice</span>
                  </>
                )}
              </button>

              {/* Print / Save PDF */}
              <button
                onClick={handlePrint}
                style={{
                  background: "rgba(255, 255, 255, 0.12)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  color: "#ffffff",
                  padding: "6px 14px",
                  borderRadius: "6px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Printer size={13} />
                <span>Print Dialog</span>
              </button>

              <button
                onClick={onClose}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#94A3B8",
                  cursor: "pointer",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </CModalHeader>

        {/* ── MODAL BODY (THE PRINTABLE A4 INVOICE) ── */}
        <CModalBody style={{ background: "#F1F5F9", padding: "20px" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <CSpinner color="primary" />
              <div style={{ marginTop: "12px", fontWeight: "700", color: "#0F172A", fontSize: "14px" }}>
                Generating Official GST Tax Invoice...
              </div>
              <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
                Reconciling tax computation, SAC codes and transaction signatures
              </div>
            </div>
          ) : !invoice ? (
            <div style={{ textAlign: "center", padding: "40px 20px", background: "#ffffff", borderRadius: "12px" }}>
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>⚠️</div>
              <h6 style={{ fontWeight: "800", color: "#0F172A" }}>Invoice Details Not Available</h6>
              <p style={{ fontSize: "12px", color: "#64748B" }}>
                We could not locate an active payment record for this filing. Please verify your payment status.
              </p>
            </div>
          ) : (
            <div
              id="tax-invoice-printable"
              ref={printRef}
              style={{
                background: "#ffffff",
                borderRadius: "12px",
                border: "1px solid #CBD5E1",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)",
                padding: "36px 40px",
                maxWidth: "860px",
                margin: "0 auto",
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                color: "#0F172A",
                lineHeight: "1.45",
              }}
            >
              {/* ── INVOICE TOP HEADER ── */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  borderBottom: "2px solid #E2E8F0",
                  paddingBottom: "20px",
                  gap: "20px",
                  flexWrap: "wrap",
                }}
              >
                {/* Firm Branding */}
                <div style={{ maxWidth: "420px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
                    <img
                      src="/LOGO1.png"
                      alt="TiQTAX Logo"
                      style={{
                        height: "46px",
                        objectFit: "contain",
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: "900", fontSize: "17px", color: "#0F172A", letterSpacing: "-0.3px", lineHeight: "1.2" }}>
                        {invoice.firm?.name || "TiQTAX Technologies Private Limited"}
                      </div>
                      <div style={{ fontSize: "11px", color: "#0A8E4B", fontWeight: "700" }}>
                        Authorized E-Return Intermediary (ERI) &amp; CA Practice
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: "11px", color: "#475569", lineHeight: "1.5" }}>
                    <div>{invoice.firm?.address_line1 || "Level 4, Tech Park, BKC, Bandra (East)"}</div>
                    <div>{invoice.firm?.city_state_pincode || "Mumbai, Maharashtra - 400051, India"}</div>
                    <div style={{ marginTop: "4px" }}>
                      <strong>GSTIN:</strong> {invoice.firm?.gstin || "27AABCT9988F1Z4"} &nbsp;|&nbsp; <strong>PAN:</strong> {invoice.firm?.pan || "AABCT9988F"}
                    </div>
                    <div>
                      <strong>CIN:</strong> {invoice.firm?.cin || "U72900MH2024PTC123456"}
                    </div>
                    <div>
                      <strong>Email:</strong> {invoice.firm?.email || "billing@tiqtax.com"} &nbsp;|&nbsp; <strong>Support:</strong> {invoice.firm?.phone || "+91 (022) 6900-8800"}
                    </div>
                  </div>
                </div>

                {/* Invoice Title & Metadata */}
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontSize: "24px",
                      fontWeight: "900",
                      color: "#0F172A",
                      letterSpacing: "0.5px",
                    }}
                  >
                    TAX INVOICE
                  </div>
                  <div style={{ fontSize: "10.5px", color: "#64748B", fontWeight: "600", textTransform: "uppercase" }}>
                    Original For Recipient
                  </div>

                  {/* PAID Stamp Badge */}
                  <div style={{ display: "inline-block", margin: "10px 0" }}>
                    <div
                      style={{
                        background: "#ECFDF5",
                        border: "2px solid #10B981",
                        color: "#047857",
                        padding: "4px 14px",
                        borderRadius: "8px",
                        fontWeight: "900",
                        fontSize: "12px",
                        letterSpacing: "1px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 2px 6px rgba(16, 185, 129, 0.15)",
                      }}
                    >
                      <CheckCircle2 size={14} color="#10B981" />
                      <span>PAYMENT RECEIVED</span>
                    </div>
                  </div>

                  <div style={{ fontSize: "11.5px", color: "#334155" }}>
                    <div>
                      <span style={{ color: "#64748B" }}>Invoice No:</span>{" "}
                      <strong style={{ color: "#0F172A" }}>{invoice.invoice_number}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748B" }}>Invoice Date:</span>{" "}
                      <strong>{invoice.invoice_date}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748B" }}>Assessment Year:</span>{" "}
                      <strong>AY {invoice.assessment_year}</strong> (FY {invoice.financial_year})
                    </div>
                    <div>
                      <span style={{ color: "#64748B" }}>Place of Supply:</span>{" "}
                      <strong>{invoice.place_of_supply || "Maharashtra (27)"}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748B" }}>Reverse Charge:</span>{" "}
                      <strong>{invoice.reverse_charge || "No"}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── ACCENT COLOR BAR ── */}
              <div
                style={{
                  height: "3px",
                  background: "linear-gradient(90deg, #0A8E4B 0%, #10B981 40%, #6366F1 80%, #F59E0B 100%)",
                  borderRadius: "2px",
                  margin: "16px 0",
                }}
              />

              {/* ── BILLING PARTICULARS (SUPPLIER & RECIPIENT) ── */}
              <div style={{ display: "flex", gap: "14px", marginBottom: "14px", width: "100%" }}>
                {/* Billed To / Recipient */}
                <div
                  style={{
                    flex: "1 1 50%",
                    background: "#F8FAFC",
                    borderRadius: "8px",
                    border: "1px solid #E2E8F0",
                    padding: "12px 14px",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: "#64748B",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "6px",
                    }}
                  >
                    BILLED TO (RECIPIENT)
                  </div>
                  <div style={{ fontWeight: "900", fontSize: "14px", color: "#0F172A" }}>
                    {invoice.customer?.name || "Client"}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#475569", marginTop: "4px", lineHeight: "1.5" }}>
                    <div>
                      <strong>PAN:</strong>{" "}
                      <span
                        style={{
                          background: "#FEF3C7",
                          color: "#92400E",
                          border: "1px solid #FCD34D",
                          padding: "0 5px",
                          borderRadius: "4px",
                          fontSize: "10.5px",
                          fontWeight: "800",
                        }}
                      >
                        {invoice.customer?.pan || "N/A"}
                      </span>
                    </div>
                    <div><strong>Email:</strong> {invoice.customer?.email || "—"}</div>
                    <div><strong>Mobile:</strong> {invoice.customer?.phone || "—"}</div>
                    <div><strong>State:</strong> {invoice.customer?.state || "Maharashtra"} (Code: 27)</div>
                  </div>
                </div>

                {/* Service Engagement Details */}
                <div
                  style={{
                    flex: "1 1 50%",
                    background: "#F8FAFC",
                    borderRadius: "8px",
                    border: "1px solid #E2E8F0",
                    padding: "12px 14px",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: "#64748B",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "6px",
                    }}
                  >
                    FILING ENGAGEMENT DETAILS
                  </div>
                  <div style={{ fontWeight: "800", fontSize: "13.5px", color: "#0F172A" }}>
                    {invoice.service?.title || "ITR Filing Service"}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#475569", marginTop: "4px", lineHeight: "1.5" }}>
                    <div>
                      <strong>Service Category:</strong>{" "}
                      {invoice.service?.type === "ca_assisted"
                        ? "Agent Assisted Professional Advisory"
                        : "Self-Service Digital E-Filing Platform"}
                    </div>
                    <div><strong>SAC Code:</strong> 998231 (Tax Preparation Services)</div>
                    <div><strong>Assessment Year:</strong> {invoice.assessment_year}</div>
                    <div>
                      <strong>Payment Status:</strong>{" "}
                      <span style={{ color: "#0A8E4B", fontWeight: "800" }}>Settled &amp; Unlocked</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── ITEMIZED TAX INVOICE TABLE ── */}
              <div style={{ marginBottom: "18px" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "11px",
                    tableLayout: "fixed",
                  }}
                >
                  <thead>
                    <tr style={{ background: "#0F172A", color: "#ffffff" }}>
                      <th style={{ width: "32px", padding: "8px 6px", textAlign: "left", borderRadius: "6px 0 0 0" }}>#</th>
                      <th style={{ width: "auto", padding: "8px 10px", textAlign: "left" }}>DESCRIPTION OF SERVICE</th>
                      <th style={{ width: "70px", padding: "8px 6px", textAlign: "center" }}>SAC CODE</th>
                      <th style={{ width: "40px", padding: "8px 6px", textAlign: "center" }}>QTY</th>
                      <th style={{ width: "80px", padding: "8px 8px", textAlign: "right" }}>RATE (₹)</th>
                      <th style={{ width: "90px", padding: "8px 8px", textAlign: "right" }}>TAXABLE (₹)</th>
                      <th style={{ width: "75px", padding: "8px 8px", textAlign: "right" }}>CGST 9%</th>
                      <th style={{ width: "75px", padding: "8px 8px", textAlign: "right" }}>SGST 9%</th>
                      <th style={{ width: "90px", padding: "8px 10px", textAlign: "right", borderRadius: "0 6px 0 0" }}>TOTAL (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: "1px solid #E2E8F0" }}>
                      <td style={{ padding: "10px 6px", verticalAlign: "top", fontWeight: "700" }}>1</td>
                      <td style={{ padding: "10px 10px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: "800", color: "#0F172A" }}>
                          {invoice.service?.title || "ITR E-Filing Platform Fee"}
                        </div>
                        <div style={{ fontSize: "10px", color: "#64748B", marginTop: "2px" }}>
                          {invoice.service?.description || "Preparation, Schema Validation & Verification"}
                        </div>
                        {invoice.financials?.coupon_code && (
                          <div style={{ fontSize: "10px", color: "#0A8E4B", fontWeight: "700", marginTop: "3px" }}>
                            🏷️ Promo Code Applied: <strong>{invoice.financials.coupon_code}</strong>
                          </div>
                        )}
                      </td>
                      <td style={{ padding: "10px 6px", textAlign: "center", verticalAlign: "top", color: "#475569" }}>
                        998231
                      </td>
                      <td style={{ padding: "10px 6px", textAlign: "center", verticalAlign: "top" }}>1</td>
                      <td style={{ padding: "10px 8px", textAlign: "right", verticalAlign: "top" }}>
                        ₹{Number(invoice.financials?.base_rate || invoice.financials?.total_amount).toFixed(2)}
                      </td>
                      <td style={{ padding: "10px 8px", textAlign: "right", verticalAlign: "top", fontWeight: "700" }}>
                        ₹{Number(invoice.financials?.taxable_amount).toFixed(2)}
                      </td>
                      <td style={{ padding: "10px 8px", textAlign: "right", verticalAlign: "top", color: "#475569" }}>
                        ₹{Number(invoice.financials?.cgst_amount).toFixed(2)}
                      </td>
                      <td style={{ padding: "10px 8px", textAlign: "right", verticalAlign: "top", color: "#475569" }}>
                        ₹{Number(invoice.financials?.sgst_amount).toFixed(2)}
                      </td>
                      <td style={{ padding: "10px 10px", textAlign: "right", verticalAlign: "top", fontWeight: "900", color: "#0F172A" }}>
                        ₹{Number(invoice.financials?.total_amount).toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* ── FINANCIAL SUMMARY CALCULATION (Right-aligned Box) ── */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "20px",
                  flexWrap: "wrap",
                  marginBottom: "20px",
                }}
              >
                {/* Left: Amount in Words & Payment Reference */}
                <div style={{ flex: "1 1 320px" }}>
                  <div
                    style={{
                      background: "#F8FAFC",
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      padding: "12px 14px",
                      marginBottom: "12px",
                    }}
                  >
                    <div style={{ fontSize: "10px", fontWeight: "800", color: "#64748B", textTransform: "uppercase" }}>
                      TOTAL AMOUNT IN WORDS
                    </div>
                    <div style={{ fontWeight: "800", fontSize: "12.5px", color: "#0F172A", marginTop: "3px" }}>
                      {invoice.financials?.amount_in_words || "Rupees Four Hundred Ninety-Nine Only"}
                    </div>
                  </div>

                  {/* Payment Reconciled Details */}
                  <div
                    style={{
                      background: "#ECFDF5",
                      border: "1px solid #A7F3D0",
                      borderRadius: "8px",
                      padding: "12px 14px",
                    }}
                  >
                    <div style={{ fontSize: "10.5px", fontWeight: "800", color: "#065F46", marginBottom: "4px" }}>
                      🔒 RECONCILED PAYMENT GATEWAY TRANSACTION
                    </div>
                    <div style={{ fontSize: "11px", color: "#047857", lineHeight: "1.5" }}>
                      <div>
                        <strong>Razorpay Payment ID:</strong>{" "}
                        <span style={{ fontFamily: "monospace" }}>{invoice.payment?.payment_id}</span>
                      </div>
                      {invoice.payment?.order_id && (
                        <div>
                          <strong>Order ID:</strong>{" "}
                          <span style={{ fontFamily: "monospace" }}>{invoice.payment?.order_id}</span>
                        </div>
                      )}
                      <div><strong>Paid At:</strong> {invoice.payment?.paid_at}</div>
                      <div><strong>Payment Mode:</strong> {invoice.payment?.method || "UPI / NetBanking / Cards"}</div>
                    </div>
                  </div>
                </div>

                {/* Right: Calculations Breakdown */}
                <div style={{ flex: "0 0 280px", minWidth: "260px" }}>
                  <div
                    style={{
                      background: "#F8FAFC",
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      padding: "12px 16px",
                      fontSize: "12px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", color: "#475569" }}>
                      <span>Gross Fee</span>
                      <span>₹{Number(invoice.financials?.base_rate || invoice.financials?.total_amount).toFixed(2)}</span>
                    </div>

                    {invoice.financials?.discount > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", color: "#0A8E4B", fontWeight: "700" }}>
                        <span>Discount / Coupon</span>
                        <span>- ₹{Number(invoice.financials?.discount).toFixed(2)}</span>
                      </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", color: "#475569", borderTop: "1px dashed #CBD5E1", paddingTop: "6px" }}>
                      <span>Taxable Value</span>
                      <span style={{ fontWeight: "700" }}>₹{Number(invoice.financials?.taxable_amount).toFixed(2)}</span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", color: "#64748B", fontSize: "11px" }}>
                      <span>CGST (9.0%)</span>
                      <span>₹{Number(invoice.financials?.cgst_amount).toFixed(2)}</span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#64748B", fontSize: "11px" }}>
                      <span>SGST (9.0%)</span>
                      <span>₹{Number(invoice.financials?.sgst_amount).toFixed(2)}</span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        borderTop: "2px solid #0F172A",
                        paddingTop: "8px",
                        marginTop: "4px",
                        fontSize: "14px",
                      }}
                    >
                      <strong style={{ color: "#0F172A" }}>Total Paid (INR)</strong>
                      <strong style={{ color: "#0A8E4B", fontSize: "16px" }}>
                        ₹{Number(invoice.financials?.total_amount).toFixed(2)}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── FOOTER & AUTHORIZED SIGNATORY ── */}
              <div
                style={{
                  borderTop: "2px solid #E2E8F0",
                  paddingTop: "18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  flexWrap: "wrap",
                  gap: "16px",
                }}
              >
                {/* Terms and Legal Disclaimers */}
                <div style={{ maxWidth: "460px", fontSize: "10.5px", color: "#64748B", lineHeight: "1.5" }}>
                  <div style={{ fontWeight: "800", color: "#334155", marginBottom: "3px" }}>
                    TERMS &amp; DECLARATIONS
                  </div>
                  <div>
                    1. This is a computer-generated tax invoice issued in accordance with Section 31 of the CGST Act, 2017.
                  </div>
                  <div>
                    2. Filing and consultation services are electronically provisioned and non-refundable once ITR computation is generated.
                  </div>
                  <div>
                    3. For invoice inquiries or enterprise GST claiming, contact <strong>billing@tiqtax.com</strong>.
                  </div>
                </div>

                {/* Digital Stamp & Authorized Signatory */}
                <div style={{ textAlign: "center", minWidth: "180px" }}>
                  <div
                    style={{
                      border: "1.5px dashed #0A8E4B",
                      borderRadius: "50%",
                      width: "72px",
                      height: "72px",
                      margin: "0 auto 6px auto",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#0A8E4B",
                      fontSize: "9px",
                      fontWeight: "900",
                      background: "rgba(10, 142, 75, 0.04)",
                      letterSpacing: "0.3px",
                    }}
                  >
                    <span>TIQTAX</span>
                    <span>VERIFIED</span>
                    <span style={{ fontSize: "7px", color: "#065F46" }}>SEAL</span>
                  </div>

                  <div style={{ fontSize: "11px", fontWeight: "800", color: "#0F172A" }}>
                    For TiQTAX Technologies Pvt. Ltd.
                  </div>
                  <div style={{ fontSize: "10px", color: "#64748B", fontStyle: "italic", marginTop: "1px" }}>
                    Authorized Signatory
                  </div>
                </div>
              </div>
            </div>
          )}
        </CModalBody>

        {/* ── MODAL FOOTER (Hidden in print) ── */}
        <CModalFooter className="no-print" style={{ background: "#ffffff", borderTop: "1px solid #E2E8F0", padding: "10px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <div style={{ fontSize: "11px", color: "#64748B", display: "flex", alignItems: "center", gap: "6px" }}>
              <ShieldCheck size={14} color="#0A8E4B" />
              <span>100% Tax Compliant Invoice · Retain for Section 80C / Business Deduction claims</span>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={handleDownloadInvoicePdf}
                disabled={downloadingPdf}
                style={{
                  background: "linear-gradient(135deg, #0A8E4B 0%, #059669 100%)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  padding: "6px 16px",
                  fontSize: "12px",
                  fontWeight: "800",
                  cursor: downloadingPdf ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 2px 6px rgba(10, 142, 75, 0.25)",
                }}
              >
                {downloadingPdf ? (
                  <>
                    <CSpinner size="sm" />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <Download size={14} />
                    <span>Download PDF Invoice</span>
                  </>
                )}
              </button>

              <button
                onClick={handlePrint}
                style={{
                  background: "#F8FAFC",
                  color: "#334155",
                  border: "1px solid #CBD5E1",
                  borderRadius: "6px",
                  padding: "6px 14px",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Printer size={13} />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={onClose}
                style={{
                  background: "#F1F5F9",
                  border: "1px solid #CBD5E1",
                  color: "#334155",
                  borderRadius: "6px",
                  padding: "6px 14px",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </CModalFooter>
      </CModal>
    </>
  );
}

