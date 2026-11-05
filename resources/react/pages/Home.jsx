import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Sparkles,
  Lock,
  Calculator,
  Building2,
  Globe,
  TrendingUp,
  Briefcase,
  Code2,
  Landmark,
  CheckCircle2,
  ChevronDown,
  Bot,
  ScanLine,
  Scale,
  FileCheck2,
  BadgeCheck,
  Headset,
  Coins,
  UserCheck,
  FileText,
  HelpCircle,
  Container,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TaxCalculatorWidget from "../components/TaxCalculatorWidget";
import "./Home.css";

const EASE = [0.22, 1, 0.36, 1];

/* ─────────────────────────── Reusable motion primitives ─────────────────────────── */

/** Blur-in reveal that plays once when the element enters the viewport. */
function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** 3D tilt with a cursor-following spotlight. */
function TiltCard({ children, className = "", max = 7 }) {
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotX = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 180, damping: 18 });
  const rotY = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 180, damping: 18 });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    px.set(x);
    py.set(y);
    ref.current.style.setProperty("--mx", `${x * 100}%`);
    ref.current.style.setProperty("--my", `${y * 100}%`);
  };

  return (
    <motion.div
      ref={ref}
      className={`ai-spot ai-tilt ${className}`}
      style={{ rotateX: rotX, rotateY: rotY }}
      onMouseMove={onMove}
      onMouseLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Button that drifts toward the cursor. */
function Magnetic({ children, className = "", onClick, type = "button" }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 220, damping: 16 });
  const y = useSpring(0, { stiffness: 220, damping: 16 });
  return (
    <motion.button
      ref={ref}
      type={type}
      className={className}
      onClick={onClick}
      style={{ x, y }}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.22);
        y.set((e.clientY - r.top - r.height / 2) * 0.28);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.button>
  );
}

/** Count-up number that starts when scrolled into view. */
function Counter({ to, decimals = 0, prefix = "", suffix = "", duration = 1.8 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = null;
    let raf;
    const step = (t) => {
      if (start === null) start = t;
      const p = Math.min((t - start) / (duration * 1000), 1);
      setValue(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

/** Canvas neural-network background. Reacts to the cursor and pauses when hidden. */
function ParticleField({ reduced }) {
  const ref = useRef(null);

  useEffect(() => {
    if (reduced) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const mouse = { x: -9999, y: -9999 };
    let particles = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.floor((w * h) / 18000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.6,
      }));
    };

    const onMove = (e) => {
      const b = canvas.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
    };

    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 140) {
          p.x += (dx / d) * 0.8;
          p.y += (dy / d) * 0.8;
        }
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(244,114,182,${(1 - d / 130) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = "rgba(251,146,60,0.75)";
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        draw();
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });

    resize();
    draw();
    io.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced]);

  return <canvas ref={ref} className="ai-canvas" aria-hidden="true" />;
}

/** Cycles a highlighted word in the hero headline. */
const ROTATE_WORDS = ["confidence", "accuracy", "speed", "peace of mind"];
function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % ROTATE_WORDS.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="ai-rotator">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={ROTATE_WORDS[i]}
          className="ai-gradient-text ai-rotator-word"
          initial={{ y: "110%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-110%", opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {ROTATE_WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Simulated AI copilot that works through a filing flow in a loop. */
const AGENT_LOG = [
  "Connecting to the Income Tax portal",
  "Fetching AIS, Form 26AS and TDS records",
  "Parsing Form 16 Part A and Part B",
  "Comparing old and new tax regimes",
  "Preparing your return for review",
];
function AgentConsole() {
  const [n, setN] = useState(1);
  useEffect(() => {
    const id = setTimeout(
      () => setN((p) => (p >= AGENT_LOG.length ? 1 : p + 1)),
      n >= AGENT_LOG.length ? 2200 : 950
    );
    return () => clearTimeout(id);
  }, [n]);

  return (
    <div className="ai-console">
      <div className="ai-console-head">
        <Bot size={14} />
        <span>TiQ Copilot</span>
        <span className="ai-live-dot" />
      </div>
      <ul className="ai-console-list">
        {AGENT_LOG.slice(0, n).map((line, i) => {
          const done = i < n - 1 || n === AGENT_LOG.length;
          return (
            <motion.li
              key={line}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {done ? <CheckCircle2 size={14} className="ai-ok" /> : <span className="ai-spinner" />}
              <span>{line}</span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

/* ─────────────────────────── Static content ─────────────────────────── */

const MARQUEE_ITEMS = [
  "Form 16", "AIS", "Form 26AS", "ITR-1", "ITR-2", "ITR-3", "ITR-4",
  "Capital Gains", "Schedule FA", "DTAA Relief", "Notice Response", "Regime Optimiser",
];

const FEATURES = [
  {
    icon: Sparkles,
    badge: "Zero Tax Jargon",
    badgeClass: "ai-layman-badge-orange",
    title: "We Speak Human, Not Tax Codes",
    desc: "You don't need a finance degree. We translate complicated tax laws into easy everyday questions like 'Did you pay rent?' or 'Do you have health insurance?' and automatically claim your deductions.",
    wide: true,
    widget: "jargon",
  },
  {
    icon: Zap,
    badge: "1-Click Auto-Fill",
    badgeClass: "ai-layman-badge-pink",
    title: "Drag, Drop & Done in 3 Seconds",
    desc: "Skip typing 40+ boring numbers. Just drop your employer Form 16 PDF; our smart scanner auto-reads your salary, allowances, and tax deducted with 100% precision.",
    wide: false,
    widget: "form16",
  },
  {
    icon: Scale,
    badge: "Max Refund Guarantee",
    badgeClass: "ai-layman-badge-green",
    title: "Never Overpay a Single Rupee",
    desc: "We calculate both Old and New Tax Regimes side-by-side for you and clearly highlight the one that puts the biggest refund back in your bank account.",
    wide: false,
    widget: "regime",
  },
  {
    icon: ShieldCheck,
    badge: "100% Error Shield",
    badgeClass: "ai-layman-badge-purple",
    title: "Sleep Easy with Zero Notice Worries",
    desc: "Every rupee is cross-checked against Government AIS and Form 26AS records before filing. If the tax office ever sends a query, our senior CAs reply on your behalf for free.",
    wide: false,
    widget: "notice",
  },
  {
    icon: UserCheck,
    badge: "Human Experts On Demand",
    badgeClass: "ai-layman-badge-orange",
    title: "Real Chartered Accountants When You Want Help",
    desc: "Never feel stranded. If you have stock trading, mutual funds, freelance income, or sold a house, a verified senior Chartered Accountant (FCA) is ready to review and file your return for you.",
    wide: true,
    widget: "ca",
  },
  {
    icon: Coins,
    badge: "Fast Bank Deposit",
    badgeClass: "ai-layman-badge-green",
    title: "Direct Bank Refund in 48 to 72 Hours",
    desc: "Instant 10-second Aadhaar OTP verification. No physical paper forms, no couriers to Bangalore. Approved refunds are credited directly into your validated bank account.",
    wide: false,
    widget: "refund",
  },
];

const OPERATIONAL_SERVICES = [
  {
    icon: FileText,
    badge: "Form 1 to 4",
    title: "Guided ITR Form Selection",
    desc: "Interactive tax diagnostics that map your specific salary, freelancing, and capital gains to the correct official ITR form (ITR-1, 2, 3, or 4) without guesswork.",
    features: ["Zero form confusion", "Multi-income detection", "Instant AY 2026-27 routing"],
  },
  {
    icon: ScanLine,
    badge: "Automated OCR",
    title: "Document Collection & Verification",
    desc: "Single-point upload for Form 16 Part A/B, Annual Information Statement (AIS), Form 26AS, and broker capital gains statements with automated 256-bit validation.",
    features: ["Form 16 PDF parsing", "AIS & 26AS reconciliation", "Broker P&L auto-sync"],
  },
  {
    icon: Scale,
    badge: "Budget 2026",
    title: "Tax Regime Comparison",
    desc: "Side-by-side break-even analysis calculating tax liability under both Old and New Tax Regimes to ensure you claim every deduction and maximize your net bank refund.",
    features: ["Section 87A rebate calculation", "80C, 80D, HRA optimization", "Instant savings recommendation"],
  },
  {
    icon: Zap,
    badge: "Direct ITD Gateway",
    title: "Tax Computation & Filing Support",
    desc: "Comprehensive tax liability computation, automated interest check (234A/B/C), Aadhaar OTP e-verification, and instant delivery of the official ITR-V acknowledgement.",
    features: ["Zero-defect validation checks", "Instant Aadhaar OTP e-sign", "Downloadable ITR-V Ack"],
  },
  {
    icon: ShieldCheck,
    badge: "Chartered Accountants",
    title: "Professional Assistance for Complex Matters",
    desc: "Direct access to practicing FCA Chartered Accountants for high-value portfolio review, foreign RSUs/ESOPs, business audit (Section 44AB), and department notice handling.",
    features: ["1-on-1 CA consultation", "Foreign assets (Schedule FA)", "Notice defense representation"],
  },
];

const PERSONAS = [
  {
    id: "salaried", group: "individual", icon: Briefcase, label: "Salaried",
    title: "Built for salary income",
    desc: "Form 16 is read in seconds. Deductions such as 80C, 80D and HRA are captured and checked against your TDS.",
    points: ["Form 16 auto-read", "Old vs new regime comparison", "TDS matched with Form 26AS"],
  },
  {
    id: "traders", group: "investor", icon: TrendingUp, label: "Traders",
    title: "Capital gains, handled",
    desc: "Equity, F&O and mutual fund gains are computed from your broker P&L, including loss set-off and carry-forward.",
    points: ["Capital gains computation", "Loss carry-forward", "ITR-2 and ITR-3 ready"],
  },
  {
    id: "freelancers", group: "business", icon: Code2, label: "Freelancers",
    title: "Presumptive taxation",
    desc: "Declare under Section 44ADA with client TDS reconciled, and plan advance tax with a clear schedule.",
    points: ["Sections 44AD and 44ADA", "Advance tax schedule", "Client TDS matching"],
  },
  {
    id: "nri", group: "global", icon: Globe, label: "NRIs",
    title: "Global income, simplified",
    desc: "DTAA relief, foreign tax credit and Schedule FA support for income earned across borders.",
    points: ["DTAA relief", "Foreign tax credit (Form 67)", "Schedule FA reporting"],
  },
  {
    id: "ca", group: "pro", icon: Landmark, label: "CA Firms",
    title: "A console for your practice",
    desc: "Manage client pipelines, bulk filings, staff assignments and notice responses from one workspace.",
    points: ["Client pipelines", "Multi-staff assignment", "Notice response library"],
    target: "/ca-login",
  },
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "individual", label: "Salaried" },
  { id: "investor", label: "Traders" },
  { id: "business", label: "Freelancers" },
  { id: "global", label: "NRIs" },
  { id: "pro", label: "CA Firms" },
];

const FAQS = [
  {
    q: "What documents are required to file an ITR?",
    a: "It depends on your income sources and claims. TIQTAX should show a personalised checklist after asking relevant questions.",
  },
  {
    q: "How do I choose the correct ITR form?",
    a: "Answer the guided questions. The system should check your facts against the applicable assessment-year rules and flag uncertain cases.",
  },
  {
    q: "What is the difference between AIS and Form 26AS?",
    a: "They provide tax-related information from different reporting perspectives. Review both and resolve material mismatches before filing.",
  },
  {
    q: "Can I compare the old and new tax regimes?",
    a: "Yes, where the comparison feature is available. Results should use the applicable assessment-year rules and your eligible deductions.",
  },
  {
    q: "Can I get help from a tax professional?",
    a: "Yes. Use the Hire an Agent or Talk to a Tax Expert option when available.",
  },
  {
    q: "How can I track filing status?",
    a: "Sign in to your TIQTAX dashboard to view the status shown by the platform.",
  },
  {
    q: "What if my documents contain conflicting information?",
    a: "You may be asked to clarify the difference or provide supporting evidence. Some cases may require professional review.",
  },
  {
    q: "How do I access my ITR acknowledgement?",
    a: "Once filing and the relevant processing step are completed, the acknowledgement should be made available through your account where supported.",
  },
];

/* ─────────────────────────── Page ─────────────────────────── */

export default function Home() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const isLoggedIn = !!localStorage.getItem("auth_token");

  const [pan, setPan] = useState("");
  const [persona, setPersona] = useState("all");
  const [openFaq, setOpenFaq] = useState(0);

  const { scrollY } = useScroll();
  const orbY = useTransform(scrollY, [0, 900], [0, 180]);
  const mockY = useTransform(scrollY, [0, 700], [0, -60]);

  const goFile = () => navigate(isLoggedIn ? "/customer-portal" : "/login");

  const submitPan = (e) => {
    e.preventDefault();
    const value = pan.trim().toUpperCase();
    navigate("/login", value ? { state: { pan: value } } : undefined);
  };

  const visiblePersonas =
    persona === "all" ? PERSONAS : PERSONAS.filter((p) => p.group === persona);
  const activePersona = visiblePersonas[0];

  return (
    
    <div className="ai-root ">
      <div className="ai-mesh" aria-hidden="true" />
      <div className="ai-noise" aria-hidden="true" />
      <Navbar onOpenLogin={() => navigate("/login")} />

      {/* ═══════════════════════════ HERO ═══════════════════════════ */}
      <section className="ai-hero">
        <ParticleField reduced={reduced} />
        <motion.div className="ai-orb ai-orb-a" style={{ y: orbY }} aria-hidden="true" />
        <div className="ai-orb ai-orb-b" aria-hidden="true" />

        <div className="ai-container ai-hero-grid">
          <div className="ai-hero-copy">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="ai-pill-row"
            >
              <span className="ai-pill ai-pill-live">
                <span className="ai-live-dot" /> AY 2026-27 is live
              </span>
              <span className="ai-pill">
                <Sparkles size={13} /> AI-assisted filing
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
              className="ai-hero-title"
            >
              File your ITR with <RotatingWord />, not guesswork.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
              className="ai-hero-sub"
            >
              Your AIS, Form 26AS and Form 16 are pulled and reconciled automatically. Review in minutes,
              or let a certified Chartered Accountant handle the whole return.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
              onSubmit={submitPan}
              className="ai-pan"
            >
              <span className="ai-pan-tag">PAN</span>
              <input
                type="text"
                value={pan}
                maxLength={10}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                aria-label="Enter your PAN"
              />
              <Magnetic type="submit" className="ai-btn ai-btn-primary ai-btn-sm">
                Start filing <ArrowRight size={16} />
              </Magnetic>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
              className="ai-hero-actions"
            >
              <button type="button" className="ai-link" onClick={() => navigate("/agent/hire")}>
                Hire a Chartered Accountant <ArrowRight size={14} />
              </button>
              <button type="button" className="ai-link ai-link-muted" onClick={() => navigate("/ca-login")}>
                CA firm console
              </button>
            </motion.div>

            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="ai-trust"
            >
              <li><Lock size={13} /> 256-bit SSL</li>
              <li><ShieldCheck size={13} /> ERI compliant</li>
              <li><Zap size={13} /> Instant AIS pre-fill</li>
            </motion.ul>
          </div>

          {/* Product mock */}
          <motion.div
            className="ai-mock-wrap"
            style={{ y: mockY }}
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: EASE }}
          >
            <TiltCard className="ai-glass ai-mock">
              <div className="ai-mock-top">
                <div>
                  <h6 className="ai-kicker">Return summary</h6>
                  <div className="ai-mock-sub">AY 2026-27 · Recommended: New regime</div>
                </div>
                <span className="ai-chip"><span className="ai-live-dot" /> Live</span>
              </div>

              {/* Fresh Domain Screenshot / 3D Dashboard Preview */}
              <div className="ai-hero-dash-wrap">
                <img
                  src="/smart_tax_dashboard_fresh.jpg"
                  alt="TiQTAX Indian ITR Filing Analytics Dashboard"
                  className="ai-hero-dash-img"
                />
                <div className="ai-hero-dash-overlay">
                  <div className="ai-refund-pill-mini">
                    <CheckCircle2 size={13} color="#10B981" />
                    <span>ESTIMATED REFUND: ₹48,750</span>
                  </div>
                </div>
              </div>

              <AgentConsole />
            </TiltCard>

            <motion.div
              className="ai-float ai-float-a"
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
            >
              <ShieldCheck size={14} /> CBDT and ERI compliant
            </motion.div>
            <motion.div
              className="ai-float ai-float-b"
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }}
            >
              <BadgeCheck size={14} /> Zero-defect checks
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════ MARQUEE ═══════════════════════════ */}
      <div className="ai-marquee" aria-hidden="true">
        <div className="ai-marquee-track">
          {[0, 1].map((k) => (
            <div className="ai-marquee-group" key={k}>
              {MARQUEE_ITEMS.map((t) => (
                <span key={`${t}-${k}`} className="ai-marquee-item">
                  <Sparkles size={12} /> {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════ WHY TIQTAX (LAYMAN-FRIENDLY & PROFESSIONAL) ═══════════════════════════ */}
      <section className="ai-section" id="why-tiqtax">
        <div className="ai-container">
          <Reveal className="ai-section-head">
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", flexWrap: "wrap", justifyContent: "center", marginBottom: "14px" }}>
              <span className="ai-eyebrow" style={{ margin: 0 }}>Why 5,00,000+ Indians Choose TiQTAX</span>
              <span style={{ fontSize: "11.5px", fontWeight: "800", color: "#065F46", background: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.3)", padding: "3px 12px", borderRadius: "9999px", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <CheckCircle2 size={13} color="#10B981" /> Show only verified capabilities
              </span>
            </div>
            <h2 className="ai-h2">Taxes made so simple, anyone can file in 3 minutes.</h2>
            <p className="ai-lead" style={{ maxWidth: "840px", margin: "0 auto", lineHeight: "1.7" }}>
              A guided process, organised document management and access to professional support help you understand what information is required at each step.
            </p>
          </Reveal>

          {/* Quick Layman Reality Check (Before vs After) */}
          <Reveal className="ai-layman-comparison-wrap">
            <div className="ai-layman-compare-card ai-layman-compare-old">
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#991B1B", fontWeight: "800", fontSize: "14px", textTransform: "uppercase", marginBottom: "12px" }}>
                <span>❌ The Stressful Old Way</span>
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px", color: "#7F1D1D" }}>
                <li style={{ display: "flex", gap: "8px" }}>• Confusing tax codes like 80CCD, 10(13A), and 24(b)</li>
                <li style={{ display: "flex", gap: "8px" }}>• Manual calculations that lead to penalty notices</li>
                <li style={{ display: "flex", gap: "8px" }}>• Guessing between Old &amp; New Regime and losing refunds</li>
                <li style={{ display: "flex", gap: "8px" }}>• Expensive local agents charging ₹3,000+ with zero guarantee</li>
              </ul>
            </div>

            <div className="ai-layman-compare-card ai-layman-compare-tiqtax">
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#065F46", fontWeight: "800", fontSize: "14px", textTransform: "uppercase", marginBottom: "12px" }}>
                <span>✅ The Simple TiQTAX Way</span>
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px", color: "#047857" }}>
                <li style={{ display: "flex", gap: "8px" }}>✓ Plain English questions anyone can answer — zero jargon</li>
                <li style={{ display: "flex", gap: "8px" }}>✓ Drag &amp; drop Form 16 — auto-filled in 3 seconds with 0 typos</li>
                <li style={{ display: "flex", gap: "8px" }}>✓ Automatic maximum refund comparison saves you thousands</li>
                <li style={{ display: "flex", gap: "8px" }}>✓ Real Chartered Accountants ready to help + 100% Notice Shield</li>
              </ul>
            </div>
          </Reveal>

          {/* 6 Layman-Friendly Bento Feature Cards */}
          <div className="ai-bento">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title} delay={i * 0.06} className={f.wide ? "ai-bento-wide" : ""}>
                  <TiltCard className="ai-glass-light ai-bento-card" max={5}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                      <div className="ai-feature-icon" style={{ margin: 0 }}>
                        <Icon size={22} />
                      </div>
                      <span className={`ai-layman-badge ${f.badgeClass}`}>{f.badge}</span>
                    </div>

                    <h3 className="ai-h3" style={{ fontSize: "20px", marginBottom: "8px" }}>{f.title}</h3>
                    <p className="ai-muted" style={{ lineHeight: "1.6" }}>{f.desc}</p>

                    {/* Interactive Layman Visual Micro-Widgets */}
                    {f.widget === "jargon" && (
                      <div className="ai-layman-preview-box">
                        <div style={{ fontSize: "12px", color: "#64748B", fontWeight: "600", marginBottom: "6px" }}>
                          EXAMPLE: SIMPLE QUESTION WE ASK YOU
                        </div>
                        <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#0E1B2E", marginBottom: "8px" }}>
                          "Did you pay health insurance premiums for self or parents?"
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ background: "#ECFDF5", color: "#059669", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: "700" }}>
                            ✓ Yes: Claimed ₹25,000 u/s 80D
                          </span>
                          <span style={{ fontSize: "12px", color: "#047857", fontWeight: "600" }}>
                            → You saved ₹7,800 Tax!
                          </span>
                        </div>
                      </div>
                    )}

                    {f.widget === "form16" && (
                      <div className="ai-layman-preview-box">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "12.5px" }}>
                          <span style={{ fontWeight: "700", color: "#0E1B2E" }}>📄 Form16_FY2025-26.pdf</span>
                          <span style={{ color: "#059669", fontWeight: "800", fontSize: "11px" }}>✓ Auto-Parsed</span>
                        </div>
                        <div style={{ display: "flex", gap: "8px", marginTop: "8px", fontSize: "11px", color: "#64748B" }}>
                          <span>Salary: ₹14.5L</span> • <span>HRA: ₹1.8L</span> • <span>TDS: ₹88.4k</span>
                        </div>
                      </div>
                    )}

                    {f.widget === "regime" && (
                      <div className="ai-layman-preview-box" style={{ background: "#ECFDF5", border: "1px solid #A7F3D0" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", marginBottom: "4px" }}>
                          <span style={{ color: "#64748B" }}>Old Tax: ₹62,400</span>
                          <span style={{ color: "#059669", fontWeight: "800" }}>New Tax: ₹38,100</span>
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: "800", color: "#065F46" }}>
                          🎉 You Save ₹24,300 with New Regime!
                        </div>
                      </div>
                    )}

                    {f.widget === "notice" && (
                      <div className="ai-layman-preview-box" style={{ background: "#F5F3FF", border: "1px solid #DDD6FE" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", fontWeight: "700", color: "#6D28D9" }}>
                          <ShieldCheck size={16} /> Notice Protection Guarantee
                        </div>
                        <div style={{ fontSize: "12px", color: "#5B21B6", marginTop: "3px" }}>
                          Senior CAs reply to any department queries on your behalf for free.
                        </div>
                      </div>
                    )}

                    {f.widget === "ca" && (
                      <div className="ai-layman-preview-box" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <img
                          src="/tiqtax_ca_pair.jpg"
                          alt="CA Partner"
                          style={{ width: "42px", height: "42px", borderRadius: "10px", objectFit: "cover" }}
                        />
                        <div style={{ flexGrow: 1 }}>
                          <div style={{ fontSize: "13px", fontWeight: "800", color: "#0E1B2E" }}>
                            CA Nikhil Sharma (FCA)
                          </div>
                          <div style={{ fontSize: "11.5px", color: "#059669", fontWeight: "600" }}>
                            "I found ₹14,000 extra deductions for you!"
                          </div>
                        </div>
                        <button
                          onClick={() => navigate("/agent/hire")}
                          style={{
                            background: "#0E1B2E",
                            color: "#FFFFFF",
                            border: "none",
                            borderRadius: "6px",
                            padding: "6px 12px",
                            fontSize: "12px",
                            fontWeight: "700",
                            cursor: "pointer",
                          }}
                        >
                          Talk to CA →
                        </button>
                      </div>
                    )}

                    {f.widget === "refund" && (
                      <div className="ai-layman-preview-box">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12.5px" }}>
                          <span style={{ color: "#64748B" }}>Approved Refund:</span>
                          <strong style={{ color: "#059669", fontSize: "14px" }}>₹45,600 Credited</strong>
                        </div>
                        <div style={{ fontSize: "11px", color: "#64748B", marginTop: "4px" }}>
                          Direct ECS Bank Transfer via CPC 3.0
                        </div>
                      </div>
                    )}
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ OUR SERVICES & GUIDED WORKFLOW SHOWCASE ═══════════════════════════ */}
      <section className="ai-services-section" id="services">
        <div className="ai-container">
          <Reveal className="ai-section-head">
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", flexWrap: "wrap", justifyContent: "center", marginBottom: "14px" }}>
              <span className="ai-eyebrow" style={{ margin: 0, background: "#EFF6FF", color: "#1D4ED8", borderColor: "#BFDBFE" }}>
                Our Core Services
              </span>
              <span style={{ fontSize: "11.5px", fontWeight: "800", color: "#065F46", background: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.3)", padding: "3px 12px", borderRadius: "9999px", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <CheckCircle2 size={13} color="#10B981" /> Display only services currently operational and available
              </span>
            </div>
            <h2 className="ai-h2">Income Tax Return filing assistance.</h2>
            <p className="ai-lead" style={{ maxWidth: "820px", margin: "0 auto", lineHeight: "1.7" }}>
              Guided ITR form selection; document collection and verification; tax regime comparison; tax computation and filing support; professional assistance for complex matters.
            </p>
          </Reveal>

          {/* 5 Operational Services Cards Grid */}
          <div className="ai-services-grid">
            {OPERATIONAL_SERVICES.map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <Reveal key={srv.title} delay={idx * 0.08}>
                  <div className="ai-service-card">
                    <div className="ai-service-card-top">
                      <div className="ai-service-icon-box">
                        <Icon size={20} />
                      </div>
                      <span className="ai-service-badge">{srv.badge}</span>
                    </div>
                    <h3 className="ai-service-title">{srv.title}</h3>
                    <p className="ai-service-desc">{srv.desc}</p>
                    <ul className="ai-service-points">
                      {srv.features.map((f) => (
                        <li key={f}>
                          <CheckCircle2 size={14} color="#10B981" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ PERSONAS ═══════════════════════════ */}
      <section className="ai-section ai-section-tint">
        <div className="ai-container">
          <Reveal className="ai-section-head">
            <span className="ai-eyebrow">Tailored workflows</span>
            <h2 className="ai-h2">Choose how you want to file.</h2>
          </Reveal>

          <div className="ai-tabs" role="tablist">
            {FILTERS.map((f) => {
              const active = persona === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`ai-tab ${active ? "active" : ""}`}
                  onClick={() => setPersona(f.id)}
                >
                  {active && <motion.span layoutId="ai-tab-pill" className="ai-tab-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="ai-tab-label">{f.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={persona}
              className="ai-persona-grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {visiblePersonas.map((p) => {
                const Icon = p.icon;
                return (
                  <TiltCard key={p.id} className="ai-glass-light ai-persona" max={4}>
                    <div className="ai-feature-icon"><Icon size={20} /></div>
                    <h3 className="ai-h3">{p.title}</h3>
                    <p className="ai-muted">{p.desc}</p>
                    <ul className="ai-check-list">
                      {p.points.map((pt) => (
                        <li key={pt}><CheckCircle2 size={15} /> {pt}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="ai-btn ai-btn-outline"
                      onClick={() => (p.target ? navigate(p.target) : goFile())}
                    >
                      Get started <ArrowRight size={15} />
                    </button>
                  </TiltCard>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ═══════════════════════════ CA HIRE (dark, aurora) ═══════════════════════════ */}
      <section className="ai-dark">
        <div className="ai-aurora" aria-hidden="true" />
        <div className="ai-container ai-split">
          <Reveal>
            <span className="ai-eyebrow ai-eyebrow-dark">Expert support</span>
            <h2 className="ai-h2 ai-light">Prefer a Chartered Accountant? We file it for you.</h2>
            <p className="ai-lead ai-light-muted ai-left">
              A senior CA reviews your documents, prepares the computation, shares it for your approval and
              files the return with the Income Tax Department.
            </p>
            <div className="ai-hero-actions">
              <Magnetic className="ai-btn ai-btn-primary" onClick={() => navigate("/agent/hire")}>
                Hire a CA <ArrowRight size={16} />
              </Magnetic>
              <button type="button" className="ai-btn ai-btn-glass" onClick={() => navigate("/ca-login")}>
                CA firm login
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="ai-conic ai-conic-dark">
              <div className="ai-conic-inner ai-ca-card">
                {/* Fresh Photo of Certified Indian Chartered Accountants */}
                <div className="ai-ca-photo-wrap">
                  <img
                    src="/ca_expert_consultation_fresh.jpg"
                    alt="ICAI Chartered Accountants Reviewing Tax Return"
                    className="ai-ca-photo"
                  />
                  <div className="ai-ca-photo-badge">
                    <ShieldCheck size={14} color="#10B981" />
                    <span>ICAI Verified Tax Partners</span>
                  </div>
                </div>

                <div className="ai-ca-head">
                  <div className="ai-avatar">CA</div>
                  <div>
                    <h5 className="ai-ca-name">Senior CA Tax Review</h5>
                    <h6 className="ai-ca-meta">Specialist in Salary, Capital Gains &amp; Audit</h6>
                  </div>
                </div>
                <ol className="ai-timeline">
                  {["Documents received & AIS reconciled", "Computation drafted with deductions", "Approved by you via OTP", "Return e-filed with ITR-V ack"].map((t, i) => (
                    <motion.li
                      key={t}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.25 + i * 0.15, duration: 0.5 }}
                    >
                      <span className="ai-tl-dot" /> {t}
                    </motion.li>
                  ))}
                </ol>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══════════════════════════ CALCULATOR ═══════════════════════════ */}
      <section id="calculator-section" className="ai-section">
        <div className="ai-container">
          <Reveal className="ai-section-head">
            <span className="ai-eyebrow"><Calculator size={13} /> Live calculator</span>
            <h2 className="ai-h2">See your tax in real time.</h2>
            <p className="ai-lead">Compare both regimes before you file.</p>
          </Reveal>
          <Reveal>
            <TaxCalculatorWidget onOpenLogin={() => navigate("/login")} />
          </Reveal>
        </div>
      </section>

      {/* ═══════════════════════════ STATS ═══════════════════════════ */}
      <section className="ai-stats">
        <div className="ai-container ai-stats-grid">
          {[
            { to: 500, suffix: "K+", label: "Taxpayers served" },
            { to: 4.8, decimals: 1, suffix: " / 5", label: "Average rating" },
            { to: 100, suffix: "%", label: "Calculation accuracy" },
            { to: 3, suffix: " min", label: "Average filing time" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="ai-stat">
                <div className="ai-stat-num">
                  <Counter to={s.to} decimals={s.decimals || 0} suffix={s.suffix} />
                </div>
                <h6 className="ai-stat-label">{s.label}</h6>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════ FAQ ═══════════════════════════ */}
      <section className="ai-section" id="faqs">
        <div className="ai-container ai-faq-wrap">
          <Reveal className="ai-section-head">
            <span className="ai-eyebrow">FAQ</span>
            <h2 className="ai-h2">Questions, answered.</h2>
          </Reveal>

          <div className="ai-faq">
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className={`ai-faq-item ${open ? "open" : ""}`}>
                  <button
                    type="button"
                    className="ai-faq-q"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : i)}
                  >
                    <span>{f.q}</span>
                    <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }}>
                      <ChevronDown size={18} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        style={{ overflow: "hidden" }}
                      >
                        <p className="ai-faq-a">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ FINAL CTA ═══════════════════════════ */}
      <section className="ai-section ai-cta-section">
        <div className="ai-container">
          <Reveal>
            <div className="ai-cta">
              <div className="ai-aurora ai-aurora-cta" aria-hidden="true" />
              <span className="ai-pill ai-pill-light">AY 2026-27 filing is open</span>
              <h2 className="ai-h2 ai-light">Ready to file with confidence?</h2>
              <p className="ai-lead ai-light-muted">Start in minutes. Pay only when you are ready to file.</p>
              <div className="ai-hero-actions ai-center">
                <Magnetic className="ai-btn ai-btn-white" onClick={goFile}>
                  Start free filing <ArrowRight size={16} />
                </Magnetic>
                <button type="button" className="ai-btn ai-btn-glass" onClick={() => navigate("/agent/hire")}>
                  Hire a CA
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
    
  );
}