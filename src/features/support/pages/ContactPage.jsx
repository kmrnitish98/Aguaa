import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Clock,
  Send,
  CheckCircle,
  ChevronLeft,
  User,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { http } from "@/services/http";
import { useSEO } from '@/hooks/useSEO';
import { BreadcrumbSchema } from '@/components/seo/SchemaMarkup';

/* ─── Framer‑motion helpers ─────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut", delay },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: (delay = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut", delay },
  }),
};

/* ─── Contact info cards data ────────────────────────────────── */
const contactCards = [
  {
    icon: Mail,
    label: "Support Email",
    value: "support@aguaa.in",
    href: "mailto:support@aguaa.in",
    color: "#f0c040",
  },
  {
    icon: Clock,
    label: "Office Hours",
    value: "Mon – Sat  9 AM – 6 PM IST",
    href: null,
    color: "#d4a017",
  },
  {
    icon: MapPin,
    label: "Address",
    value: "Mumbai, Maharashtra, India",
    href: "https://maps.google.com/?q=Mumbai,Maharashtra,India",
    color: "#e07070",
  },
];

/* ─── FAQ items ──────────────────────────────────────────────── */
const faqs = [
  { q: "How do I create my biodata?", path: "/#faq" },
  { q: "Can I customise the template design?", path: "/#faq" },
  { q: "How do I share my biodata PDF?", path: "/#faq" },
  { q: "Is my personal data secure?", path: "/#faq" },
];

/* ─── Subject options ────────────────────────────────────────── */
const subjects = [
  "General Inquiry",
  "Technical Support",
  "Billing",
  "Report Issue",
  "Partnership",
];

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function ContactPage() {
  useSEO('/contact');

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [verificationId, setVerificationId] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpNotice, setOtpNotice] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  /* ── validation ── */
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!form.email.trim()) e.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email address.";
    if (form.phone && !/^\+?[\d\s\-()]{7,15}$/.test(form.phone))
      e.phone = "Enter a valid phone number.";
    if (!form.subject) e.subject = "Please select a subject.";
    if (!form.message.trim()) e.message = "Message cannot be empty.";
    else if (form.message.trim().length < 20)
      e.message = "Message must be at least 20 characters.";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (name === "email") {
      setVerificationId("");
      setOtpCode("");
      setOtpSent(false);
      setOtpNotice("");
    }
  };

  const requestOtpCode = async () => {
    setSubmitError("");
    setOtpNotice("");
    const email = form.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors((prev) => ({ ...prev, email: "Enter a valid email address first." }));
      return false;
    }
    setOtpSending(true);
    try {
      const data = await http('/trust/code', {
        method: 'POST',
        body: JSON.stringify({ email, mode: 'contact' }),
      });
      setVerificationId(data?.id || "");
      setOtpSent(true);
      setCooldown(Number(data?.cooldownSeconds) || 45);
      setOtpNotice(`A 6-digit verification code was sent to ${email}.`);
      return true;
    } catch (err) {
      const msg = err.message || (err.data && err.data.message) || "Could not send verification code.";
      setSubmitError(msg);
      return false;
    } finally {
      setOtpSending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || loading || otpSending) return;
    setSubmitError("");
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    if (!verificationId) {
      await requestOtpCode();
      return;
    }

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrors((prev) => ({ ...prev, code: "Enter the 6-digit verification code sent to your email." }));
      return;
    }

    submitLockRef.current = true;
    setLoading(true);
    try {
      await http('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone ? form.phone.trim() : undefined,
          subject: form.subject,
          message: form.message.trim(),
          verificationId,
          code: otpCode.trim(),
          website: form.website || undefined,
        }),
      });
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
      setVerificationId("");
      setOtpCode("");
      setOtpSent(false);
      setOtpNotice("");
      setErrors({});
    } catch (err) {
      const errMsg =
        err.message ||
        (err.data && err.data.message) ||
        "Failed to send message. Please check your verification code and try again.";
      setSubmitError(errMsg);
    } finally {
      setLoading(false);
      submitLockRef.current = false;
    }
  };

  /* ─────────────────────────────────────────────────────────── */
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f0a00",
        color: "#f5ead0",
        fontFamily: "'Inter', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Breadcrumb Schema */}
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://myaguaa.in/' },
          { name: 'Contact', url: 'https://myaguaa.in/contact' },
        ]}
      />
      {/* ── Contact page styles ── */}
      <style>{`
        /* Gold grid overlay */
        .contact-grid-overlay {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background-image:
            linear-gradient(rgba(212,160,23,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212,160,23,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        /* Radial glow blobs */
        .blob-1 {
          position: fixed;
          width: 600px; height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(212,160,23,0.12) 0%, transparent 70%);
          top: -150px; left: -150px;
          pointer-events: none; z-index: 0;
          animation: blobPulse 8s ease-in-out infinite;
        }
        .blob-2 {
          position: fixed;
          width: 500px; height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(240,192,64,0.08) 0%, transparent 70%);
          bottom: -100px; right: -100px;
          pointer-events: none; z-index: 0;
          animation: blobPulse 10s ease-in-out infinite reverse;
        }
        @keyframes blobPulse {
          0%,100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }

        /* Gold ornamental divider */
        .gold-divider {
          width: 80px; height: 2px;
          background: linear-gradient(90deg, transparent, #d4a017, transparent);
          margin: 0 auto 1.5rem;
        }

        /* Contact card */
        .contact-card {
          background: rgba(212,160,23,0.05);
          border: 1px solid rgba(212,160,23,0.18);
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: all 0.35s ease;
          text-decoration: none;
          color: inherit;
        }
        .contact-card:hover {
          background: rgba(212,160,23,0.12);
          border-color: rgba(240,192,64,0.5);
          transform: translateY(-3px);
          box-shadow: 0 12px 40px rgba(212,160,23,0.15);
        }

        /* Form glass card */
        .form-glass {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(212,160,23,0.2);
          border-radius: 24px;
          padding: 2.5rem;
          box-shadow: 0 8px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(240,192,64,0.1);
        }

        /* Input fields */
        .field-group { position: relative; margin-bottom: 1.5rem; }
        .field-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #a89060;
          margin-bottom: 0.5rem;
        }
        .field-input {
          width: 100%;
          background: rgba(212,160,23,0.04);
          border: 1px solid rgba(212,160,23,0.2);
          border-radius: 10px;
          padding: 0.85rem 1rem;
          color: #f5ead0;
          font-size: 0.95rem;
          font-family: 'Inter', sans-serif;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s, background 0.3s;
          box-sizing: border-box;
        }
        .field-input::placeholder { color: rgba(168,144,96,0.5); }
        .field-input:focus {
          border-color: #d4a017;
          background: rgba(212,160,23,0.08);
          box-shadow: 0 0 0 3px rgba(212,160,23,0.12);
        }
        .field-input.error { border-color: #e07070; }
        .field-input.error:focus { box-shadow: 0 0 0 3px rgba(224,112,112,0.15); }
        .field-error {
          font-size: 0.78rem;
          color: #e07070;
          margin-top: 0.35rem;
          display: block;
        }
        select.field-input option { background: #1a1200; color: #f5ead0; }

        /* Submit button */
        .submit-btn {
          width: 100%;
          padding: 1rem;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #d4a017 0%, #f0c040 50%, #d4a017 100%);
          background-size: 200% 100%;
          color: #0f0a00;
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.1rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          transition: all 0.4s ease;
          position: relative;
          overflow: hidden;
        }
        .submit-btn:hover:not(:disabled) {
          background-position: right center;
          box-shadow: 0 8px 30px rgba(212,160,23,0.4);
          transform: translateY(-2px);
        }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }

        /* Map placeholder */
        .map-placeholder {
          border-radius: 20px;
          border: 1px solid rgba(212,160,23,0.2);
          overflow: hidden;
          position: relative;
          height: 280px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          background:
            radial-gradient(ellipse at 60% 40%, rgba(212,160,23,0.08) 0%, transparent 60%),
            linear-gradient(160deg, rgba(15,10,0,1) 0%, rgba(26,18,0,1) 100%);
        }
        .map-grid-lines {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(212,160,23,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212,160,23,0.07) 1px, transparent 1px);
          background-size: 30px 30px;
        }
        .map-pin-ring {
          width: 80px; height: 80px;
          border-radius: 50%;
          border: 2px solid rgba(212,160,23,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          animation: pingRing 2s ease-in-out infinite;
        }
        @keyframes pingRing {
          0%,100% { box-shadow: 0 0 0 0 rgba(212,160,23,0.4); }
          50% { box-shadow: 0 0 0 20px rgba(212,160,23,0); }
        }

        /* FAQ pill */
        .faq-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.55rem 1.1rem;
          background: rgba(212,160,23,0.06);
          border: 1px solid rgba(212,160,23,0.18);
          border-radius: 50px;
          color: #a89060;
          text-decoration: none;
          font-size: 0.85rem;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        .faq-pill:hover {
          background: rgba(212,160,23,0.14);
          border-color: #d4a017;
          color: #f0c040;
          transform: translateY(-2px);
        }

        /* Spinner */
        .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(15,10,0,0.3);
          border-top-color: #0f0a00;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Icon circle */
        .icon-circle {
          width: 48px; height: 48px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          background: rgba(212,160,23,0.1);
          border: 1px solid rgba(212,160,23,0.2);
        }

        /* Success card */
        .success-card {
          text-align: center;
          padding: 3rem 2rem;
        }
        .success-icon-wrap {
          width: 80px; height: 80px;
          border-radius: 50%;
          background: rgba(76,175,80,0.1);
          border: 2px solid rgba(76,175,80,0.35);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1.5rem;
        }

        @media (max-width: 768px) {
          .contact-layout { flex-direction: column !important; }
          .form-glass { padding: 1.5rem !important; }
        }
        @media (max-width: 640px) {
          .contact-field-row { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Background decorations */}
      <div className="contact-grid-overlay" />
      <div className="blob-1" />
      <div className="blob-2" />

      {/* ── MAIN CONTENT ── */}
      <div style={{ position: "relative", zIndex: 1, paddingTop: "6rem" /* pt-24 */ }}>

        {/* ── Back Link ── */}
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 1.5rem 0" }}>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
          >
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                color: "#a89060",
                textDecoration: "none",
                fontSize: "0.88rem",
                fontWeight: 500,
                letterSpacing: "0.02em",
                transition: "color 0.3s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f0c040")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#a89060")}
            >
              <ChevronLeft size={16} />
              Back to Home
            </Link>
          </motion.div>
        </div>

        {/* ── Page Header ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.1}
          style={{ textAlign: "center", padding: "3rem 1.5rem 3.5rem" }}
        >
          {/* Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "rgba(212,160,23,0.08)",
              border: "1px solid rgba(212,160,23,0.25)",
              borderRadius: 50,
              padding: "0.4rem 1.1rem",
              marginBottom: "1.5rem",
              fontSize: "0.78rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#d4a017",
            }}
          >
            <MessageCircle size={13} />
            Get in Touch
          </div>

          <h1
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: "clamp(2.4rem, 5vw, 4rem)",
              fontWeight: 700,
              color: "#f5ead0",
              margin: "0 0 0.6rem",
              lineHeight: 1.15,
            }}
          >
            Contact{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #d4a017, #f0c040)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Aguaa
            </span>
          </h1>

          <div className="gold-divider" />

          <p
            style={{
              color: "#a89060",
              fontSize: "1.05rem",
              maxWidth: 520,
              margin: "0 auto",
              lineHeight: 1.7,
            }}
          >
            We're here to help you craft the perfect biodata. Reach out to us
            through any of the channels below or send us a message directly.
          </p>
        </motion.div>

        {/* ── Two-Column Layout ── */}
        <div
          className="contact-layout"
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 1.5rem 5rem",
            display: "flex",
            gap: "3rem",
            alignItems: "flex-start",
          }}
        >
          {/* ━━━━━━━━━━━ LEFT COLUMN ━━━━━━━━━━━ */}
          <div style={{ flex: "0 0 360px", maxWidth: 360 }}>

            {/* Contact cards */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.2}
              style={{ marginBottom: "2.5rem" }}
            >
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "1.5rem",
                  fontWeight: 600,
                  color: "#f0c040",
                  marginBottom: "1.2rem",
                }}
              >
                Reach Us Directly
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {contactCards.map(({ icon: Icon, label, value, href, color }, i) => {
                  const content = (
                    <>
                      <div
                        className="icon-circle"
                        style={{ background: `${color}18`, borderColor: `${color}30` }}
                      >
                        <Icon size={20} color={color} />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            color: "#a89060",
                            marginBottom: "0.2rem",
                          }}
                        >
                          {label}
                        </div>
                        <div style={{ fontSize: "0.94rem", color: "#f5ead0", fontWeight: 500 }}>
                          {value}
                        </div>
                      </div>
                    </>
                  );

                  return (
                    <motion.div
                      key={label}
                      variants={scaleIn}
                      initial="hidden"
                      animate="visible"
                      custom={0.25 + i * 0.1}
                    >
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="contact-card"
                        >
                          {content}
                        </a>
                      ) : (
                        <div className="contact-card">{content}</div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Map Placeholder */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.6}
            >
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "1.3rem",
                  fontWeight: 600,
                  color: "#f0c040",
                  marginBottom: "1rem",
                }}
              >
                Our Location
              </h2>
              <div className="map-placeholder">
                <div className="map-grid-lines" />
                <div className="map-pin-ring">
                  <MapPin size={32} color="#d4a017" fill="rgba(212,160,23,0.2)" />
                </div>
                <div style={{ position: "relative", textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      fontSize: "1.15rem",
                      fontWeight: 600,
                      color: "#f5ead0",
                    }}
                  >
                    Mumbai, Maharashtra
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#a89060", marginTop: "0.2rem" }}>
                    India
                  </div>
                </div>
                <a
                  href="https://maps.google.com/?q=Mumbai,Maharashtra,India"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.5rem 1.2rem",
                    background: "rgba(212,160,23,0.1)",
                    border: "1px solid rgba(212,160,23,0.3)",
                    borderRadius: 30,
                    color: "#d4a017",
                    textDecoration: "none",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    letterSpacing: "0.04em",
                    transition: "all 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(212,160,23,0.2)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(212,160,23,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <MapPin size={13} />
                  Open in Maps
                </a>
              </div>
            </motion.div>
          </div>

          {/* ━━━━━━━━━━━ RIGHT COLUMN ━━━━━━━━━━━ */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.3}
            style={{ flex: 1 }}
          >
            <div className="form-glass">

              <AnimatePresence mode="wait">
                {submitted ? (
                  /* ── SUCCESS STATE ── */
                  <motion.div
                    key="success"
                    className="success-card"
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    <div className="success-icon-wrap">
                      <CheckCircle size={38} color="#4CAF50" />
                    </div>
                    <h3
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: "2rem",
                        fontWeight: 700,
                        color: "#f5ead0",
                        marginBottom: "0.8rem",
                      }}
                    >
                      Message Received!
                    </h3>
                    <p style={{ color: "#a89060", fontSize: "0.97rem", lineHeight: 1.7, marginBottom: "2rem" }}>
                      Thank you for reaching out. Your enquiry has been received successfully. Our team will review your message and get back to you
                      within <strong style={{ color: "#f0c040" }}>24 – 48 business hours</strong>.
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: "", email: "", phone: "", subject: "", message: "" });
                      }}
                      className="submit-btn"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  /* ── FORM STATE ── */
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    noValidate
                  >
                    <h2
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: "1.9rem",
                        fontWeight: 700,
                        color: "#f5ead0",
                        marginBottom: "0.4rem",
                      }}
                    >
                      Send a Message
                    </h2>
                    <p style={{ color: "#a89060", fontSize: "0.88rem", marginBottom: "2rem" }}>
                      Fill in the form below and we'll respond promptly.
                    </p>

                    {/* Anti-spam honeypot */}
                    <input
                      type="text"
                      name="website"
                      value={form.website || ""}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                      style={{ display: "none" }}
                      aria-hidden="true"
                    />

                    {/* Submit Error Alert */}
                    {submitError && (
                      <div
                        style={{
                          background: "rgba(224, 112, 112, 0.12)",
                          border: "1px solid rgba(224, 112, 112, 0.35)",
                          borderRadius: 10,
                          padding: "0.85rem 1rem",
                          marginBottom: "1.5rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.6rem",
                          color: "#fca5a5",
                          fontSize: "0.85rem",
                        }}
                      >
                        <AlertCircle size={16} style={{ flexShrink: 0, color: "#e07070" }} />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Row: Name + Email */}
                    <div className="contact-field-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                      {/* Full Name */}
                      <div className="field-group">
                        <label className="field-label" htmlFor="name">
                          <User size={11} style={{ display: "inline", marginRight: 4 }} />
                          Full Name *
                        </label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          placeholder="Rahul Sharma"
                          value={form.name}
                          onChange={handleChange}
                          className={`field-input${errors.name ? " error" : ""}`}
                        />
                        {errors.name && <span className="field-error">{errors.name}</span>}
                      </div>

                      {/* Email */}
                      <div className="field-group">
                        <label className="field-label" htmlFor="email">
                          <Mail size={11} style={{ display: "inline", marginRight: 4 }} />
                          Email Address *
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="rahul@example.com"
                          value={form.email}
                          onChange={handleChange}
                          className={`field-input${errors.email ? " error" : ""}`}
                        />
                        {errors.email && <span className="field-error">{errors.email}</span>}
                      </div>
                    </div>

                    {/* Row: Phone + Subject */}
                    <div className="contact-field-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                      {/* Phone */}
                      <div className="field-group">
                        <label className="field-label" htmlFor="phone">
                          <Phone size={11} style={{ display: "inline", marginRight: 4 }} />
                          Phone Number
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={handleChange}
                          className={`field-input${errors.phone ? " error" : ""}`}
                        />
                        {errors.phone && <span className="field-error">{errors.phone}</span>}
                      </div>

                      {/* Subject */}
                      <div className="field-group">
                        <label className="field-label" htmlFor="subject">
                          Subject *
                        </label>
                        <select
                          id="subject"
                          name="subject"
                          value={form.subject}
                          onChange={handleChange}
                          className={`field-input${errors.subject ? " error" : ""}`}
                        >
                          <option value="" disabled>
                            Select a subject…
                          </option>
                          {subjects.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {errors.subject && <span className="field-error">{errors.subject}</span>}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="field-group">
                      <label className="field-label" htmlFor="message">
                        <MessageCircle size={11} style={{ display: "inline", marginRight: 4 }} />
                        Message *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={6}
                        placeholder="Write your message here…"
                        value={form.message}
                        onChange={handleChange}
                        className={`field-input${errors.message ? " error" : ""}`}
                        style={{ resize: "vertical", minHeight: 120 }}
                      />
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        {errors.message ? (
                          <span className="field-error">{errors.message}</span>
                        ) : (
                          <span />
                        )}
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: form.message.length >= 20 ? "#a89060" : "#e07070",
                            marginTop: "0.3rem",
                          }}
                        >
                          {form.message.length} / min 20
                        </span>
                      </div>
                    </div>

                    {/* Email OTP Verification Box */}
                    {otpSent && (
                      <div
                        className="field-group"
                        style={{
                          background: "rgba(212, 160, 23, 0.08)",
                          border: "1px solid rgba(212, 160, 23, 0.28)",
                          borderRadius: 12,
                          padding: "1rem",
                          marginBottom: "1.25rem",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                          <label className="field-label" htmlFor="contact-otp" style={{ marginBottom: 0 }}>
                            <ShieldCheck size={12} style={{ display: "inline", marginRight: 4 }} />
                            Email Verification Code *
                          </label>
                          <button
                            type="button"
                            onClick={requestOtpCode}
                            disabled={otpSending || cooldown > 0}
                            style={{
                              background: "transparent",
                              border: "none",
                              color: cooldown > 0 ? "#a89060" : "#f0c040",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              cursor: cooldown > 0 ? "default" : "pointer",
                              padding: 0,
                            }}
                          >
                            {otpSending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                          </button>
                        </div>
                        {otpNotice && (
                          <p role="status" style={{ color: "#f5ead0", fontSize: "0.82rem", margin: "0 0 0.65rem" }}>
                            {otpNotice}
                          </p>
                        )}
                        <input
                          id="contact-otp"
                          name="code"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="Enter 6-digit OTP"
                          value={otpCode}
                          onChange={(e) => {
                            setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                            if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
                          }}
                          className={`field-input${errors.code ? " error" : ""}`}
                        />
                        {errors.code && <span className="field-error">{errors.code}</span>}
                      </div>
                    )}

                    {/* Submit */}
                    <button type="submit" className="submit-btn" disabled={loading || otpSending}>
                      {loading || otpSending ? (
                        <>
                          <div className="spinner" />
                          {otpSending ? "Sending Verification Code…" : "Sending…"}
                        </>
                      ) : otpSent ? (
                        <>
                          <Send size={16} />
                          Verify & Send Message
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          Verify Email & Send Message
                        </>
                      )}
                    </button>

                    <p
                      style={{
                        textAlign: "center",
                        color: "#a89060",
                        fontSize: "0.78rem",
                        marginTop: "1rem",
                      }}
                    >
                      We typically respond within 24 – 48 business hours.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* ── FAQ Quick Links ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 1.5rem 6rem",
          }}
        >
          {/* Divider */}
          <div
            style={{
              borderTop: "1px solid rgba(212,160,23,0.15)",
              paddingTop: "3rem",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "1.6rem",
                fontWeight: 600,
                color: "#f5ead0",
                marginBottom: "0.6rem",
              }}
            >
              Frequently Asked Questions
            </div>
            <p style={{ color: "#a89060", fontSize: "0.9rem", marginBottom: "1.8rem" }}>
              Find quick answers before reaching out to us.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.75rem",
                justifyContent: "center",
              }}
            >
              {faqs.map(({ q, path }) => (
                <Link key={q} to={path} className="faq-pill">
                  <ChevronLeft
                    size={13}
                    style={{ transform: "rotate(180deg)" }}
                  />
                  {q}
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
