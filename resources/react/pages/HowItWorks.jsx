import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  UserCheck,
  Zap,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  MessageSquare,
  Sparkles,
  Download,
  Coins,
  ChevronDown,
  Layers,
  Scale,
  Award,
  Clock,
  Laptop,
  Check,
  UploadCloud,
  FileCheck2,
  Sliders,
  TrendingDown,
  AlertCircle,
  Eye,
  Send,
  Building2,
  HelpCircle,
  ArrowLeft
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./HowItWorks.css";

export default function HowItWorks() {
  const navigate = useNavigate();
  const [activeFlow, setActiveFlow] = useState("self"); // 'self' | 'ca'
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);

  // Self Filing Steps Data
  const selfFilingSteps = [
    {
      id: "step1",
      number: "01",
      time: "45 Secs",
      title: "Connect PAN & Profile Verification",
      shortDesc: "Instant real-time identity matching via direct Income Tax Department link.",
      fullDesc:
        "Enter your 10-digit PAN. TiQTAX immediately connects with the ITD server to pre-validate your legal name, date of birth, and active filing status with zero manual input required.",
      tags: ["Direct ITD API", "No Manual Typo", "Aadhaar Link Check"],
      simulatorTitle: "Identity Verification & PAN Connection",
      simulatorRender: (
        <div>
          <div className="hiw-mock-card">
            <div className="hiw-mock-label">Permanent Account Number (PAN)</div>
            <div className="hiw-mock-input">
              <span>ABCDE1234F</span>
              <span style={{ color: "#059669", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}>
                <CheckCircle2 size={14} /> Verified with ITD
              </span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
            <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
              <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "700" }}>TAXPAYER NAME</div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "#0E1B2E", marginTop: "3px" }}>Rajesh M. Kumar</div>
            </div>
            <div style={{ background: "#F8FAFC", padding: "12px 14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
              <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "700" }}>ASSESSMENT YEAR</div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "#F02186", marginTop: "3px" }}>AY 2026-27 (Active)</div>
            </div>
          </div>

          <div style={{ background: "#ECFDF5", border: "1px solid #A7F3D0", padding: "14px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
            <ShieldCheck size={20} color="#059669" />
            <div style={{ fontSize: "13px", color: "#065F46" }}>
              <strong>Aadhaar Linked:</strong> e-Verification via mobile OTP is enabled.
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "step2",
      number: "02",
      time: "1.5 Mins",
      title: "1-Click Form 16 & AIS Extraction",
      shortDesc: "Upload your employer Form 16 PDF or auto-fetch AIS/TIS data.",
      fullDesc:
        "Drag and drop your Form 16 (Part A & B). Our optical parser automatically extracts gross salary, perquisites, Section 10 exemptions (HRA, LTA), and total TDS deposited, while cross-reconciling AIS and 26AS records in the background.",
      tags: ["Smart OCR Parsing", "Form 16 Part A & B", "AIS Auto-Sync"],
      simulatorTitle: "Form 16 Upload & Document Reconciliation",
      simulatorRender: (
        <div>
          <div
            style={{
              border: "2px dashed #CBD5E1",
              borderRadius: "14px",
              padding: "24px 20px",
              textAlign: "center",
              backgroundColor: "#F8FAFC",
              marginBottom: "16px",
            }}
          >
            <UploadCloud size={32} color="#F02186" style={{ margin: "0 auto 8px" }} />
            <div style={{ fontSize: "14px", fontWeight: "700", color: "#0E1B2E" }}>
              Form16_FY2025-26_PartA_B.pdf
            </div>
            <div style={{ fontSize: "12px", color: "#059669", marginTop: "4px", fontWeight: "600" }}>
              ✓ Parsed in 1.2s · 48 Tax Fields Extracted
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "8px", fontSize: "13px" }}>
              <span style={{ color: "#64748B" }}>Gross Salary u/s 17(1)</span>
              <strong style={{ color: "#0E1B2E" }}>₹14,50,000</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "8px", fontSize: "13px" }}>
              <span style={{ color: "#64748B" }}>Exempt Allowances u/s 10 (HRA)</span>
              <strong style={{ color: "#059669" }}>- ₹1,80,000</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "8px", fontSize: "13px" }}>
              <span style={{ color: "#64748B" }}>TDS Deducted by Employer (26AS)</span>
              <strong style={{ color: "#4F46E5" }}>₹88,400</strong>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "step3",
      number: "03",
      time: "1 Min",
      title: "Add Other Incomes & Investments",
      shortDesc: "Include savings interest, capital gains, and rental income.",
      fullDesc:
        "Easily plug in income from house property (home loan interest u/s 24b), stock/crypto trading gains, and bank savings/FD interest. TiQTAX categorizes each head automatically into the correct ITR schedule.",
      tags: ["Capital Gains", "House Property", "FD Interest"],
      simulatorTitle: "Multi-Source Income Assembly",
      simulatorRender: (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
            <div style={{ background: "#FFFFFF", border: "1.5px solid #059669", padding: "12px", borderRadius: "10px" }}>
              <div style={{ fontSize: "12px", color: "#64748B" }}>Salary Income</div>
              <div style={{ fontSize: "16px", fontWeight: "800", color: "#0E1B2E" }}>₹12,70,000</div>
              <span style={{ fontSize: "11px", color: "#059669", fontWeight: "700" }}>✓ Form 16 Auto</span>
            </div>

            <div style={{ background: "#FFFFFF", border: "1.5px solid #CBD5E1", padding: "12px", borderRadius: "10px" }}>
              <div style={{ fontSize: "12px", color: "#64748B" }}>House Property</div>
              <div style={{ fontSize: "16px", fontWeight: "800", color: "#EF4444" }}>- ₹1,20,000</div>
              <span style={{ fontSize: "11px", color: "#64748B" }}>Home Loan Int.</span>
            </div>

            <div style={{ background: "#FFFFFF", border: "1.5px solid #CBD5E1", padding: "12px", borderRadius: "10px" }}>
              <div style={{ fontSize: "12px", color: "#64748B" }}>Capital Gains (Stocks)</div>
              <div style={{ fontSize: "16px", fontWeight: "800", color: "#0E1B2E" }}>₹42,500</div>
              <span style={{ fontSize: "11px", color: "#3B82F6" }}>LTCG + STCG</span>
            </div>

            <div style={{ background: "#FFFFFF", border: "1.5px solid #CBD5E1", padding: "12px", borderRadius: "10px" }}>
              <div style={{ fontSize: "12px", color: "#64748B" }}>Other Sources</div>
              <div style={{ fontSize: "16px", fontWeight: "800", color: "#0E1B2E" }}>₹14,200</div>
              <span style={{ fontSize: "11px", color: "#64748B" }}>Bank FD Interest</span>
            </div>
          </div>

          <div style={{ background: "#F1F5F9", padding: "12px 16px", borderRadius: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>Gross Total Income (GTI):</span>
            <span style={{ fontSize: "17px", fontWeight: "800", color: "#0E1B2E" }}>₹12,06,700</span>
          </div>
        </div>
      ),
    },
    {
      id: "step4",
      number: "04",
      time: "1 Min",
      title: "Claim Maximum Tax Deductions",
      shortDesc: "Optimize Section 80C, 80D, 80CCD, and charity donations.",
      fullDesc:
        "Input your tax-saving investments: Section 80C (PPF, ELSS, EPF, Life Insurance up to ₹1.5 Lakhs), Section 80D (Health Insurance for self and senior parents up to ₹1 Lakh), and Section 80CCD(1B) NPS.",
      tags: ["80C Investments", "80D Health Cover", "NPS Additional 50k"],
      simulatorTitle: "Chapter VI-A Deductions Optimizer",
      simulatorRender: (
        <div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", padding: "12px 14px", borderRadius: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                <span style={{ fontWeight: "700", color: "#0E1B2E" }}>Section 80C (PPF, ELSS, EPF)</span>
                <span style={{ fontWeight: "700", color: "#059669" }}>₹1,50,000 (Maxed)</span>
              </div>
              <div style={{ height: "6px", background: "#E2E8F0", borderRadius: "9999px", overflow: "hidden" }}>
                <div style={{ width: "100%", height: "100%", background: "#059669" }} />
              </div>
            </div>

            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", padding: "12px 14px", borderRadius: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                <span style={{ fontWeight: "700", color: "#0E1B2E" }}>Section 80D (Health Insurance)</span>
                <span style={{ fontWeight: "700", color: "#059669" }}>₹25,000</span>
              </div>
              <div style={{ height: "6px", background: "#E2E8F0", borderRadius: "9999px", overflow: "hidden" }}>
                <div style={{ width: "50%", height: "100%", background: "#3B82F6" }} />
              </div>
            </div>

            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", padding: "12px 14px", borderRadius: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                <span style={{ fontWeight: "700", color: "#0E1B2E" }}>Section 80CCD(1B) NPS</span>
                <span style={{ fontWeight: "700", color: "#059669" }}>₹50,000</span>
              </div>
              <div style={{ height: "6px", background: "#E2E8F0", borderRadius: "9999px", overflow: "hidden" }}>
                <div style={{ width: "100%", height: "100%", background: "#F59E0B" }} />
              </div>
            </div>
          </div>

          <div style={{ background: "#EEF2FF", border: "1px solid #C7D2FE", padding: "12px 14px", borderRadius: "10px", fontSize: "13px", color: "#3730A3", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Total Allowable Deductions:</span>
            <strong>₹2,25,000</strong>
          </div>
        </div>
      ),
    },
    {
      id: "step5",
      number: "05",
      time: "30 Secs",
      title: "Real-Time Old vs New Regime Engine",
      shortDesc: "Automatic comparison showing the exact regime that saves you more.",
      fullDesc:
        "You never have to guess! TiQTAX executes parallel calculations under both regimes for AY 2026-27 (with enhanced ₹75,000 Standard Deduction) and visually recommends the track with the lowest tax or highest refund.",
      tags: ["Side-by-Side Math", "Zero Tax up to 7.75L", "Instant Recommendation"],
      simulatorTitle: "Automated Regime Recommendation",
      simulatorRender: (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "16px" }}>
            {/* Old Regime Card */}
            <div style={{ background: "#FFFFFF", border: "1.5px solid #CBD5E1", borderRadius: "12px", padding: "16px", textAlign: "center" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", color: "#64748B", textTransform: "uppercase" }}>Old Regime</div>
              <div style={{ fontSize: "22px", fontWeight: "800", color: "#0E1B2E", margin: "8px 0" }}>₹68,400</div>
              <div style={{ fontSize: "11px", color: "#64748B" }}>Std Ded: ₹50,000 + 80C/80D</div>
            </div>

            {/* New Regime Card (Winner) */}
            <div style={{ background: "#ECFDF5", border: "2px solid #059669", borderRadius: "12px", padding: "16px", textAlign: "center", position: "relative" }}>
              <span style={{ position: "absolute", top: "-10px", right: "12px", background: "#059669", color: "#FFFFFF", fontSize: "10px", fontWeight: "800", padding: "2px 8px", borderRadius: "9999px" }}>
                RECOMMENDED
              </span>
              <div style={{ fontSize: "12px", fontWeight: "700", color: "#065F46", textTransform: "uppercase" }}>New Regime</div>
              <div style={{ fontSize: "22px", fontWeight: "800", color: "#059669", margin: "8px 0" }}>₹42,800</div>
              <div style={{ fontSize: "11px", color: "#047857", fontWeight: "700" }}>Std Ded: ₹75,000</div>
            </div>
          </div>

          <div style={{ background: "linear-gradient(135deg, rgba(250, 160, 28, 0.1) 0%, rgba(240, 33, 134, 0.1) 100%)", border: "1px solid rgba(240, 33, 134, 0.25)", padding: "14px", borderRadius: "10px", textAlign: "center" }}>
            <span style={{ fontSize: "14px", fontWeight: "800", color: "#B91C1C" }}>
              🎉 You save ₹25,600 by selecting New Tax Regime!
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "step6",
      number: "06",
      time: "45 Secs",
      title: "Review, Instant E-File & Aadhaar OTP",
      shortDesc: "Submit return to CPC Bangalore and receive your official ITR-V ack.",
      fullDesc:
        "Preview your complete computation dossier. Click 'Submit ITR', verify securely with a 6-digit Aadhaar OTP, and download your authentic ITR-V acknowledgement slip within seconds. Zero physical paper, zero branch visits.",
      tags: ["Direct CPC Filing", "Instant Aadhaar OTP", "Official ITR-V Ack"],
      simulatorTitle: "Filing Submission & Verification",
      simulatorRender: (
        <div>
          <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", padding: "16px", borderRadius: "12px", marginBottom: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px" }}>
              <span style={{ color: "#64748B" }}>Total Tax Liability:</span>
              <strong>₹42,800</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px" }}>
              <span style={{ color: "#64748B" }}>TDS Paid (as per 26AS):</span>
              <strong style={{ color: "#4F46E5" }}>₹88,400</strong>
            </div>
            <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: "8px", display: "flex", justifyContent: "space-between", fontSize: "15px" }}>
              <span style={{ fontWeight: "700", color: "#0E1B2E" }}>Eligible Refund:</span>
              <span style={{ fontWeight: "800", color: "#059669" }}>₹45,600 (Direct Bank Credit)</span>
            </div>
          </div>

          <div style={{ background: "#ECFDF5", border: "1px solid #10B981", padding: "14px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#065F46" }}>ITR-V Acknowledgement Ready</div>
              <div style={{ fontSize: "11px", color: "#047857" }}>Ack No: 938201948201948 · Verified</div>
            </div>
            <span style={{ background: "#059669", color: "#FFFFFF", padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <Download size={13} /> PDF
            </span>
          </div>
        </div>
      ),
    },
  ];

  // Hire CA Steps Data
  const hireCaSteps = [
    {
      id: "ca-step1",
      number: "01",
      time: "1 Min",
      title: "Choose Tax Agent Plan Matching Your Income",
      shortDesc: "Clear flat pricing tailored for Salaried, Capital Gains, or Business.",
      fullDesc:
        "Select the specialized tax tier matching your complexity: Salaried & House Property (₹1,499), Capital Gains & F&O Traders, Multiple Properties & Foreign Income, or Business & Profession. No hidden consultation charges.",
      tags: ["Transparent Pricing", "Clear Scope", "No Hidden Surprises"],
      simulatorTitle: "Tax Agent Plan Selection",
      simulatorRender: (
        <div>
          <div style={{ background: "#FFFFFF", border: "2px solid #7C3AED", borderRadius: "14px", padding: "18px", marginBottom: "14px", position: "relative" }}>
            <span style={{ position: "absolute", top: "-10px", right: "14px", background: "#7C3AED", color: "#FFFFFF", fontSize: "10px", fontWeight: "800", padding: "2px 10px", borderRadius: "9999px" }}>
              MOST POPULAR
            </span>
            <div style={{ fontSize: "16px", fontWeight: "800", color: "#0E1B2E" }}>Capital Gains &amp; Salaried Pro</div>
            <div style={{ fontSize: "13px", color: "#64748B", margin: "4px 0 10px" }}>Ideal for employees with stocks, mutual funds, or dual Form 16s</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
              <span style={{ fontSize: "26px", fontWeight: "800", color: "#7C3AED" }}>₹1,499</span>
              <span style={{ fontSize: "12px", color: "#64748B" }}>+ 18% GST (Complete Filing)</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "#475569" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CheckCircle2 size={15} color="#059669" /> Senior Tax Agent assigned
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CheckCircle2 size={15} color="#059669" /> Free Notice Defense &amp; Audit Shield
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CheckCircle2 size={15} color="#059669" /> Direct live chat with your assigned Tax Agent
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "ca-step2",
      number: "02",
      time: "2 Mins",
      title: "Encrypted Document Vault Upload",
      shortDesc: "Safely drop your tax PDFs into your 256-bit bank-grade vault.",
      fullDesc:
        "Upload whatever documents you have on hand: Form 16, bank statements, broker trading reports (Zerodha, Groww, Upstox), property purchase agreements, or donations. Your files are isolated in your personal encrypted locker.",
      tags: ["256-Bit AES Vault", "Broker P&L Support", "Auto-Virus Scan"],
      simulatorTitle: "Secure Document Locker",
      simulatorRender: (
        <div>
          <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "14px", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: "700", color: "#4F46E5", marginBottom: "10px" }}>
              <Lock size={14} /> 4 Documents Uploaded to Encrypted Vault
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#FFFFFF", padding: "8px 12px", borderRadius: "6px", border: "1px solid #E2E8F0", fontSize: "12.5px" }}>
                <span style={{ color: "#0E1B2E", fontWeight: "600" }}>📄 Form_16_FY25-26.pdf</span>
                <span style={{ color: "#059669", fontSize: "11px", fontWeight: "700" }}>✓ Encrypted</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#FFFFFF", padding: "8px 12px", borderRadius: "6px", border: "1px solid #E2E8F0", fontSize: "12.5px" }}>
                <span style={{ color: "#0E1B2E", fontWeight: "600" }}>📊 Zerodha_Tax_Pnl.xlsx</span>
                <span style={{ color: "#059669", fontSize: "11px", fontWeight: "700" }}>✓ Encrypted</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#FFFFFF", padding: "8px 12px", borderRadius: "6px", border: "1px solid #E2E8F0", fontSize: "12.5px" }}>
                <span style={{ color: "#0E1B2E", fontWeight: "600" }}>🏦 HDFC_Bank_Statement.pdf</span>
                <span style={{ color: "#059669", fontSize: "11px", fontWeight: "700" }}>✓ Encrypted</span>
              </div>
            </div>
          </div>

          <div style={{ fontSize: "12px", color: "#64748B", textAlign: "center" }}>
            🔒 Protected under Indian IT Act 2000 &amp; ERI Data Security Protocol
          </div>
        </div>
      ),
    },
    {
      id: "ca-step3",
      number: "03",
      time: "Instant",
      title: "Verified Tax Agent Assignment",
      shortDesc: "Dedicated tax specialist matched to your specific portfolio.",
      fullDesc:
        "Within minutes of submission, a verified Tax Agent with expertise in your exact case type is assigned as your personal representative. You will see their professional profile and work history.",
      tags: ["Certified Tax Agent", "1-on-1 Specialist", "Real-Time Allocation"],
      simulatorTitle: "Tax Agent Assigned to Your Case",
      simulatorRender: (
        <div>
          <div style={{ background: "#FFFFFF", border: "1.5px solid #CBD5E1", borderRadius: "14px", padding: "18px", marginBottom: "14px", display: "flex", gap: "16px", alignItems: "center" }}>
            <img
              src="/tiqtax_ca_pair.jpg"
              alt="Assigned Tax Agent"
              style={{ width: "64px", height: "64px", borderRadius: "12px", objectFit: "cover" }}
            />
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <h4 style={{ fontSize: "16px", fontWeight: "800", color: "#0E1B2E", margin: 0 }}>Tax Agent Nikhil Sharma</h4>
                <span style={{ background: "#ECFDF5", color: "#059669", fontSize: "11px", fontWeight: "700", padding: "2px 6px", borderRadius: "4px" }}>
                  Verified Agent
                </span>
              </div>
              <div style={{ fontSize: "12.5px", color: "#64748B", margin: "2px 0 6px" }}>
                Senior Tax Partner · 12+ Yrs Experience
              </div>
              <div style={{ fontSize: "11.5px", color: "#7C3AED", fontWeight: "600" }}>
                Specialization: Capital Gains, Crypto, Dual Employment
              </div>
            </div>
          </div>

          <div style={{ background: "#F1F5F9", padding: "12px 14px", borderRadius: "10px", fontSize: "12.5px", color: "#334155" }}>
            <strong>Case Status:</strong> In-Progress · Document Analysis Active (Est. completion 4 hours)
          </div>
        </div>
      ),
    },
    {
      id: "ca-step4",
      number: "04",
      time: "Interactive",
      title: "Live 1-on-1 Consultation & In-App Chat",
      shortDesc: "Direct communication with your Tax Agent without booking appointments.",
      fullDesc:
        "Communicate seamlessly through our built-in interactive chat. Your Tax Agent asks clarifying questions, shares tax-saving recommendations, and answers your queries with zero middleman friction.",
      tags: ["Direct In-App Chat", "No Middlemen", "Document Annotations"],
      simulatorTitle: "Direct In-App Tax Agent Messaging Window",
      simulatorRender: (
        <div>
          <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "14px", marginBottom: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {/* CA Message */}
            <div style={{ alignSelf: "flex-start", maxWidth: "88%", background: "#FFFFFF", border: "1px solid #E2E8F0", padding: "10px 12px", borderRadius: "10px", fontSize: "12.5px", color: "#334155" }}>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#7C3AED", marginBottom: "3px" }}>Tax Agent Nikhil Sharma</div>
              Hello Rajesh! I reviewed your Zerodha P&amp;L. By claiming ₹38,000 indexation on your debt mutual funds, we can eliminate your short-term capital tax.
            </div>

            {/* User Reply */}
            <div style={{ alignSelf: "flex-end", maxWidth: "80%", background: "linear-gradient(135deg, #FAA01C, #F02186)", color: "#FFFFFF", padding: "10px 12px", borderRadius: "10px", fontSize: "12.5px" }}>
              That's fantastic news! Please proceed with that optimization.
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              placeholder="Type message to your Tax Agent..."
              readOnly
              value="Can we also adjust my previous year loss?"
              style={{ flexGrow: 1, padding: "8px 12px", borderRadius: "8px", border: "1.5px solid #CBD5E1", fontSize: "13px", background: "#FFFFFF" }}
            />
            <button style={{ padding: "8px 14px", borderRadius: "8px", background: "#0E1B2E", color: "#FFFFFF", border: "none" }}>
              <Send size={14} />
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "ca-step5",
      number: "05",
      time: "2 Mins",
      title: "Draft Computation Dossier Review",
      shortDesc: "Inspect full detailed computation and give 1-click client sign-off.",
      fullDesc:
        "Your Tax Agent compiles a formal, executive-grade Tax Computation Dossier. You can view gross income, itemized deductions, regime choice, and net refund or payable. Nothing is filed until you give your explicit digital approval.",
      tags: ["Formal Dossier", "Client Approval Mandatory", "100% Transparency"],
      simulatorTitle: "Tax Computation Dossier Review",
      simulatorRender: (
        <div>
          <div style={{ background: "#FFFFFF", border: "1.5px solid #E2E8F0", borderRadius: "12px", padding: "16px", marginBottom: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #E2E8F0", paddingBottom: "8px", marginBottom: "10px" }}>
              <div style={{ fontSize: "14px", fontWeight: "800", color: "#0E1B2E" }}>Computation Dossier AY 2026-27</div>
              <span style={{ background: "#EEF2FF", color: "#4F46E5", fontSize: "11px", fontWeight: "700", padding: "2px 8px", borderRadius: "4px" }}>
                Ready for Review
              </span>
            </div>

            <div style={{ fontSize: "13px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748B" }}>Gross Total Income:</span>
                <strong>₹18,40,000</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748B" }}>Net Tax Calculated:</span>
                <strong>₹1,12,000</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", color: "#059669", fontWeight: "700" }}>
                <span>Net Refund Payable to You:</span>
                <span>₹34,500</span>
              </div>
            </div>
          </div>

          <button style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "linear-gradient(135deg, #059669, #10B981)", color: "#FFFFFF", border: "none", fontWeight: "700", fontSize: "13.5px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
            <Check size={16} /> Approve Computation &amp; Authorize Filing
          </button>
        </div>
      ),
    },
    {
      id: "ca-step6",
      number: "06",
      time: "Final",
      title: "ITD Submission & Active Notice Shield",
      shortDesc: "Official filing completed with full year-round legal defense.",
      fullDesc:
        "Your Tax Agent files your return directly to the Income Tax Department, provides the confirmed ITR-V Ack receipt, and activates your 1-Year Notice Shield. If the department ever issues a query under Section 143(1) or 139(9), your Tax Agent handles the response.",
      tags: ["Official ITD Filing", "Notice Protect 365 Days", "Complete Peace of Mind"],
      simulatorTitle: "Official ITD Filing Confirmation & Notice Shield",
      simulatorRender: (
        <div>
          <div style={{ background: "#ECFDF5", border: "1.5px solid #10B981", borderRadius: "14px", padding: "18px", textAlign: "center", marginBottom: "14px" }}>
            <CheckCircle2 size={36} color="#059669" style={{ margin: "0 auto 8px" }} />
            <h4 style={{ fontSize: "16px", fontWeight: "800", color: "#065F46", margin: "0 0 4px" }}>
              Successfully E-Filed with ITD
            </h4>
            <div style={{ fontSize: "12px", color: "#047857" }}>
              E-Filing Acknowledgement: <strong>948201948201948</strong>
            </div>
          </div>

          <div style={{ background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: "10px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "10px" }}>
            <ShieldCheck size={20} color="#7C3AED" />
            <div style={{ fontSize: "12.5px", color: "#5B21B6" }}>
              <strong>Notice Shield Active:</strong> Your assigned Tax Agent will handle any clarification requests from CPC Bangalore.
            </div>
          </div>
        </div>
      ),
    },
  ];

  const currentSteps = activeFlow === "self" ? selfFilingSteps : hireCaSteps;
  const activeStep = currentSteps[activeStepIndex] || currentSteps[0];

  // Calculate vertical line fill percentage
  const fillPercentage = (activeStepIndex / (currentSteps.length - 1)) * 100;

  const handleFlowSwitch = (flow) => {
    setActiveFlow(flow);
    setActiveStepIndex(0);
  };

  const handleNextStep = () => {
    if (activeStepIndex < currentSteps.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  const handlePrevStep = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  // FAQs
  const hiwFaqs = [
    {
      q: "Can I switch between Self-Filing and Hiring a Tax Agent after starting?",
      a: "Yes! If you begin self-filing and realize your portfolio involves complex foreign assets or multiple capital gains schedules, you can upgrade to 'Hire a Tax Agent' with 1 click. All data and documents you have already uploaded will be securely transferred to your assigned Tax Agent.",
    },
    {
      q: "How does the Form 16 auto-upload work?",
      a: "Simply upload your PDF Form 16 (Part A & B). Our system uses advanced OCR and document parser technology to read salary structures, exemptions, and TDS figures in seconds without manual keying.",
    },
    {
      q: "What if I don't have Form 16 or am a freelancer?",
      a: "No problem at all! You can file under the Self-Filing track by entering your income directly, or select the Freelancer/Consultant tier under 'Hire a Tax Agent' where our expert helps you compute business expenses and opt for Section 44ADA presumptive taxation.",
    },
    {
      q: "How does the Tax Agent communicate with me?",
      a: "You communicate directly through our real-time in-app chat console. You can send messages, upload additional documents, and review draft computations without needing physical meetings or endless email threads.",
    },
    {
      q: "What is Notice Protection?",
      a: "Notice Protection guarantees that if you receive any inquiry or notice from the Income Tax Department (such as under Section 143(1) for defective returns or Section 139(9)), our Tax Agents will draft and file the formal legal reply on your behalf at no extra cost.",
    },
  ];

  return (
    <div className="hiw-page-root">
      {/* Global Navbar */}
      <Navbar />

      {/* Ambient background decoration */}
      <div className="hiw-ambient-bg" />

      {/* ── HERO BANNER ── */}
      <section className="hiw-hero">
        <div className="hiw-container">
          <div className="hiw-badge">
            <Sparkles size={14} /> Interactive Filing Experience
          </div>

          <h1 className="hiw-hero-title">
            How TiQTAX Works: <br />
            <span className="hiw-gradient-text">Your Step-by-Step Filing Experience</span>
          </h1>

          <p className="hiw-hero-subtitle">
            Experience our portal before you even log in. Whether you choose our lightning-fast{" "}
            <strong>3-minute Guided Self-Filing</strong> or prefer a dedicated{" "}
            <strong>Tax Agent</strong> to handle everything, follow the interactive
            vertical walkthrough below.
          </p>

          {/* ── FLOW SWITCHER PILLS ── */}
          <div className="hiw-flow-switcher-wrap">
            <div className="hiw-flow-switcher">
              <button
                onClick={() => handleFlowSwitch("self")}
                className={`hiw-flow-btn ${activeFlow === "self" ? "active" : ""}`}
              >
                <Zap size={18} />
                Flow 1: Guided Self-Filing (6 Steps)
              </button>

              <button
                onClick={() => handleFlowSwitch("ca")}
                className={`hiw-flow-btn ${activeFlow === "ca" ? "active" : ""}`}
              >
                <UserCheck size={18} />
                Flow 2: Hire a Tax Agent (6 Steps)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE STEPPER WITH SIGNATURE VERTICAL BAR ── */}
      <section style={{ paddingBottom: "48px" }}>
        <div className="hiw-container">
          <div className="hiw-stepper-grid">
            {/* Left Column: Interactive Vertical Stepper */}
            <div className="hiw-timeline-column">
              {/* Continuous Vertical Line */}
              <div className="hiw-vertical-track">
                <div
                  className="hiw-vertical-fill"
                  style={{ height: `${fillPercentage}%` }}
                />
              </div>

              {/* Step Cards List */}
              {currentSteps.map((step, idx) => {
                const isActive = activeStepIndex === idx;
                const isCompleted = activeStepIndex > idx;

                return (
                  <div
                    key={step.id}
                    onClick={() => setActiveStepIndex(idx)}
                    className={`hiw-step-card ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
                  >
                    {/* Node / Number */}
                    <div className="hiw-step-node">
                      {isCompleted ? <Check size={18} /> : step.number}
                    </div>

                    {/* Step Body */}
                    <div className="hiw-step-body">
                      <div className="hiw-step-header">
                        <h3 className="hiw-step-title">{step.title}</h3>
                        <span className="hiw-step-time">{step.time}</span>
                      </div>

                      <p className="hiw-step-desc">
                        {isActive ? step.fullDesc : step.shortDesc}
                      </p>

                      <div className="hiw-step-tags">
                        {step.tags.map((tag, tIdx) => (
                          <span key={tIdx} className="hiw-step-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Live Interactive Portal Simulator (Sticky) */}
            <div className="hiw-simulator-column">
              <div className="hiw-simulator-window">
                {/* macOS Style Window Chrome */}
                <div className="hiw-simulator-chrome">
                  <div className="hiw-window-dots">
                    <span className="hiw-dot hiw-dot-red" />
                    <span className="hiw-dot hiw-dot-yellow" />
                    <span className="hiw-dot hiw-dot-green" />
                  </div>

                  <div className="hiw-simulator-title">
                    <Laptop size={14} color="#FAA01C" />
                    <span>TiQTAX Portal v3.0 · {activeFlow === "self" ? "Self-Filing Wizard" : "Tax Agent Workspace"}</span>
                  </div>

                  <div className="hiw-simulator-live-pill">
                    <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10B981" }} />
                    LIVE PREVIEW
                  </div>
                </div>

                {/* Simulator Canvas Body */}
                <div className="hiw-simulator-body">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
                    <div>
                      <span style={{ fontSize: "11px", fontWeight: "800", color: "#F02186", textTransform: "uppercase", letterSpacing: "0.6px" }}>
                        STEP {activeStepIndex + 1} OF {currentSteps.length}
                      </span>
                      <h4 style={{ fontSize: "18px", fontWeight: "800", color: "#0E1B2E", margin: "2px 0 0" }}>
                        {activeStep.simulatorTitle}
                      </h4>
                    </div>
                    <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "600", background: "#F1F5F9", padding: "4px 10px", borderRadius: "6px" }}>
                      Est: {activeStep.time}
                    </span>
                  </div>

                  {/* Render current step's realistic mock UI */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activeFlow}-${activeStepIndex}`}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.25 }}
                      style={{ flexGrow: 1 }}
                    >
                      {activeStep.simulatorRender}
                    </motion.div>
                  </AnimatePresence>

                  {/* Next / Previous Simulator Controls */}
                  <div className="hiw-nav-stepper-controls">
                    <button
                      onClick={handlePrevStep}
                      disabled={activeStepIndex === 0}
                      className="hiw-control-btn"
                    >
                      <ArrowLeft size={14} /> Previous Step
                    </button>

                    <div style={{ fontSize: "12.5px", color: "#64748B", fontWeight: "600" }}>
                      Step {activeStepIndex + 1} / {currentSteps.length}
                    </div>

                    {activeStepIndex < currentSteps.length - 1 ? (
                      <button
                        onClick={handleNextStep}
                        className="hiw-control-btn hiw-control-btn-primary"
                      >
                        Next Step <ArrowRight size={14} />
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          navigate(activeFlow === "self" ? "/customer-portal" : "/agent/hire")
                        }
                        className="hiw-control-btn hiw-control-btn-primary"
                      >
                        Launch Flow Now <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMPARISON MATRIX: SELF FILING VS HIRE EXPERT CA ── */}
      <section style={{ padding: "48px 0 64px", backgroundColor: "#F8FAFC" }}>
        <div className="hiw-container">
          <div style={{ textAlign: "center", maxWidth: "760px", margin: "0 auto 40px" }}>
            <span style={{ fontSize: "13px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "1px", color: "#F02186" }}>
              Choosing Your Path
            </span>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "32px", fontWeight: "800", color: "#0E1B2E", margin: "10px 0" }}>
              Self-Filing vs. Hire a Tax Agent
            </h2>
            <p style={{ fontSize: "16px", color: "#64748B", lineHeight: "1.6" }}>
              Not sure which track fits your taxes? Compare side-by-side to select the ideal option.
            </p>
          </div>

          <div className="hiw-matrix-wrap">
            <table className="hiw-matrix-table">
              <thead>
                <tr>
                  <th style={{ width: "28%" }}>Feature / Aspect</th>
                  <th style={{ width: "36%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#0E1B2E" }}>
                      <Zap size={18} color="#FAA01C" />
                      Guided Self-Filing
                    </div>
                  </th>
                  <th style={{ width: "36%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#7C3AED" }}>
                      <UserCheck size={18} color="#7C3AED" />
                      Hire a Tax Agent
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Best Suited For</strong></td>
                  <td>Salaried employees, single Form 16, interest income, and first-time filers</td>
                  <td>Traders (F&amp;O/Crypto), freelancers, multiple Form 16s, foreign assets, and HNIs</td>
                </tr>
                <tr>
                  <td><strong>Time Required</strong></td>
                  <td><span style={{ color: "#059669", fontWeight: "700" }}>3 to 5 Minutes</span></td>
                  <td>Zero effort — your Tax Agent handles the entire dossier in 4-6 hours</td>
                </tr>
                <tr>
                  <td><strong>Form 16 / AIS Sync</strong></td>
                  <td>Instant 1-click OCR auto-parse</td>
                  <td>Full manual and automated cross-verification by senior Tax Agent</td>
                </tr>
                <tr>
                  <td><strong>Regime Comparison</strong></td>
                  <td>Automated side-by-side engine</td>
                  <td>Personalized regime planning &amp; advance tax advisory</td>
                </tr>
                <tr>
                  <td><strong>Communication</strong></td>
                  <td>In-app AI Tax Assistant</td>
                  <td>Direct 1-on-1 live chat with your assigned Tax Agent</td>
                </tr>
                <tr>
                  <td><strong>Notice Shield</strong></td>
                  <td>Self-guided ITD notice portal</td>
                  <td><span style={{ color: "#7C3AED", fontWeight: "700" }}>Full Tax Agent Legal Defense Included</span> for 365 days</td>
                </tr>
                <tr>
                  <td><strong>Pricing</strong></td>
                  <td><span style={{ color: "#059669", fontWeight: "700" }}>Free Basic / Affordable</span></td>
                  <td>Starts at ₹1,499 flat (All-inclusive professional service)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ON PORTAL PROCESS ── */}
      <section className="hiw-faq-section">
        <div className="hiw-container">
          <div style={{ textAlign: "center", maxWidth: "760px", margin: "0 auto 40px" }}>
            <span style={{ fontSize: "13px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "1px", color: "#F02186" }}>
              Got Questions?
            </span>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "32px", fontWeight: "800", color: "#0E1B2E", margin: "10px 0" }}>
              Frequently Asked Questions on How It Works
            </h2>
          </div>

          <div className="hiw-faq-list">
            {hiwFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className={`hiw-faq-card ${isOpen ? "open" : ""}`}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="hiw-faq-toggle"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={20}
                      color="#64748B"
                      style={{
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                        flexShrink: 0,
                      }}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="hiw-faq-content">{faq.a}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── BOTTOM HIGH IMPACT LAUNCH CTA ── */}
      <div className="hiw-container">
        <div className="hiw-launch-cta">
          <div className="hiw-launch-cta-glow" />
          <div style={{ position: "relative", zIndex: 2 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 16px",
                borderRadius: "9999px",
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                fontSize: "13px",
                fontWeight: "700",
                color: "#FAA01C",
                marginBottom: "16px",
              }}
            >
              <Sparkles size={15} /> Ready to Experience the Difference?
            </span>

            <h2
              style={{
                fontFamily: "Space Grotesk, sans-serif",
                fontSize: "clamp(28px, 3.8vw, 42px)",
                fontWeight: "800",
                margin: "0 0 16px",
                lineHeight: "1.2",
              }}
            >
              Choose Your Flow &amp; File with TiQTAX Today
            </h2>

            <p
              style={{
                fontSize: "16px",
                color: "#94A3B8",
                maxWidth: "600px",
                margin: "0 auto 32px",
                lineHeight: "1.65",
              }}
            >
              Join over 5,00,000+ satisfied taxpayers who file in minutes with maximum tax refunds
              and 100% data security.
            </p>

            <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "16px" }}>
              <button
                onClick={() => navigate("/customer-portal")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "14px 28px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #FAA01C 0%, #F02186 52%, #A600B8 100%)",
                  color: "#FFFFFF",
                  fontWeight: "700",
                  fontSize: "15px",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 8px 24px rgba(240, 33, 134, 0.3)",
                }}
              >
                <Zap size={18} /> Start Free Self-Filing
              </button>

              <Link
                to="/agent/hire"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "14px 28px",
                  borderRadius: "10px",
                  backgroundColor: "rgba(255, 255, 255, 0.12)",
                  color: "#FFFFFF",
                  fontWeight: "700",
                  fontSize: "15px",
                  textDecoration: "none",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  backdropFilter: "blur(6px)",
                }}
              >
                <UserCheck size={18} color="#FAA01C" /> Hire Dedicated Tax Agent
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}

