import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  CreditCard,
  Plane,
  Coins,
  TrendingUp,
  ShieldCheck,
  Building2,
  Scale,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  Sparkles,
  Calculator,
  UserCheck,
  Clock,
  Award,
  Zap,
  Lock,
  Download,
  Receipt,
  FileCheck2,
  Compass,
  ArrowUpRight,
  Info
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./IncomeTaxReturn.css";

export default function IncomeTaxReturn() {
  const navigate = useNavigate();
  const [activeBenefitCategory, setActiveBenefitCategory] = useState("all");
  const [openFaq, setOpenFaq] = useState(null);
  const [selectedFormTab, setSelectedFormTab] = useState("itr1");

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Comprehensive Benefits Data
  const benefits = [
    {
      id: "loans",
      category: "finance",
      icon: CreditCard,
      iconBg: "#EEF2FF",
      iconColor: "#4F46E5",
      title: "Hassle-Free & High-Value Loan Approvals",
      tag: "Crucial for Banks",
      description:
        "Whether you are applying for a Home Loan, Vehicle Loan, or Business Expansion Credit, commercial banks (SBI, HDFC, ICICI, etc.) demand the last 2 to 3 Assessment Years of your Income Tax Return Acknowledgement (ITR-V).",
      highlight:
        "Filing ITR establishes consistent debt-servicing capability, enabling lower interest rates and faster loan sanctions.",
    },
    {
      id: "visa",
      category: "lifestyle",
      icon: Plane,
      iconBg: "#FEF3C7",
      iconColor: "#D97706",
      title: "Seamless Visa & Immigration Processing",
      tag: "Foreign Travel",
      description:
        "Consulates and foreign embassies for the United States, United Kingdom, Schengen Area, Canada, and Australia closely scrutinize prior ITRs as legal proof of financial solvency and strong ties to India.",
      highlight:
        "Clean, regular ITR filings demonstrate you have reliable earnings in India and drastically reduce visa rejection risks.",
    },
    {
      id: "refunds",
      category: "tax",
      icon: Coins,
      iconBg: "#ECFDF5",
      iconColor: "#059669",
      title: "Claim Eligible Tax & TDS Refunds With Interest",
      tag: "Money Back",
      description:
        "Employers, banks (on Fixed Deposits), or clients often deduct higher TDS/TCS than your final net tax liability. Submitting an ITR is the ONLY legal mechanism to receive this excess refund credited directly to your bank account.",
      highlight:
        "Under Section 244A, the Income Tax Department pays you 0.5% interest per month on delayed refunds.",
    },
    {
      id: "carryforward",
      category: "finance",
      icon: TrendingUp,
      iconBg: "#FDF2F8",
      iconColor: "#DB2777",
      title: "Carry Forward Losses to Offset Future Taxes",
      tag: "Investors & Traders",
      description:
        "Incurred short-term or long-term capital losses in equity, mutual funds, or F&O/Crypto trading? Under Sections 70 to 74, filing your return before the July 31 due date allows you to carry forward losses for up to 8 successive years.",
      highlight:
        "These carried-forward losses can offset future capital gains, saving you thousands of rupees in subsequent tax years.",
    },
    {
      id: "insurance",
      category: "lifestyle",
      icon: ShieldCheck,
      iconBg: "#F0FDF4",
      iconColor: "#16A34A",
      title: "High-Cover Term Life Insurance Eligibility",
      tag: "Family Security",
      description:
        "Leading life insurance underwriters mandate audited or submitted ITRs before approving high-cover term plans exceeding ₹50 Lakhs to ₹2 Crores to substantiate your Human Life Value (HLV).",
      highlight:
        "Without verified ITRs, insurers cap coverage or decline claims during crucial family emergencies.",
    },
    {
      id: "penalties",
      category: "legal",
      icon: AlertTriangle,
      iconBg: "#FFF1F2",
      iconColor: "#E11D48",
      title: "Shield Against Penalties, Interest & Scrutiny Notices",
      tag: "Legal Safety",
      description:
        "Filing on time protects you from mandatory late fees of up to ₹5,000 under Section 234F, mounting 1% monthly penal interest under Sections 234A/B, and automatic algorithmic notices from the AIS/TIS intelligence grid.",
      highlight:
        "Timely compliance guarantees zero unnecessary litigations and absolute peace of mind.",
    },
    {
      id: "government",
      category: "legal",
      icon: Scale,
      iconBg: "#F5F3FF",
      iconColor: "#7C3AED",
      title: "Statutory & Government-Recognized Proof of Income",
      tag: "Legal Proof",
      description:
        "The ITR acknowledgement is universally recognized as authentic evidence of total personal income by Indian courts, municipal authorities, registrar offices, and compensation tribunals in motor accident claims.",
      highlight:
        "More authoritative and indisputable than employer salary slips or private bank statements.",
    },
    {
      id: "business",
      category: "finance",
      icon: Building2,
      iconBg: "#FFFBEB",
      iconColor: "#B45309",
      title: "Startup Funding, GeM Tenders & Business Expansion",
      tag: "Enterprise Growth",
      description:
        "Applying for government e-Marketplace (GeM) tenders, enterprise vendor empanelment, venture capital, or angel investment? Audited and regular ITR filings establish corporate transparency and institutional credibility.",
      highlight:
        "Required documentation for MSME certifications, corporate credit cards, and startup subsidies.",
    },
  ];

  const filteredBenefits =
    activeBenefitCategory === "all"
      ? benefits
      : benefits.filter((b) => b.category === activeBenefitCategory);

  // Forms breakdown
  const formGuides = {
    itr1: {
      code: "ITR-1 (SAHAJ)",
      subtitle: "For Salaried Individuals & Pensioners",
      eligibility: "Resident individuals having total income up to ₹50 Lakhs.",
      includes: [
        "Income from Salary or Pension",
        "Income from One House Property (excluding brought forward losses)",
        "Income from Other Sources (Bank Interest, Dividends, etc.)",
        "Agricultural income up to ₹5,000",
      ],
      notEligible:
        "Directors in a company, individuals holding unlisted shares, or with capital gains and business profits.",
    },
    itr2: {
      code: "ITR-2",
      subtitle: "For Individuals & HUFs With Capital Gains",
      eligibility: "Individuals & HUFs not having income from business or profession.",
      includes: [
        "Capital gains from Stocks, Mutual Funds, Crypto & Real Estate",
        "Income from more than one House Property",
        "Foreign Assets or Foreign Income",
        "Agricultural income exceeding ₹5,000",
        "Directorship in Indian or foreign companies",
      ],
      notEligible:
        "Individuals with proprietary business or freelance professional income under Section 44AD/ADA.",
    },
    itr3: {
      code: "ITR-3",
      subtitle: "For Business Owners, Freelancers & Partners",
      eligibility: "Individuals & HUFs having income under 'Profits and Gains of Business or Profession'.",
      includes: [
        "Proprietary businesses maintaining balance sheets and P&L",
        "Freelancers & Consultants not choosing presumptive scheme",
        "Intraday traders and Futures & Options (F&O) investors",
        "Partners in a Partnership Firm",
      ],
      notEligible:
        "Companies, LLPs, or trusts (who file ITR-5, 6, or 7).",
    },
    itr4: {
      code: "ITR-4 (SUGAM)",
      subtitle: "For Small Businesses & Presumptive Taxpayers",
      eligibility: "Resident Individuals, HUFs & Partnership Firms opting for Presumptive Taxation.",
      includes: [
        "Small businesses under Section 44AD (turnover up to ₹2-3 Crores)",
        "Specified professionals under Section 44ADA (gross receipts up to ₹50-75 Lakhs)",
        "Goods carriage transporters under Section 44AE",
        "Total income up to ₹50 Lakhs",
      ],
      notEligible:
        "Individuals with capital gains, foreign assets, or speculative trading.",
    },
  };

  // FAQ data
  const faqs = [
    {
      q: "What is an Income Tax Return (ITR)?",
      a: "An Income Tax Return (ITR) is a formal declaration submitted to the Income Tax Department of India detailing an individual or entity's gross total income, eligible deductions, tax exemptions, and taxes paid (TDS/Advance Tax) during a financial year. It calculates whether you owe balance taxes or are entitled to a refund.",
    },
    {
      q: "Is it beneficial to file an ITR if my income is below the taxable limit?",
      a: "Yes, absolutely! Even with zero tax liability (income under ₹3 Lakhs), filing a 'Nil Return' establishes official proof of income, allows you to claim back any TDS deducted by banks, facilitates effortless loan and credit card approvals, and ensures seamless visa applications for international travel.",
    },
    {
      q: "What is the consequence of missing the ITR filing due date (July 31)?",
      a: "Missing the July 31 deadline attracts a mandatory late fee of up to ₹5,000 under Section 234F (₹1,000 if total income is below ₹5 Lakhs), 1% per month penal interest under Section 234A on unpaid taxes, and disqualifies you from carrying forward stock or trading losses to subsequent years.",
    },
    {
      q: "How fast will I get my Income Tax refund with TiQTAX?",
      a: "With TiQTAX's direct API integration with the Centralized Processing Center (CPC 3.0), verified returns are processed within 48 to 72 hours. Your approved refund is deposited directly into your pre-validated bank account via safe ECS/NEFT.",
    },
    {
      q: "What is the difference between Assessment Year (AY) and Financial Year (FY)?",
      a: "Financial Year (FY) is the 12-month period from April 1 to March 31 in which you earn your income. Assessment Year (AY) is the immediately succeeding year in which your income is evaluated and taxes are filed. For example, income earned during FY 2025-26 is assessed and filed in AY 2026-27.",
    },
    {
      q: "Can I revise my Income Tax Return if I made an error or forgot a deduction?",
      a: "Yes. Under Section 139(5), you can file a Revised Return before December 31 of the Assessment Year or before the completion of the assessment, whichever is earlier. TiQTAX provides 1-click revision support for all registered filers.",
    },
  ];

  return (
    <div className="itr-page-root">
      {/* Global Navbar */}
      <Navbar />

      {/* Ambient background decoration */}
      <div className="itr-ambient-bg" />

      {/* ── Top Announcement / Live Season Strip ── */}
      <div
        style={{
          background: "linear-gradient(90deg, #0E1B2E 0%, #1E293B 100%)",
          color: "#FFFFFF",
          padding: "10px 16px",
          textAlign: "center",
          fontSize: "13px",
          fontWeight: "500",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Sparkles size={14} color="#FAA01C" />
          <strong>AY 2026-27 (FY 2025-26) Filing Season Is Active:</strong> Enhanced ₹75,000 Standard
          Deduction &amp; ₹7.75 Lakhs Zero-Tax Rebate under New Tax Regime.
          <Link
            to="/customer-portal"
            style={{
              color: "#FAA01C",
              fontWeight: "700",
              textDecoration: "none",
              marginLeft: "6px",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            File Now <ArrowRight size={13} />
          </Link>
        </span>
      </div>

      {/* ── HERO SECTION ── */}
      <section className="itr-hero-section">
        <div className="itr-container">
          <div className="itr-hero-grid">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="itr-badge itr-badge-gradient">
                <Sparkles size={14} /> Official Tax Guide &amp; Benefits Portal
              </div>

              <h1 className="itr-hero-title">
                Income Tax Return <br />
                <span className="itr-gradient-text">(ITR) Filing &amp; Benefits</span>
              </h1>

              <p className="itr-hero-desc">
                Filing your Income Tax Return is not just a statutory mandate—it is your most
                valuable <strong>financial passport</strong>. From guaranteed loan sanctions and
                seamless international visas to recovering excess TDS refunds and shielding
                yourself from scrutiny notices, explore why every earner should file.
              </p>

              {/* Action Buttons */}
              <div className="itr-cta-row">
                <button
                  onClick={() => navigate("/customer-portal")}
                  className="itr-btn-primary"
                >
                  <Zap size={18} />
                  Self-File ITR in 3 Mins
                </button>

                <Link to="/agent/hire" className="itr-btn-secondary">
                  <UserCheck size={18} color="#7C3AED" />
                  Hire a Chartered Accountant
                </Link>

                <a
                  href="#itr-benefits"
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#64748B",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    marginLeft: "4px",
                  }}
                >
                  Explore 8 Key Benefits ↓
                </a>
              </div>

              {/* Trust Features */}
              <div className="itr-hero-trust-bar">
                <div className="itr-trust-item">
                  <ShieldCheck size={16} color="#059669" />
                  <span>Authorized ERI Intermediary</span>
                </div>
                <div className="itr-trust-item">
                  <Lock size={16} color="#4F46E5" />
                  <span>256-Bit Bank-Grade Encryption</span>
                </div>
                <div className="itr-trust-item">
                  <Award size={16} color="#FAA01C" />
                  <span>Dual CA Verification</span>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              <div className="itr-hero-visual-card">
                <img
                  src="/smart_tax_dashboard_fresh.jpg"
                  alt="TiQTAX Smart Filing Dashboard"
                  className="itr-hero-visual-img"
                />

                {/* Floating Micro Cards */}
                <div className="itr-floating-badge itr-floating-badge-top">
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      backgroundColor: "#ECFDF5",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Coins size={18} color="#059669" />
                  </div>
                  <div>
                    <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "600" }}>
                      TDS Refund Credited
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: "800", color: "#0E1B2E" }}>
                      ₹38,240 <span style={{ color: "#059669", fontSize: "12px" }}>✓ Received</span>
                    </div>
                  </div>
                </div>

                <div className="itr-floating-badge itr-floating-badge-bottom">
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      backgroundColor: "#EEF2FF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ShieldCheck size={18} color="#4F46E5" />
                  </div>
                  <div>
                    <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "600" }}>
                      ITR-V Acknowledgement
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: "800", color: "#0E1B2E" }}>
                      Verified in 24 Hrs
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* ── METRICS RIBBON ── */}
          <div className="itr-metrics-strip">
            <div className="itr-metric-item">
              <div className="itr-metric-value">₹7,75,000</div>
              <div className="itr-metric-label">Tax-Free Income (New Regime AY 26-27)</div>
            </div>
            <div className="itr-metric-item">
              <div className="itr-metric-value">48 Hours</div>
              <div className="itr-metric-label">Fastest CPC 3.0 Refund Processing</div>
            </div>
            <div className="itr-metric-item">
              <div className="itr-metric-value">8 Years</div>
              <div className="itr-metric-label">Capital &amp; Trading Loss Carry Forward</div>
            </div>
            <div className="itr-metric-item">
              <div className="itr-metric-value">100% Free</div>
              <div className="itr-metric-label">Form 16 Parser &amp; AIS Auto-Reconciliation</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 1: WHAT IS AN INCOME TAX RETURN? ── */}
      <section style={{ padding: "32px 0 64px" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Understanding the Legal Framework</span>
            <h2 className="itr-section-title">What is an Income Tax Return (ITR)?</h2>
            <p className="itr-section-desc">
              Prescribed under <strong>Section 139 of the Income-tax Act, 1961</strong>, an Income
              Tax Return is a formal financial dossier you submit to the Income Tax Department.
              It details all sources of your earnings, eligible exemptions, taxes already deducted,
              and your net balance.
            </p>
          </div>

          <div className="itr-visual-feature">
            <div className="itr-split-grid">
              <div>
                <span className="itr-badge itr-badge-purple" style={{ marginBottom: "16px" }}>
                  <FileText size={14} /> 3 Pillars of Your Annual Return
                </span>
                <h3 style={{ fontSize: "24px", fontWeight: "800", color: "#0E1B2E", margin: "12px 0 16px" }}>
                  How the Indian Tax System Computes Your Liability
                </h3>
                <p style={{ fontSize: "15px", color: "#475569", lineHeight: "1.7" }}>
                  Whether you are an individual employee, freelancer, trader, or company director,
                  the law categorizes your revenues into five distinct heads:
                </p>

                <ul className="itr-checklist">
                  <li className="itr-checklist-item">
                    <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <span>
                      <strong>1. Income from Salary &amp; House Property:</strong> Basic pay, allowances,
                      HRA, and rental earnings or home loan interest deductions.
                    </span>
                  </li>
                  <li className="itr-checklist-item">
                    <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <span>
                      <strong>2. Profits &amp; Gains of Business or Profession:</strong> Revenue from
                      consultancy, proprietary trade, freelancing, or presumptive taxation (44AD/ADA).
                    </span>
                  </li>
                  <li className="itr-checklist-item">
                    <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <span>
                      <strong>3. Capital Gains &amp; Other Sources:</strong> Short/long term profits on
                      mutual funds, equities, crypto assets, savings interest, and dividends.
                    </span>
                  </li>
                </ul>

                <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
                  <button
                    onClick={() => navigate("/customer-portal")}
                    className="itr-btn-primary"
                    style={{ padding: "10px 20px", fontSize: "14px" }}
                  >
                    Start Filing Your ITR <ArrowRight size={15} />
                  </button>
                  <a
                    href="#itr-forms"
                    style={{
                      padding: "10px 18px",
                      borderRadius: "8px",
                      border: "1px solid #CBD5E1",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#334155",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    Which Form Do I Need?
                  </a>
                </div>
              </div>

              {/* Feature Graphic */}
              <div className="itr-feature-img-wrapper">
                <img
                  src="/tiqtax_features_flow.jpg"
                  alt="TiQTAX Automated Flow"
                  className="itr-feature-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: 8 COMPREHENSIVE BENEFITS OF FILING ITR ── */}
      <section id="itr-benefits" style={{ padding: "32px 0 64px", backgroundColor: "#FAFCFF" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Unmatched Financial Advantages</span>
            <h2 className="itr-section-title">8 Key Benefits of Filing an Income Tax Return</h2>
            <p className="itr-section-desc">
              Even if your income falls below the non-taxable threshold, filing an ITR creates an
              unbreakable financial footprint that unlocks opportunities across your life.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="itr-filter-bar">
            <button
              onClick={() => setActiveBenefitCategory("all")}
              className={`itr-filter-btn ${activeBenefitCategory === "all" ? "active" : ""}`}
            >
              🌟 All Benefits (8)
            </button>
            <button
              onClick={() => setActiveBenefitCategory("finance")}
              className={`itr-filter-btn ${activeBenefitCategory === "finance" ? "active" : ""}`}
            >
              💳 Loans &amp; Growth
            </button>
            <button
              onClick={() => setActiveBenefitCategory("tax")}
              className={`itr-filter-btn ${activeBenefitCategory === "tax" ? "active" : ""}`}
            >
              💰 Refunds &amp; Deductions
            </button>
            <button
              onClick={() => setActiveBenefitCategory("lifestyle")}
              className={`itr-filter-btn ${activeBenefitCategory === "lifestyle" ? "active" : ""}`}
            >
              ✈️ Visas &amp; Life Insurance
            </button>
            <button
              onClick={() => setActiveBenefitCategory("legal")}
              className={`itr-filter-btn ${activeBenefitCategory === "legal" ? "active" : ""}`}
            >
              🛡️ Notice Shield &amp; Legal
            </button>
          </div>

          {/* Benefit Cards Grid */}
          <div className="itr-benefits-grid">
            {filteredBenefits.map((item) => {
              const IconComp = item.icon;
              return (
                <div key={item.id} className="itr-benefit-card">
                  <div className="itr-benefit-header">
                    <div
                      className="itr-benefit-icon-box"
                      style={{ backgroundColor: item.iconBg }}
                    >
                      <IconComp size={24} color={item.iconColor} />
                    </div>
                    <span className="itr-benefit-tag">{item.tag}</span>
                  </div>

                  <h3 className="itr-benefit-title">{item.title}</h3>
                  <p className="itr-benefit-desc">{item.description}</p>

                  <div className="itr-benefit-highlight">
                    💡 <strong>Advantage:</strong> {item.highlight}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Spotlight Banner with Chartered Accountant Image ── */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "20px",
              border: "1.5px solid #E2E8F0",
              overflow: "hidden",
              boxShadow: "0 14px 34px -10px rgba(0, 0, 0, 0.08)",
            }}
          >
            <div className="itr-split-grid" style={{ gap: 0 }}>
              <div style={{ padding: "44px" }}>
                <span className="itr-badge itr-badge-green" style={{ marginBottom: "14px" }}>
                  <ShieldCheck size={14} /> Certified Tax Practitioner Guarantee
                </span>
                <h3
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0E1B2E",
                    lineHeight: "1.25",
                    margin: "12px 0 16px",
                  }}
                >
                  Maximize Every Rupee of Eligible Deductions
                </h3>
                <p style={{ fontSize: "15px", color: "#475569", lineHeight: "1.7", marginBottom: "20px" }}>
                  Did you know that over 42% of Indian taxpayers overpay their taxes simply because
                  they miss allowable deductions under Chapter VI-A (80C, 80D, 80G, 80CCD)?
                  TiQTAX pairs smart algorithms with verified Chartered Accountants to review every
                  single filing.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "26px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#334155" }}>
                    <CheckCircle2 size={16} color="#059669" />
                    <strong>Automatic 26AS &amp; AIS Cross-Matching:</strong> Zero mismatch between tax deposited &amp; claimed.
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#334155" }}>
                    <CheckCircle2 size={16} color="#059669" />
                    <strong>100% Notice Protection:</strong> Complete assistance in responding to compliance queries.
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#334155" }}>
                    <CheckCircle2 size={16} color="#059669" />
                    <strong>Instant ITR-V Ack Receipt:</strong> Download valid PDF confirmation in seconds.
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
                  <Link to="/agent/hire" className="itr-btn-primary" style={{ padding: "12px 22px" }}>
                    Book a CA Review Call <ArrowRight size={15} />
                  </Link>
                  <Link
                    to="/customer-portal"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "12px 20px",
                      borderRadius: "10px",
                      backgroundColor: "#F1F5F9",
                      color: "#0E1B2E",
                      textDecoration: "none",
                      fontWeight: "700",
                      fontSize: "14px",
                    }}
                  >
                    File Self Now
                  </Link>
                </div>
              </div>

              {/* Consultation Image */}
              <div style={{ height: "100%", minHeight: "360px", position: "relative" }}>
                <img
                  src="/ca_expert_consultation_fresh.jpg"
                  alt="CA Expert Tax Consultation"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: WHO IS MANDATED TO FILE ITR? ── */}
      <section style={{ padding: "64px 0" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Statutory Thresholds</span>
            <h2 className="itr-section-title">Who is Legally Required to File ITR?</h2>
            <p className="itr-section-desc">
              Under Indian Income Tax Law, filing is compulsory if your gross total income exceeds
              the basic exemption limits, or if you satisfy any of the seventh proviso conditions.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "20px",
              marginBottom: "40px",
            }}
          >
            {/* Condition 1 */}
            <div
              style={{
                background: "#FFFFFF",
                padding: "24px",
                borderRadius: "14px",
                border: "1px solid #E2E8F0",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: "#EFF6FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                }}
              >
                <Scale size={20} color="#2563EB" />
              </div>
              <h4 style={{ fontSize: "17px", fontWeight: "700", color: "#0E1B2E", marginBottom: "8px" }}>
                Basic Exemption Limit
              </h4>
              <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                Compulsory if your gross total income before any Chapter VI-A deductions exceeds{" "}
                <strong>₹3,00,000</strong> (New Regime) or <strong>₹2,50,000</strong> (Old Regime).
              </p>
            </div>

            {/* Condition 2 */}
            <div
              style={{
                background: "#FFFFFF",
                padding: "24px",
                borderRadius: "14px",
                border: "1px solid #E2E8F0",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: "#FEF3C7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                }}
              >
                <Plane size={20} color="#D97706" />
              </div>
              <h4 style={{ fontSize: "17px", fontWeight: "700", color: "#0E1B2E", marginBottom: "8px" }}>
                Foreign Travel Spends
              </h4>
              <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                Filing is mandatory if you have spent more than <strong>₹2,00,000</strong> for
                travel to a foreign country for yourself or any other person.
              </p>
            </div>

            {/* Condition 3 */}
            <div
              style={{
                background: "#FFFFFF",
                padding: "24px",
                borderRadius: "14px",
                border: "1px solid #E2E8F0",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: "#ECFDF5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                }}
              >
                <Receipt size={20} color="#059669" />
              </div>
              <h4 style={{ fontSize: "17px", fontWeight: "700", color: "#0E1B2E", marginBottom: "8px" }}>
                Electricity Consumption
              </h4>
              <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                Mandatory if your cumulative electricity consumption expenditure exceeds{" "}
                <strong>₹1,00,000</strong> during the previous financial year.
              </p>
            </div>

            {/* Condition 4 */}
            <div
              style={{
                background: "#FFFFFF",
                padding: "24px",
                borderRadius: "14px",
                border: "1px solid #E2E8F0",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: "#FDF2F8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                }}
              >
                <CreditCard size={20} color="#DB2777" />
              </div>
              <h4 style={{ fontSize: "17px", fontWeight: "700", color: "#0E1B2E", marginBottom: "8px" }}>
                TDS / TCS Exceeding Limits
              </h4>
              <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                Mandatory if total TDS/TCS deducted exceeds <strong>₹25,000</strong> (or{" "}
                <strong>₹50,000</strong> for resident senior citizens).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: WHICH ITR FORM SHOULD YOU FILE? ── */}
      <section id="itr-forms" style={{ padding: "64px 0", backgroundColor: "#F8FAFC" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Form Selection Guide</span>
            <h2 className="itr-section-title">Which ITR Form Fits Your Income?</h2>
            <p className="itr-section-desc">
              Filing the wrong ITR form leads to a 'Defective Return Notice' under Section 139(9).
              Here is your quick roadmap to choosing the right form:
            </p>
          </div>

          {/* Form Tabs */}
          <div className="itr-filter-bar">
            {["itr1", "itr2", "itr3", "itr4"].map((key) => (
              <button
                key={key}
                onClick={() => setSelectedFormTab(key)}
                className={`itr-filter-btn ${selectedFormTab === key ? "active" : ""}`}
                style={{ textTransform: "uppercase" }}
              >
                {formGuides[key].code.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Active Form Card Highlight */}
          <div
            style={{
              maxWidth: "880px",
              margin: "0 auto",
              background: "#FFFFFF",
              border: "1.5px solid #CBD5E1",
              borderRadius: "18px",
              padding: "36px",
              boxShadow: "0 12px 30px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
              <div>
                <span className="itr-badge itr-badge-gradient" style={{ marginBottom: "8px" }}>
                  {formGuides[selectedFormTab].code}
                </span>
                <h3 style={{ fontSize: "24px", fontWeight: "800", color: "#0E1B2E", margin: "4px 0" }}>
                  {formGuides[selectedFormTab].subtitle}
                </h3>
              </div>
              <button
                onClick={() => navigate("/customer-portal")}
                className="itr-btn-primary"
                style={{ padding: "9px 18px", fontSize: "13.5px" }}
              >
                File This Form Now →
              </button>
            </div>

            <div style={{ background: "#F8FAFC", padding: "14px 18px", borderRadius: "10px", marginBottom: "20px", fontSize: "14.5px", color: "#334155" }}>
              <strong>Eligibility:</strong> {formGuides[selectedFormTab].eligibility}
            </div>

            <h4 style={{ fontSize: "15px", fontWeight: "700", color: "#0E1B2E", marginBottom: "12px" }}>
              What Is Covered Under This Form:
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {formGuides[selectedFormTab].includes.map((item, idx) => (
                <li key={idx} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#475569" }}>
                  <CheckCircle2 size={16} color="#059669" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: "16px", fontSize: "13px", color: "#EF4444" }}>
              <strong>⚠️ When Not to Use:</strong> {formGuides[selectedFormTab].notEligible}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 5: NEW VS OLD TAX REGIME COMPARISON (AY 2026-27) ── */}
      <section style={{ padding: "64px 0" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Tax Optimization Strategy</span>
            <h2 className="itr-section-title">New vs Old Tax Regime (AY 2026-27)</h2>
            <p className="itr-section-desc">
              The New Tax Regime is the default regime for Assessment Year 2026-27. Let's compare
              key differences so you save the highest legal tax.
            </p>
          </div>

          <div className="itr-regime-table-wrapper">
            <table className="itr-regime-table">
              <thead>
                <tr>
                  <th>Feature / Parameters</th>
                  <th>New Tax Regime (Default)</th>
                  <th>Old Tax Regime (Optional)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Standard Deduction</strong></td>
                  <td><span style={{ color: "#059669", fontWeight: "700" }}>₹75,000</span> (Enhanced in Budget)</td>
                  <td>₹50,000</td>
                </tr>
                <tr>
                  <td><strong>Rebate under Section 87A</strong></td>
                  <td><span style={{ color: "#059669", fontWeight: "700" }}>Zero Tax up to ₹7,75,000</span></td>
                  <td>Zero Tax up to ₹5,00,000</td>
                </tr>
                <tr>
                  <td><strong>Tax Slab Rates</strong></td>
                  <td>Lower concessional slab rates (0% to 30%)</td>
                  <td>Steeper rates (0%, 5%, 20%, 30%)</td>
                </tr>
                <tr>
                  <td><strong>Section 80C (PPF, ELSS, EPF, LIC)</strong></td>
                  <td><span style={{ color: "#EF4444" }}>Not Allowed</span></td>
                  <td>Allowed up to ₹1,50,000</td>
                </tr>
                <tr>
                  <td><strong>Section 80D (Health Insurance)</strong></td>
                  <td><span style={{ color: "#EF4444" }}>Not Allowed</span></td>
                  <td>Allowed up to ₹25,000 - ₹1,00,000</td>
                </tr>
                <tr>
                  <td><strong>House Rent Allowance (HRA)</strong></td>
                  <td><span style={{ color: "#EF4444" }}>Not Allowed</span></td>
                  <td>Exempt under Section 10(13A)</td>
                </tr>
                <tr>
                  <td><strong>Home Loan Interest (Self-Occupied)</strong></td>
                  <td><span style={{ color: "#EF4444" }}>Not Allowed</span></td>
                  <td>Deduction up to ₹2,00,000 u/s 24(b)</td>
                </tr>
                <tr>
                  <td><strong>Best Suited For</strong></td>
                  <td>Taxpayers with deductions below ₹3.75 Lakhs</td>
                  <td>Home loan borrowers &amp; aggressive savers</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Quick Calculator Callout */}
          <div
            style={{
              backgroundColor: "#EEF2FF",
              borderRadius: "16px",
              padding: "24px 32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px",
              border: "1px solid #C7D2FE",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  backgroundColor: "#4F46E5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                }}
              >
                <Calculator size={24} />
              </div>
              <div>
                <h4 style={{ fontSize: "17px", fontWeight: "700", color: "#0E1B2E", margin: 0 }}>
                  Unsure which regime saves you more money?
                </h4>
                <p style={{ fontSize: "14px", color: "#475569", margin: "4px 0 0" }}>
                  Our AI Tax Engine automatically simulates both regimes side-by-side with zero manual math.
                </p>
              </div>
            </div>
            <a
              href="/#calculator-section"
              className="itr-btn-primary"
              style={{ padding: "10px 22px", fontSize: "14px" }}
            >
              Try Tax Calculator →
            </a>
          </div>
        </div>
      </section>

      {/* ── SECTION 6: DOCUMENTS CHECKLIST ── */}
      <section style={{ padding: "64px 0", backgroundColor: "#F8FAFC" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Get Ready in Minutes</span>
            <h2 className="itr-section-title">Documents Checklist for ITR Filing</h2>
            <p className="itr-section-desc">
              Have these documents handy. If you don't have them all, TiQTAX can directly auto-fetch
              your records using your PAN!
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "20px",
            }}
          >
            {/* Box 1 */}
            <div style={{ background: "#FFFFFF", padding: "24px", borderRadius: "14px", border: "1px solid #E2E8F0" }}>
              <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#0E1B2E", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <FileCheck2 size={18} color="#059669" /> Salary &amp; Tax Deductions
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", color: "#475569" }}>
                <li>• Form 16 (Part A and Part B)</li>
                <li>• Form 16A (TDS from banks/clients)</li>
                <li>• Monthly Salary Slips (if job switch)</li>
              </ul>
            </div>

            {/* Box 2 */}
            <div style={{ background: "#FFFFFF", padding: "24px", borderRadius: "14px", border: "1px solid #E2E8F0" }}>
              <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#0E1B2E", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Receipt size={18} color="#2563EB" /> ITD Tax Credit Ledgers
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", color: "#475569" }}>
                <li>• Annual Information Statement (AIS)</li>
                <li>• Taxpayer Information Summary (TIS)</li>
                <li>• Form 26AS Tax Credit Statement</li>
              </ul>
            </div>

            {/* Box 3 */}
            <div style={{ background: "#FFFFFF", padding: "24px", borderRadius: "14px", border: "1px solid #E2E8F0" }}>
              <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#0E1B2E", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Coins size={18} color="#D97706" /> Banking &amp; Investments
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", color: "#475569" }}>
                <li>• Bank Account Statements (all savings)</li>
                <li>• Fixed Deposit Interest Certificates</li>
                <li>• Capital Gains P&amp;L Statements</li>
              </ul>
            </div>

            {/* Box 4 */}
            <div style={{ background: "#FFFFFF", padding: "24px", borderRadius: "14px", border: "1px solid #E2E8F0" }}>
              <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#0E1B2E", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={18} color="#7C3AED" /> Identity &amp; Linkages
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", color: "#475569" }}>
                <li>• PAN Card Number</li>
                <li>• Aadhaar Card (Must be PAN-linked)</li>
                <li>• Aadhaar-linked mobile for e-verify OTP</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 7: FREQUENTLY ASKED QUESTIONS (FAQ) ── */}
      <section style={{ padding: "64px 0" }}>
        <div className="itr-container">
          <div className="itr-section-header">
            <span className="itr-section-subtitle">Common Inquiries</span>
            <h2 className="itr-section-title">Frequently Asked Questions on ITR</h2>
            <p className="itr-section-desc">
              Have doubts about filing deadlines, revisions, or zero-tax returns? Here are the
              expert answers.
            </p>
          </div>

          <div className="itr-faq-wrapper">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index} className={`itr-faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    onClick={() => toggleFaq(index)}
                    className="itr-faq-question"
                    aria-expanded={isOpen}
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
                        <div className="itr-faq-answer">{faq.a}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── BOTTOM HIGH IMPACT CALL TO ACTION ── */}
      <div className="itr-container">
        <div className="itr-bottom-cta">
          <div className="itr-bottom-cta-decor" />
          <div style={{ position: "relative", zIndex: 2 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "9999px",
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                fontSize: "13px",
                fontWeight: "700",
                color: "#FAA01C",
                marginBottom: "18px",
              }}
            >
              <Zap size={15} /> 100% Paperless &amp; Seamless E-filing
            </span>

            <h2
              style={{
                fontFamily: "Space Grotesk, sans-serif",
                fontSize: "clamp(28px, 4vw, 42px)",
                fontWeight: "800",
                margin: "0 0 16px",
                lineHeight: "1.2",
              }}
            >
              Claim Your Benefits &amp; File Your ITR with TiQTAX
            </h2>

            <p
              style={{
                fontSize: "16px",
                color: "#94A3B8",
                maxWidth: "640px",
                margin: "0 auto 32px",
                lineHeight: "1.65",
              }}
            >
              Join thousands of smart professionals, traders, and entrepreneurs who trust TiQTAX for
              maximum refunds, zero penalties, and 100% accuracy.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "16px",
              }}
            >
              <button
                onClick={() => navigate("/customer-portal")}
                className="itr-btn-primary"
                style={{ padding: "14px 32px", fontSize: "16px" }}
              >
                Self-File My Return (Form 16) <ArrowRight size={18} />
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
                  transition: "all 0.2s ease",
                }}
              >
                <UserCheck size={18} color="#FAA01C" /> Hire Dedicated CA Expert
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

