import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  X,
  ShieldCheck,
  PenLine,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
  RotateCw,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { getPublicReviews, requestTrustCode, submitTrustEntry } from "@/services/reviewService";
import "./HomeTrust.css";

const SAMPLE_TESTIMONIALS = [
  {
    id: "sample-1",
    displayName: "Nisha Singh",
    message: "मैंने फोन पर अपनी जानकारी भरी और परिवार के साथ PDF शेयर की।",
    isSample: true,
  },
  {
    id: "sample-2",
    displayName: "Rohan Kumar",
    message: "I could compare designs before choosing one for my biodata.",
    isSample: true,
  },
  {
    id: "sample-3",
    displayName: "Kavya Sharma",
    message: "PDF डाउनलोड करने से पहले मैंने नाम और पढ़ाई की जानकारी जाँच ली।",
    isSample: true,
  },
];

function formatMonthYear(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

function getInitials(name = "") {
  return (
    String(name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => Array.from(w)[0])
      .join("")
      .toUpperCase() || "A"
  );
}

function SupportModal({ mode, close }) {
  const dialog = useRef(null);
  const review = mode === "review";

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Biodata");
  const [language, setLanguage] = useState("Hindi");
  const [rating, setRating] = useState(null);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [code, setCode] = useState("");

  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;

    const cleanName = displayName.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (review && !cleanName) {
      return setError("Enter a public display name.");
    }
    if (!cleanEmail) {
      return setError("Please enter a valid email address.");
    }
    if (cleanMsg.length < 5) {
      return setError("Please enter at least 5 characters.");
    }
    if (review && cleanMsg.length > 240) {
      return setError("Review must be at most 240 characters.");
    }
    if (review && !consent) {
      return setError("Please agree to publish your review on AGUAA.");
    }

    setBusy(true);
    setError("");
    try {
      if (!id) {
        const res = await requestTrustCode({ email: cleanEmail, mode });
        if (res?.id) {
          setId(res.id);
          setCooldown(Number(res.cooldownSeconds) || 45);
        } else {
          throw new Error("Unable to send verification code.");
        }
      } else {
        const payload = review
          ? {
              id,
              mode,
              email: cleanEmail,
              code: code.trim(),
              displayName: cleanName,
              message: cleanMsg,
              consent,
              publicationConsent: consent,
              rating,
            }
          : {
              id,
              mode,
              email: cleanEmail,
              code: code.trim(),
              topic,
              language,
              message: cleanMsg,
            };

        const res = await submitTrustEntry(payload);
        if (res?.ok && res?.id) {
          setDone(true);
        } else {
          throw new Error("Submission was not confirmed.");
        }
      }
    } catch (err) {
      if (err?.status === 429) {
        setError(err.message || "Too many attempts. Please wait and try again.");
      } else if (id && err?.status === 400) {
        setError(err.message || "Invalid or expired code. Check it or request a new code.");
      } else {
        setError(err?.message || "Service unavailable. Your text has been preserved — please retry.");
      }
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
        <button type="button" aria-label="Close" onClick={close} className="p-2">
          <X />
        </button>
      </div>

      {done ? (
        <div role="status" className="py-5 space-y-3">
          {review ? (
            <>
              <p className="font-semibold text-[#35101D] leading-relaxed">
                Thank you for sharing your experience! Your review has been submitted successfully and will appear after approval.
              </p>
              <p lang="hi" className="text-sm text-[#6a3420] leading-relaxed">
                अपना अनुभव साझा करने के लिए धन्यवाद। आपकी समीक्षा सफलतापूर्वक जमा हो गई है। स्वीकृति के बाद यह वेबसाइट पर दिखाई देगी।
              </p>
            </>
          ) : (
            <p>Question received. We’ll reply by email.</p>
          )}
          <button
            type="button"
            onClick={close}
            className="ag-submit mt-2"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-3.5 mt-3 text-sm">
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
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Priya S."
                maxLength={40}
              />
            </label>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label>
                Topic
                <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  {["Biodata", "PDF Download", "Templates", "Login", "Privacy", "Other"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    )
                  )}
                </select>
              </label>
              <label>
                Reply in
                <select name="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              maxLength={254}
              readOnly={!!id}
            />
          </label>

          {review && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#491126]">
                <span>Rating (Optional)</span>
                {rating !== null && (
                  <button
                    type="button"
                    onClick={() => setRating(null)}
                    className="text-[#781D3D] underline font-normal"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5" role="group" aria-label="Optional star rating">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const selected = rating !== null && starVal <= rating;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      aria-label={`Rate ${starVal} star${starVal > 1 ? "s" : ""}`}
                      aria-pressed={rating === starVal}
                      className="p-1.5 rounded-lg border border-[#deb777]/60 bg-white hover:bg-[#fff2d6] transition-colors"
                    >
                      <Star
                        size={18}
                        className={selected ? "fill-[#d4941e] text-[#d4941e]" : "text-[#b69884]"}
                      />
                    </button>
                  );
                })}
                {rating !== null && (
                  <span className="ml-2 text-xs text-[#6a3420] font-medium">{rating}/5</span>
                )}
              </div>
            </div>
          )}

          <label>
            {review ? "Your review" : "Your question"}
            <span className="float-right text-xs">
              {message.length}/{review ? 240 : 1500}
            </span>
            <textarea
              name="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                review
                  ? "What worked well? What could we improve?"
                  : "बताएं कि आपको कहाँ परेशानी हुई…"
              }
              rows={3}
              required
              minLength={5}
              maxLength={review ? 240 : 1500}
            />
          </label>

          {review && (
            <label className="flex items-start gap-2 text-xs leading-snug">
              <input
                type="checkbox"
                name="consent"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
                className="mt-0.5"
              />
              <span>I agree to publish my display name and review on AGUAA.</span>
            </label>
          )}

          {id && (
            <label>
              Enter the 6-digit code sent by email (valid for 10 minutes)
              <input
                key={id}
                autoFocus
                name="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="[0-9]{6}"
                maxLength={6}
              />
            </label>
          )}

          {error && (
            <div role="alert" className="text-red-800 bg-red-50 border border-red-200 rounded-lg p-2.5 text-xs">
              {error}
            </div>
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
                className="underline text-left text-xs"
                onClick={() => {
                  setId("");
                  setCode("");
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

function ReviewCard({ card }) {
  const [expanded, setExpanded] = useState(false);
  const text = String(card.message || "");
  const isLong = text.length > 145;
  const shownText = !isLong || expanded ? text : `${text.slice(0, 145).trimEnd()}…`;
  const dateLabel = !card.isSample ? formatMonthYear(card.approvedAt || card.createdAt) : "";

  return (
    <article className="ag-card">
      <header className="ag-card-head">
        <span className="ag-avatar" aria-hidden="true">
          {getInitials(card.displayName)}
        </span>
        <div className="min-w-0">
          <h3>{card.displayName}</h3>
          <div className="ag-card-meta">
            {card.isSample ? (
              <span>Sample review · उदाहरण</span>
            ) : (
              <>
                {card.emailVerified && (
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>Email verified</span>
                  </span>
                )}
                {dateLabel && <span>· {dateLabel}</span>}
              </>
            )}
          </div>
        </div>
      </header>

      {!card.isSample && typeof card.rating === "number" && card.rating >= 1 && card.rating <= 5 && (
        <div
          className="ag-stars-row"
          aria-label={`Rated ${card.rating} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((idx) => (
            <Star
              key={idx}
              size={14}
              aria-hidden="true"
              className={idx <= card.rating ? "fill-[#d4941e] text-[#d4941e]" : "text-[#d9b986]"}
            />
          ))}
        </div>
      )}

      <div className="ag-rule" aria-hidden="true">
        ✦
      </div>

      <blockquote>{shownText}</blockquote>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="ag-read-more"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </article>
  );
}

export default function HomeTrust() {
  const [mode, open] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  const touchStartX = useRef(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.reviews.public(),
    queryFn: ({ signal }) => getPublicReviews(signal),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    retry: 1,
  });

  // Determine responsive visible card count (3 desktop, 2 tablet, 1 mobile) and reduced motion
  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w < 640) setVisibleCount(1);
      else if (w < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    const motionMq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(Boolean(motionMq?.matches));
    const onVisChange = () => setTabHidden(document.visibilityState === "hidden");

    updateViewport();
    updateMotion();
    onVisChange();

    window.addEventListener("resize", updateViewport);
    document.addEventListener("visibilitychange", onVisChange);
    motionMq?.addEventListener?.("change", updateMotion);

    return () => {
      window.removeEventListener("resize", updateViewport);
      document.removeEventListener("visibilitychange", onVisChange);
      motionMq?.removeEventListener?.("change", updateMotion);
    };
  }, []);

  const realReviews = useMemo(() => {
    const list = Array.isArray(data) ? data : Array.isArray(data?.reviews) ? data.reviews : [];
    return list
      .filter((r) => r && typeof r.message === "string" && r.message.trim())
      .slice(0, 15);
  }, [data]);

  const samplesRetired = Boolean(data?.samplesRetired) || realReviews.length >= 3;

  // Compute display list strictly per Sample Replacement Rules
  const displayCards = useMemo(() => {
    if (isLoading || isError) return [];
    if (samplesRetired || realReviews.length >= 3) {
      return realReviews;
    }
    const neededSamples = 3 - realReviews.length;
    return [...realReviews, ...SAMPLE_TESTIMONIALS.slice(0, neededSamples)];
  }, [isLoading, isError, realReviews, samplesRetired]);

  const maxIndex = Math.max(0, displayCards.length - visibleCount);
  const clampedSlide = Math.min(slideIndex, maxIndex);

  const stepSlide = useCallback(
    (delta) => {
      if (maxIndex <= 0) return;
      setSlideIndex((prev) => {
        const cur = Math.min(prev, maxIndex);
        if (cur + delta < 0) return maxIndex;
        if (cur + delta > maxIndex) return 0;
        return cur + delta;
      });
    },
    [maxIndex]
  );

  // Autoplay every 5s when multiple steps exist and user/tab/focus/motion aren't pausing
  useEffect(() => {
    if (maxIndex <= 0 || userPaused || hoverPaused || focusPaused || tabHidden || reducedMotion) {
      return undefined;
    }
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [maxIndex, userPaused, hoverPaused, focusPaused, tabHidden, reducedMotion]);

  const hasGenuineReviews = realReviews.length > 0;
  const dotCount = maxIndex + 1;

  return (
    <>
      <section className="ag-stories" aria-labelledby="ag-feedback">
        <div className="ag-wrap">
          <div className="ag-title">
            <div>
              <small>✦ &nbsp; AGUAA COMMUNITY</small>
              <h2 id="ag-feedback">
                {hasGenuineReviews ? (
                  <>
                    What Our <em>Users Say</em>
                  </>
                ) : (
                  <>
                    Share Your <em>Experience</em>
                  </>
                )}
              </h2>
              <p lang="hi">
                {hasGenuineReviews
                  ? "हमारे उपयोगकर्ताओं के अनुभव"
                  : "बायोडाटा बनाने का आपका अनुभव कैसा रहा?"}
              </p>
            </div>
            <button type="button" className="ag-write" onClick={() => open("review")}>
              <PenLine size={17} aria-hidden="true" /> Write a review
            </button>
          </div>

          {isLoading ? (
            <div className="ag-carousel-viewport" aria-busy="true" aria-label="Loading reviews">
              <div className="ag-carousel-track" style={{ "--ag-slide": 0 }}>
                {[0, 1, 2].map((skeletonIdx) => (
                  <div
                    key={skeletonIdx}
                    className="ag-card animate-pulse min-h-[220px] opacity-80"
                  />
                ))}
              </div>
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="rounded-2xl border border-[#e6bb71]/45 bg-[#2b0915]/85 p-6 text-center space-y-3"
            >
              <p className="text-sm text-[#f7e3d0]">
                Unable to load community testimonials right now.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="ag-carousel-pause inline-flex items-center gap-2"
              >
                <RotateCw size={14} aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          ) : displayCards.length === 0 ? (
            <div className="rounded-2xl border border-[#e6bb71]/45 bg-[#2b0915]/80 p-8 text-center">
              <p className="text-base text-[#ffefd9]">
                No reviews are currently visible. Be the first to share your experience!
              </p>
            </div>
          ) : (
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Community testimonials"
              onMouseEnter={() => setHoverPaused(true)}
              onMouseLeave={() => setHoverPaused(false)}
              onFocus={() => setFocusPaused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setFocusPaused(false);
                }
              }}
              onTouchStart={(e) => {
                touchStartX.current = e.touches?.[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
                const dx = endX - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(dx) > 40) {
                  stepSlide(dx < 0 ? 1 : -1);
                }
              }}
            >
              <div className="ag-carousel-viewport">
                <div
                  className="ag-carousel-track"
                  style={{ "--ag-slide": clampedSlide }}
                >
                  {displayCards.map((card) => (
                    <ReviewCard key={card.id} card={card} />
                  ))}
                </div>
              </div>

              {maxIndex > 0 && (
                <div className="ag-carousel-controls" aria-label="Testimonial controls">
                  <button
                    type="button"
                    className="ag-carousel-btn"
                    aria-label="Previous review"
                    onClick={() => stepSlide(-1)}
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>

                  <div className="ag-carousel-dots" role="tablist" aria-label="Choose testimonial slide">
                    {Array.from({ length: dotCount }, (_, dotIdx) => (
                      <button
                        key={dotIdx}
                        type="button"
                        role="tab"
                        aria-selected={clampedSlide === dotIdx}
                        aria-current={clampedSlide === dotIdx ? "true" : "false"}
                        aria-label={`Slide ${dotIdx + 1}`}
                        onClick={() => setSlideIndex(dotIdx)}
                        className="ag-carousel-dot"
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    className="ag-carousel-btn"
                    aria-label="Next review"
                    onClick={() => stepSlide(1)}
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="ag-carousel-pause"
                    aria-pressed={userPaused}
                    aria-label={userPaused ? "Play testimonial carousel" : "Pause testimonial carousel"}
                    onClick={() => setUserPaused((p) => !p)}
                  >
                    {userPaused ? (
                      <>
                        <Play size={13} aria-hidden="true" />
                        <span>Play</span>
                      </>
                    ) : (
                      <>
                        <Pause size={13} aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <button
        type="button"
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

      {mode && <SupportModal mode={mode} close={() => open("")} />}
    </>
  );
}
