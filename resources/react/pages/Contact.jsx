import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Building2,
  MessageSquare,
  Sparkles,
  HelpCircle,
  FileCheck2,
  UserCheck
} from "lucide-react";
import api from "../api/client";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Contact.css";

export default function Contact() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    subject: "ITR Filing & E-Verification Support",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    // Validate fields
    if (!formData.name.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      setErrorMessage("Please provide a valid email address.");
      return;
    }

    if (!formData.message.trim()) {
      setErrorMessage("Please enter your message or query details.");
      return;
    }

    setSubmitting(true);

    try {
      // Use existing backend API endpoint POST /api/contact
      const response = await api.post("/contact", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      setSuccessMessage(
        response.data?.message ||
          "Thank you! Your message has been received by our CA Support Team. A specialist will review and respond within 2 to 4 business hours."
      );

      // Reset message field on success
      setFormData((prev) => ({
        ...prev,
        message: "",
      }));
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(", ")
          : "Failed to dispatch your contact request. Please check your internet connection or email us directly.");
      setErrorMessage(serverMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page-root">
      {/* Global Navbar */}
      <Navbar />

      {/* Ambient background decoration */}
      <div className="contact-ambient-bg" />

      {/* ── HERO HEADER ── */}
      <section className="contact-hero">
        <div className="contact-container">
          <div className="contact-badge">
            <Sparkles size={14} /> TiQTAX Helpdesk &amp; Advisory
          </div>

          <h1 className="contact-hero-title">
            Get in Touch with Our <br />
            <span className="contact-gradient-text">Tax Experts &amp; CA Support</span>
          </h1>

          <p className="contact-hero-subtitle">
            Have a question regarding your ITR filing, AIS data reconciliation, refund status, or
            need dedicated Chartered Accountant consultation? Our team is here to assist you.
          </p>
        </div>
      </section>

      {/* ── MAIN CONTENT GRID ── */}
      <section>
        <div className="contact-container">
          <div className="contact-main-grid">
            {/* ── LEFT COLUMN: CONTACT CHANNELS & DIRECT INFO ── */}
            <div className="contact-info-panel">
              {/* Card 1: Email */}
              <div className="contact-info-card">
                <div className="contact-card-icon-box" style={{ background: "#EEF2FF" }}>
                  <Mail size={22} color="#4F46E5" />
                </div>
                <div>
                  <div className="contact-card-title">Direct Email Support</div>
                  <a href="mailto:support@tiqtax.com" className="contact-card-main">
                    support@tiqtax.com
                  </a>
                  <div className="contact-card-sub">
                    For technical, e-filing, and document assistance. (Replies within 2-4 hrs)
                  </div>
                </div>
              </div>

              {/* Card 2: Phone */}
              <div className="contact-info-card">
                <div className="contact-card-icon-box" style={{ background: "#ECFDF5" }}>
                  <Phone size={22} color="#059669" />
                </div>
                <div>
                  <div className="contact-card-title">Helpline &amp; CA Consultation</div>
                  <a href="tel:+919876543210" className="contact-card-main">
                    +91 98765 43210
                  </a>
                  <div className="contact-card-sub">
                    Direct voice desk with senior tax specialists (Mon – Sat, 9:30 AM – 7:00 PM)
                  </div>
                </div>
              </div>

              {/* Card 3: Address */}
              <div className="contact-info-card">
                <div className="contact-card-icon-box" style={{ background: "#FEF3C7" }}>
                  <MapPin size={22} color="#D97706" />
                </div>
                <div>
                  <div className="contact-card-title">Registered Corporate Office</div>
                  <div className="contact-card-main" style={{ fontSize: "15px" }}>
                    TiQTAX Technologies Pvt. Ltd.
                  </div>
                  <div className="contact-card-sub">
                    Level 5, Prime Tech Park, Saki Naka, Andheri East, Mumbai, Maharashtra 400072, India
                  </div>
                </div>
              </div>

              {/* Card 4: Operating Hours */}
              <div className="contact-info-card">
                <div className="contact-card-icon-box" style={{ background: "#FDF2F8" }}>
                  <Clock size={22} color="#DB2777" />
                </div>
                <div>
                  <div className="contact-card-title">Working Hours</div>
                  <div className="contact-card-main" style={{ fontSize: "15px" }}>
                    Monday – Saturday
                  </div>
                  <div className="contact-card-sub">
                    09:30 AM – 07:00 PM IST (Filing Season Peak Hours: 24/7 Extended Response)
                  </div>
                </div>
              </div>

              {/* Trust & Compliance Banner */}
              <div className="contact-trust-banner">
                <div className="contact-trust-title">
                  <ShieldCheck size={18} color="#10B981" />
                  Government Authorized ERI Partner
                </div>
                <ul className="contact-trust-list">
                  <li>
                    <CheckCircle2 size={15} color="#10B981" /> 256-Bit SSL Encrypted Communication
                  </li>
                  <li>
                    <CheckCircle2 size={15} color="#10B981" /> Strict Data Privacy — No Third-Party Sharing
                  </li>
                  <li>
                    <CheckCircle2 size={15} color="#10B981" /> Verified ICAI Chartered Accountants
                  </li>
                </ul>
              </div>
            </div>

            {/* ── RIGHT COLUMN: CONTACT REQUEST FORM ── */}
            <div className="contact-form-card">
              <div className="contact-form-header">
                <h3 className="contact-form-title">Send Us a Direct Message</h3>
                <p className="contact-form-desc">
                  Fill in your details below and our team will review your inquiry immediately.
                </p>
              </div>

              {/* Success Notification Alert */}
              <AnimatePresence>
                {successMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="contact-alert contact-alert-success"
                  >
                    <CheckCircle2 size={20} color="#059669" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <div>
                      <strong>Message Dispatched Successfully!</strong>
                      <div style={{ marginTop: "4px", fontSize: "13px" }}>{successMessage}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error Notification Alert */}
              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="contact-alert contact-alert-danger"
                  >
                    <AlertCircle size={20} color="#E11D48" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <div>
                      <strong>Unable to Send Request</strong>
                      <div style={{ marginTop: "4px", fontSize: "13px" }}>{errorMessage}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  {/* Name */}
                  <div className="contact-form-group">
                    <label className="contact-form-label" htmlFor="contact-name">
                      Full Name <span style={{ color: "#E11D48" }}>*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Rajesh Kumar"
                      className="contact-form-input"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="contact-form-group">
                    <label className="contact-form-label" htmlFor="contact-email">
                      Email Address <span style={{ color: "#E11D48" }}>*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. rajesh@example.com"
                      className="contact-form-input"
                      required
                    />
                  </div>
                </div>

                {/* Subject Category */}
                <div className="contact-form-group">
                  <label className="contact-form-label" htmlFor="contact-subject">
                    Subject / Department
                  </label>
                  <select
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="contact-form-select"
                  >
                    <option value="ITR Filing & E-Verification Support">
                      📄 ITR Filing &amp; E-Verification Support
                    </option>
                    <option value="Chartered Accountant (CA) Consultation Query">
                      🧑‍💼 Chartered Accountant (CA) Consultation Query
                    </option>
                    <option value="Income Tax Notice / Section 143(1) Guidance">
                      🏛️ Income Tax Notice / Section 143(1) Guidance
                    </option>
                    <option value="TDS Refund Delay or Processing Status">
                      💰 TDS Refund Delay or Processing Status
                    </option>
                    <option value="Tax Firm & Portal Partnership">
                      💼 Tax Firm &amp; Portal Partnership
                    </option>
                    <option value="General Inquiry & Platform Feedback">
                      💬 General Inquiry &amp; Platform Feedback
                    </option>
                  </select>
                </div>

                {/* Message */}
                <div className="contact-form-group">
                  <label className="contact-form-label" htmlFor="contact-message">
                    Your Query / Message <span style={{ color: "#E11D48" }}>*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Describe your tax query, PAN issue, or question in detail..."
                    className="contact-form-textarea"
                    required
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="contact-submit-btn"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending Request to Support...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Message to CA Desk
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* ── FREQUENTLY ASKED QUESTIONS BEFORE SUBMITTING ── */}
          <div className="contact-faq-section">
            <div style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto 32px" }}>
              <span style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "1px", color: "#F02186" }}>
                Quick Answers
              </span>
              <h3 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "24px", fontWeight: "800", color: "#0E1B2E", margin: "6px 0 0" }}>
                Common Resolution Topics
              </h3>
            </div>

            <div className="contact-faq-grid">
              <div className="contact-faq-box">
                <h4>Where is my tax refund?</h4>
                <p>
                  Once you e-file and e-verify via Aadhaar OTP, the Income Tax Department's CPC 3.0
                  typically processes valid returns within 48 to 72 hours. You will receive an SMS
                  and email from ITD as soon as the refund is dispatched.
                </p>
              </div>

              <div className="contact-faq-box">
                <h4>Can I talk to my CA over phone or chat?</h4>
                <p>
                  Yes! When you opt for our "Hire a CA" service, you get direct real-time in-app chat
                  with your dedicated Chartered Accountant, and can request a scheduled phone call.
                </p>
              </div>

              <div className="contact-faq-box">
                <h4>What if I received an ITD notice?</h4>
                <p>
                  Do not panic! Upload your notice PDF to our Notice Management Portal or mention it
                  in the form above. Our tax legal team will review the notice DIN and formulate the
                  official response.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
