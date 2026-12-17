import { useState, useEffect, useRef } from "react";
import { X, ShieldCheck, PenLine, Headphones, ChevronLeft, ChevronRight } from "lucide-react";
import { API_URL } from "@/config/env";
import "./HomeTrust.css";

const api = (import.meta.env.VITE_TRUST_URL || `${API_URL}/trust`).replace(/\/$/, "");
const examples = [
  "मैंने फोन पर अपनी जानकारी भरी और परिवार के साथ PDF शेयर की।",
  "I could compare designs before choosing one for my biodata.",
  "PDF डाउनलोड करने से पहले मैंने नाम और पढ़ाई की जानकारी जाँच ली।",
];
function Support({ mode, close }) {
  const dialog = useRef(null);
  const review = mode === "review";
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (review && !data.displayName.trim())
      return setError("Enter a public display name.");
    if (data.message.trim().length < 5)
      return setError("Please enter at least 5 characters.");
    setBusy(true);
    setError("");
    try {
      const r = await fetch(api + (id ? "/submit" : "/code"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          id ? { ...data, id, mode } : { email: data.email, mode },
        ),
        signal: AbortSignal.timeout(18000),
      });
      const body = await r.json().catch(() => ({}));
      if (r.status === 429)
        return setError(body.message || "Too many attempts. Please wait and try again.");
      if (id && r.status === 400)
        return setError(
          body.message || "Invalid or expired code. Check it or request a new code.",
        );
      if (!r.ok)
        return setError(body.message || "Unable to complete request. Please try again.");
      if (id && body.ok) setDone(true);
      else if (!id && body.id) {
        setId(body.id);
        setCooldown(Number(body.cooldownSeconds) || 45);
      } else throw Error();
    } catch {
      setError("Service unavailable. Please try again later.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="ag-help-title"
      onCancel={close}
      className="ag-dialog"
    >
      <div className="ag-top">
        <span>{review ? <PenLine /> : <Headphones />}</span>
        <h2 id="ag-help-title" className="font-serif text-2xl">
          {review ? "Share your experience" : "How can we help?"}
        </h2>
        <button aria-label="Close" onClick={close} className="p-2">
          <X />
        </button>
      </div>
      {done ? (
        <p role="status" className="py-6">
          {review
            ? "Thank you. Your review is awaiting moderation."
            : "Question received. We’ll reply by email."}
        </p>
      ) : (
        <form onSubmit={submit} className="grid gap-4 mt-3 text-sm">
          <p>
            {review
              ? "अपना अनुभव लिखें।"
              : "अपना सवाल लिखें। हम ईमेल पर जवाब देंगे।"}{" "}
            Please leave out phone numbers, passwords and biodata details.
          </p>
          {review ? (
            <label>
              Public display name
              <input
                required
                name="displayName"
                placeholder="e.g. Priya S."
                maxLength={40}
              />
            </label>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label>
                Topic
                <select name="topic">
                  {[
                    "Biodata",
                    "PDF Download",
                    "Templates",
                    "Login",
                    "Privacy",
                    "Other",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Reply in
                <select name="language">
                  <option>Hindi</option>
                  <option>English</option>
                  <option>Hinglish</option>
                </select>
              </label>
            </div>
          )}
          <label>
            Email · private
            <input
              placeholder="you@example.com"
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
              readOnly={!!id}
            />
          </label>
          <label>
            {review ? "Your review" : "Your question"}
            <span className="float-right text-xs">
              {count}/{review ? 240 : 1500}
            </span>
            <textarea
              onChange={(e) => setCount(e.target.value.length)}
              placeholder={
                review
                  ? "What worked well? What could we improve?"
                  : "बताएं कि आपको कहाँ परेशानी हुई…"
              }
              rows={3}
              name="message"
              required
              minLength={5}
              maxLength={review ? 240 : 1500}
            />
          </label>
          {review && (
            <label>
              <input type="checkbox" name="consent" required /> I agree to
              publish my display name and review on AGUAA.
            </label>
          )}
          {id && (
            <label>
              Enter the 6-digit code sent by email (valid for 10 minutes)
              <input
                key={id}
                autoFocus
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="[0-9]{6}"
                maxLength={6}
              />
            </label>
          )}
          {error && (
            <p role="alert" className="text-red-800">
              {error}
            </p>
          )}
          <button disabled={busy} className="ag-submit">
            {busy
              ? "Please wait…"
              : !id
                ? "Send email code"
                : review
                  ? "Verify & submit review"
                  : "Verify & send question"}
          </button>
          {id && (
            <div className="grid gap-2">
              <p className="text-xs text-[#6a3420]">
                {cooldown > 0
                  ? `Verification code sent. You can request another code in ${cooldown}s.`
                  : "Verification code sent (valid for 10 minutes)."}
              </p>
              <button
                type="button"
                disabled={busy}
                className="underline text-left"
                onClick={() => {
                  setId("");
                  setError("");
                }}
              >
                Change email or request another code
              </button>
            </div>
          )}
        </form>
      )}
    </dialog>
  );
}
export default function HomeTrust() {
  const [reviews, setReviews] = useState([]);
  const [mode, open] = useState("");
  const notesRef = useRef(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const scrollTestimonial = (dir) => {
    const el = notesRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(2, slideIndex + dir));
    setSlideIndex(next);
    const card = el.children[next];
    if (card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };
  useEffect(() => {
    const c = new AbortController();
    fetch(api + "/reviews", { signal: c.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((rows) => {
        if (Array.isArray(rows))
          setReviews(
            rows
              .map((s) => (typeof s === "string" ? { message: s } : s))
              .filter((s) => typeof s?.message === "string" && s.message.trim())
              .slice(0, 3),
          );
      })
      .catch(() => {});
    return () => c.abort();
  }, []);
  return (
    <>
      <section className="ag-stories" aria-labelledby="ag-feedback">
        <div className="ag-wrap">
          <div className="ag-title">
            <div>
              <small>✦ &nbsp; AGUAA COMMUNITY</small>
              <h2 id="ag-feedback">
                {reviews.length ? "Your words, " : "Share your "}
                <em>{reviews.length ? "your stories" : "experience"}</em>
              </h2>
              <p lang="hi">बायोडाटा बनाने का आपका अनुभव कैसा रहा?</p>
            </div>
            <button className="ag-write" onClick={() => open("review")}>
              <PenLine size={17} /> Write a review
            </button>
          </div>
          <div
            ref={notesRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.clientWidth > 0) {
                const idx = Math.round(el.scrollLeft / Math.max(1, el.clientWidth * 0.85));
                setSlideIndex(Math.max(0, Math.min(2, idx)));
              }
            }}
            className="ag-notes"
          >
            {examples.map((s, i) => {
              const row = reviews[i],
                name =
                  (typeof row?.displayName === "string" &&
                    row.displayName.trim()) ||
                  (row
                    ? "Anonymous"
                    : ["Nisha Singh", "Rohan Kumar", "Kavya Sharma"][i]);
              return (
                <article key={i}>
                  <header>
                    <span aria-hidden="true">
                      {name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((w) => Array.from(w)[0])
                        .join("")}
                    </span>
                    <div>
                      <h3>{name}</h3>
                      <small>
                        {row ? (
                          <>
                            <ShieldCheck size={14} /> Email verified
                          </>
                        ) : (
                          "Sample review · उदाहरण"
                        )}
                      </small>
                    </div>
                  </header>
                  <div className="ag-rule" aria-hidden="true">
                    ✦
                  </div>
                  <blockquote>{row?.message || s}</blockquote>
                </article>
              );
            })}
          </div>
          <div className="ag-carousel-nav" aria-label="Testimonial controls">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => scrollTestimonial(-1)}
              disabled={slideIndex === 0}
            >
              <ChevronLeft size={18} />
            </button>
            <div className="ag-carousel-dots" aria-hidden="true">
              {[0, 1, 2].map((dot) => (
                <span key={dot} data-active={slideIndex === dot ? "true" : "false"} />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => scrollTestimonial(1)}
              disabled={slideIndex === 2}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
      <button
        className="ag-helper"
        aria-label="Ask AGUAA for help"
        aria-haspopup="dialog"
        onClick={() => open("help")}
      >
        <svg viewBox="0 0 60 60" width="48" aria-hidden="true">
          <circle cx="30" cy="30" r="29" fill="#ffe3ab" />
          <path fill="#391722" d="M9 40Q4 7 30 7T51 40L44 51H16Z" />
          <path fill="#8b203f" d="M10 50Q30 30 50 50Q30 68 10 50" />
          <path
            fill="#df986e"
            d="M14 25Q24 24 30 14Q36 24 46 25V31A16 16 0 0 1 14 31Z"
          />
          <circle cx="24" cy="30" r="2" />
          <circle cx="36" cy="30" r="2" />
          <circle cx="30" cy="24" r="1.7" fill="#941337" />
          <path
            d="M25 37Q30 42 35 37"
            stroke="#692136"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M10 30C10 0 50 0 50 30V38Q50 44 36 44M10 28V37M50 28V37"
            stroke="#bc7a19"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        Help
      </button>
      {mode && <Support mode={mode} close={() => open("")} />}
    </>
  );
}
