import HomeTrust from "@/features/reviews/components/HomeTrust";
import { createElement, useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";

import {
  Pause, Play,
  Sparkles,
  Heart,
  Shield,
  Smartphone,
  FileText,
  Download,

  ChevronDown,

  ArrowRight,

  MapPin,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-cards";


import { useQuery } from "@tanstack/react-query";
import { getPublicBiodatas } from "@/services/biodataService";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { CACHE } from "@/constants/limits";
import { calculateAgeFromDob } from "@/utils/slug";
import HomeDesigns from "@/features/templates/components/HomeDesigns";
import BiodataCard from "@/features/explore/components/BiodataCard";

import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
const serif = { fontFamily: '"Cormorant Garamond", Georgia, serif' };
const gold = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ffe29b] to-[#efb836] px-6 py-3 font-semibold text-[#32101a] hover:brightness-105 focus-visible:outline focus-visible:outline-offset-4";
const outline = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#d5ab67] px-6 py-3 font-semibold text-[#ffdf9b] hover:bg-white/10 focus-visible:outline focus-visible:outline-offset-4";
const guides = [
  [FileText, "Hindi biodata", "/hindi-biodata-maker"],
  [Heart, "Marriage biodata formats", "/biodata-format-for-marriage"],
  [Download, "Download a PDF", "/biodata-pdf-download"],
  [Sparkles, "Nikah biodata", "/muslim-marriage-biodata"],
  [MapPin, "Bihar & UP biodata", "/bihar-up-shaadi-biodata"],
  [FileText, "Biodata blog & guides", "/blog"],
];
const questions = [
  ["Is AGUAA free to use?", "You can create your marriage biodata and download the PDF for free."],
  ["What should I include in my biodata?", "Start with your name, city, education and work. Add a recent photo and the family details you want to share."],
  ["शादी का बायोडाटा कैसे बनाएं?", "Create Biodata पर टैप करें। अपना अकाउंट बनाएं, जानकारी भरें और फ़ोटो जोड़ें। फिर डिज़ाइन चुनकर PDF डाउनलोड करें।"],
  ["How do I share my biodata on WhatsApp?", "Download the PDF, open the chat and attach the saved file as a document."],
  ["Who can see a public profile?", "Visitors can see public profiles on AGUAA. Check the details and photo you include before making a profile public."],
  ["How do I get help?", "Use the Contact page to tell us where you got stuck. Please leave out passwords and personal documents."],
];

function heroEligible(p) {
  const filled = value => typeof value === "string" &&
    !/^(?:|n\/?a|none|null|undefined|unknown|not specified|[-–—]+)$/i.test(value.trim());
  const info = p?.personalInfo;
  const missing = v => [false, 0, "0", "false"].includes(v);
  if (!p?._id || missing(p.isPublic) || p.isPrivate === true || p.isDraft === true ||
      ["private","hidden","draft","unlisted"].includes(String(p.visibility).toLowerCase()) ||
      ["draft","incomplete","pending","rejected","blocked","inactive"].includes(String(p.status).toLowerCase()) ||
      missing(p.isComplete) || missing(p.isProfileComplete) ||
      missing(p.isCompleted) || missing(p.profileCompleted) ||
      !filled(info?.fullName) || !filled(info?.city)) return false;
  if (!filled(p.photoURL) || /placeholder|fallback|default[-_]?avatar|no[-_]?photo/i.test(p.photoURL) ||
      !filled(p.educationInfo?.highestQualification) || !filled(info.dob)) return false;
  if (!calculateAgeFromDob(info.dob)) return false;
  const percent = p.completionPercentage ?? p.profileCompletionPercentage;
  if (percent != null && Number(percent) !== 100) return false;
  return true;
}

function useReadyProfiles(rows) {
  const candidates = useMemo(() => {
    const seen = new Set();
    return (Array.isArray(rows) ? rows : []).filter(p => {
      if (!heroEligible(p) || seen.has(p._id)) return false;
      seen.add(p._id);
      return true;
    });
  }, [rows]);
  const [photos, setPhotos] = useState({});
  useEffect(() => {
    let active = true;
    const images = candidates.map(p => {
      const image = new Image();
      const finish = valid => {
        if (active) setPhotos(old => ({...old, [p._id]: {url:p.photoURL, valid}}));
      };
      image.onload = () => finish(image.naturalWidth >= 60 && image.naturalHeight >= 60);
      image.onerror = () => finish(false);
      image.src = p.photoURL;
      return image;
    });
    return () => {
      active = false;
      images.forEach(img => {img.onload = img.onerror = null;});
    };
  }, [candidates]);
  return {
    approved: candidates.filter(p => photos[p._id]?.url === p.photoURL && photos[p._id].valid),
    checking: candidates.some(p => photos[p._id]?.url !== p.photoURL),
  };
}

function BiodataHero({ currentUser, profiles, loading }) {
  const root = useRef(null);
  const video = useRef(null);
  const slider = useRef(null);
  const [clip, setClip] = useState(1);
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const count = profiles.length;
  const group = profiles.map(p => p._id).join(",");
  const [paused, setPaused] = useState(() => typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!navigator.connection?.saveData);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(!paused);
  const [videoReady, setVideoReady] = useState(false);
  const [manual, setManual] = useState(false);
  const [failed, setFailed] = useState(false);
  const playing = visible && !paused;

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setTimeout(() => setVideoReady(true), 450);
    return () => window.clearTimeout(timer);
  }, [paused]);

  useEffect(() => {
    let inView = true;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(root.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (!playing) node.pause();
    else node.play().catch(error => {
      if (error.name === "NotAllowedError") setPaused(true);
    });
  }, [playing, clip, started]);

  useEffect(() => {
    if (!playing || manual || hover || count < 2) return;
    const timer = window.setInterval(() => slider.current?.slideNext(), 4000);
    return () => window.clearInterval(timer);
  }, [playing, manual, hover, count, group]);

  const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-white";
  return (
    <section ref={root} aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#310e19] pt-[68px] text-white">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[68px] -z-10 bg-cover bg-center" style={{backgroundImage:"url('/hero-poster.webp')"}}>
        {started && videoReady && !failed && <video ref={video} muted playsInline preload="metadata"
          src={`/hero-${clip}.mp4`} poster={clip === 1 ? "/hero-poster.webp" : `/hero-poster-${clip}.webp`}
          className="h-full w-full object-cover"
          onEnded={() => setClip(n => n % 4 + 1)} onError={() => setFailed(true)} />}
        <div className="absolute inset-0 bg-[#220611]/60 lg:bg-transparent lg:bg-[linear-gradient(90deg,rgba(30,3,13,.91),rgba(44,7,17,.69)_46%,rgba(43,9,13,.31))]" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-start gap-6 sm:gap-10 px-4 pb-8 pt-4 sm:px-6 sm:pb-12 sm:pt-8 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pt-8">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 sm:py-2 rounded-full bg-[#1f1500]/80 border border-[#d4a017]/40 text-[#f0c040] text-sm mb-4 sm:mb-6 backdrop-blur-md shadow-[0_0_20px_rgba(212,160,23,0.2)]">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span className="tracking-wide uppercase font-medium text-xs">
                  Free marriage biodata maker
                </span>
              </div>

              {/* Primary H1: Instant paint without delayed opacity for optimal LCP */}
              <h1 id="hero-title"
                className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-white mb-3 sm:mb-4 leading-[1.1]"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Create your<br/>
                <span className="text-[#ffdb86] font-semibold">
                  Shaadi Biodata
                </span>{" "}
              </h1>

              <p className="mb-2 sm:mb-3 text-base sm:text-lg text-[#fff5df]" lang="hi">अपनी पसंद का डिज़ाइन चुनें और मुफ़्त PDF डाउनलोड करें।</p>
              <p className="mb-5 sm:mb-6 max-w-lg mx-auto lg:mx-0 text-sm sm:text-base leading-6 sm:leading-7 text-[#f5e2dc]">Sign up, add your details and share your biodata with family. You decide whether to list it publicly.</p>
              <div className="mb-6 sm:mb-8 flex flex-col justify-center gap-3 sm:gap-4 sm:flex-row lg:mb-12 lg:justify-start">
                <Link to={currentUser ? "/create" : "/signup?redirect=%2Fcreate"} className={action + " bg-gradient-to-r from-[#d69c18] to-[#ffcf39] text-[#201000] sm:py-4"}>
                  <Sparkles size={19} aria-hidden="true"/> Create Free Biodata
                </Link>
                <Link to="/templates" className={action + " border border-[#d4a017]/60 bg-black/40 text-[#ffda77] hover:bg-black/60 sm:py-4"}>
                  Browse Templates
                </Link>
              </div>
              <div className="flex justify-center gap-4 border-t border-[#d4a017]/30 pt-6 sm:gap-8 lg:justify-start">
                {[                  [FileText, "Biodata", "Templates"],
                  [Download, "PDF", "Download"],
                  [Shield, "Private", "By default"],
                ].map(([Icon,title,label]) => (
                  <div key={title} className="border-l border-amber-200/20 pl-4 first:border-0 first:pl-0 sm:pl-8">
                    <div className="flex items-center gap-1.5 text-base font-bold text-white sm:text-xl">{createElement(Icon,{size:17,className:"text-amber-300","aria-hidden":true})}{title}</div>
                    <div className="mt-1 text-[11px] uppercase tracking-wide text-amber-100">{label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className={count || loading ? "mx-auto w-full min-w-0 max-w-[300px] pt-4" : "hidden"} role="region" aria-label="Public biodata profiles">
              {count > 0 ? (
                <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
                  onFocusCapture={() => setManual(true)}>
                  <Swiper key={group} modules={[EffectCards]} effect="cards"
                    cardsEffect={{perSlideOffset: 8, perSlideRotate: 2, slideShadows: false}}
                    grabCursor={count > 1} allowTouchMove={count > 1} rewind speed={paused ? 0 : 500}
                    onSwiper={instance => {slider.current = instance; setIndex(instance.activeIndex); setManual(false);}}
                    onSliderFirstMove={() => setManual(true)}
                    onSlideChange={instance => setIndex(instance.activeIndex)}
                    className="w-full">
                    {profiles.map((profile,i) => (
                      <SwiperSlide key={profile._id} aria-hidden={i !== index}
                        className="rounded-2xl border border-[#d4a017]/35 bg-[#190d0d] shadow-xl">
                        <div className="[&>*]:min-h-[438px]"
                          ref={node => { if (node) node.inert = i !== index; }}>
                          <BiodataCard biodata={profile}/>
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              ) : loading ? <div className="min-h-64" aria-label="Loading profiles"/> : null}
            </div>
          </div>
                <button type="button" aria-label={paused ? "Play background and slides" : "Pause background and slides"}
                  onClick={() => {setStarted(true); setManual(false); setPaused(p => !p);}}
                  className="absolute right-3 bottom-20 z-20 inline-flex h-11 w-11 opacity-75 hover:opacity-100 items-center justify-center rounded-full border border-white/40 bg-black/50">
                  {paused ? <Play size={16}/> : <Pause size={16}/>}
                </button>
    </section>
  );
}

const HomePage = () => {
  const { currentUser } = useAuth();
  useSEO("/");
  const createRoute = currentUser ? "/create" : "/signup?redirect=%2Fcreate";

  // ── Public biodatas — React Query (homepage limits to 8 latest profiles) ──
  const {
    data: biodataResult,
    isLoading: loading,
    isError,
    error: queryError,
    refetch: refetchBiodatas,
  } = useQuery({
    queryKey: QUERY_KEYS.biodata.public({
      page: 1,
      limit: 8,
      search: "",
      filter: "All",
    }),
    queryFn: ({ signal }) => getPublicBiodatas({ page: 1, limit: 8, signal }),
    staleTime: CACHE.PUBLIC_BIODATAS_STALE_MS,
    gcTime: CACHE.GC_TIME_MS,
  });

  const error = isError
    ? queryError?.message || "Failed to load biodata profiles."
    : null;

  // Normalise: getPublicBiodatas returns { biodatas, data, ... } or plain array
  const biodatas = Array.isArray(biodataResult)
    ? biodataResult
    : (biodataResult?.biodatas ?? biodataResult?.data ?? []);
  const {approved,checking} = useReadyProfiles(biodatas);
  const featured = approved.slice(0, 4);
  return (
    <div className="min-h-screen bg-[#0f0a00] text-[#f5ead0] overflow-hidden font-['Inter',sans-serif] selection:bg-[#d4a017]/30 selection:text-[#f0c040]">
      <BiodataHero profiles={approved.slice(0,5)} loading={loading || checking}
        currentUser={currentUser} />

      <HomeDesigns user={currentUser}/>

      {/* ================= SECTION 1: WHY CHOOSE US ================= */}
      <section aria-labelledby="why-aguaa"
        className="aguaa-benefits border-y border-[#815037] bg-[#300f1b] py-10 text-[#fff8ee] sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="text-center">
            <div aria-hidden="true" className="mb-3 flex items-center justify-center gap-3 text-[#e6bb6d]">
              <span className="h-px w-12 bg-[#966744]" />
              <Heart size={16} strokeWidth={1.7} />
              <span className="h-px w-12 bg-[#966744]" />
            </div>
            <h2 id="why-aguaa" className="text-4xl font-semibold leading-tight sm:text-5xl"
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>
              Why choose <span className="text-[#ffdb8b]">AGUAA?</span>
            </h2>
            <p lang="hi" className="mx-auto mt-3 max-w-xl text-base leading-7 text-[#f4dfd7] sm:text-lg">
              अपनी पसंद का शादी का बायोडाटा मुफ़्त में बनाएं और परिवार के साथ साझा करें।
            </p>
          </div>
          <ul className="mx-auto mt-6 grid max-w-6xl list-none gap-4 p-0 md:mt-9 md:grid-cols-3 lg:gap-6">
            {[
              [Smartphone, "Create on your phone", "Add your photo, education and family details right from your phone."],
              [FileText, "Choose your design", "Pick a marriage biodata template that suits your style."],
              [Download, "Free PDF download", "Save a copy to print or send to your family on WhatsApp."],
            ].map(([Icon, title, description]) => (
              <li key={title} className="aguaa-benefit flex items-start gap-4 p-5 md:flex-col md:items-center md:gap-3 md:p-6 md:text-center lg:p-8">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#c89952] bg-gradient-to-tr from-[#d59b4a] via-[#ffe6ae] to-[#ecc37b] text-[#53152b]">
                  {createElement(Icon,{size:23,strokeWidth:1.65,"aria-hidden":true})}
                </span>
                <div>
                  <h3 className="text-xl font-semibold leading-7 text-[#fff8ee]">{title}</h3>
                  <p className="mt-2 text-base leading-7 text-[#f4dfd7]">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ================= SECTION 2: HOW IT WORKS ================= */}
      <section aria-labelledby="how-aguaa-works" className="bg-[#fff8ed] py-10 text-[#35111f] selection:bg-[#f1cf95] selection:text-[#35111f] sm:py-14 lg:py-16">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="how-aguaa-works" className="text-center text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#541429]"
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>
            How It Works
          </h2>
          <p lang="hi" className="mt-2 text-center text-base sm:text-lg text-[#714333]">चार आसान चरणों में अपना बायोडाटा बनाएं</p>
          <ol className="mx-auto mt-7 grid max-w-md list-none gap-y-5 p-0 lg:mt-10 lg:max-w-6xl lg:grid-cols-4">
            {[
              currentUser
                ? ["Start a biodata", "Tap Create Biodata to open the guided form.", "Create Biodata पर टैप करें।"]
                : ["Sign up for free", "Create a free account to keep your draft safe.", "अपना मुफ़्त अकाउंट बनाएं।"],
              ["Add your details", "Enter personal, education, and family details + photo.", "अपनी फ़ोटो लगाएं और पढ़ाई, काम व परिवार की जानकारी भरें।"],
              ["Choose a template", "Preview designs and verify your details.", "अपनी पसंद का डिज़ाइन चुनें और सारी जानकारी जाँच लें।"],
              ["Download your PDF", "Download your A4 PDF and share with family.", "PDF डाउनलोड करें और WhatsApp पर परिवार को भेजें।"],
            ].map(([title, eng, description], i) => (
              <li key={title} className="relative flex items-start gap-4 lg:flex-col lg:items-center lg:px-4 lg:text-center">
                {i < 3 && <span aria-hidden="true" className="absolute bottom-[-1.25rem] left-6 top-12 z-0 w-px bg-[#d4ae73] lg:bottom-auto lg:left-1/2 lg:top-6 lg:h-px lg:w-full" />}
                <span aria-hidden="true" className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#d7ae69] bg-[#5d1830] text-lg font-semibold text-[#ffe3a2] shadow-sm">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold leading-6 text-[#50152a]">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#5b4242]">{eng}</p>
                  <p lang="hi" className="mt-0.5 text-sm leading-6 text-[#6e4a4a]">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <Link to={currentUser ? "/create" : "/signup?redirect=%2Fcreate"}
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#66182f] px-7 py-3 font-semibold text-white hover:bg-[#471020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#66182f]">
              Create Biodata <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section id="explore" aria-labelledby="explore-heading" className="scroll-mt-20 border-y border-[#815037] bg-[#f5e7d7] py-12 sm:py-16"
        style={{backgroundImage:"radial-gradient(ellipse at top, #fffaf1, transparent 75%)"}}>
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="text-center">
            <div aria-hidden="true" className="flex items-center justify-center gap-3 text-[#934322]">
              <span className="h-px w-14 bg-[#aa7b4d]"/><Heart size={17}/><span className="h-px w-14 bg-[#aa7b4d]"/>
            </div>
            <h2 id="explore-heading" style={serif} className="mt-3 text-4xl font-semibold text-[#401022] sm:text-5xl">
              Explore <span className="italic text-[#781e38]">Profiles</span>
            </h2>
            <p className="mt-3 text-base leading-7 text-[#653d40]">Browse biodatas shared publicly on AGUAA.</p>
          </div>
          {featured.length ? (
            <>
              <ul className="mt-8 pt-3 flex snap-x snap-mandatory gap-4 sm:gap-5 overflow-x-auto px-2 pb-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
                {featured.map(profile => (
                  <li key={profile._id} className="w-[78%] max-w-[290px] shrink-0 snap-center sm:w-auto sm:max-w-none">
                    <BiodataCard biodata={profile}/>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-center text-xs font-medium text-[#781e38] sm:hidden">
                Swipe sideways to view more profiles →
              </p>
            </>
          ) : loading || checking ? (
            <div role="status" aria-label="Loading profiles" className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-[360px] rounded-2xl border border-[#d4a017]/25 bg-[#2a1200]/20 animate-pulse" />
              ))}
            </div>
          ) : (
            <div role="status" className="mt-7 text-center text-[#673042]">
              {error ? <button type="button" className="min-h-11 underline underline-offset-4 font-semibold" onClick={() => refetchBiodatas()}>Couldn’t load profiles. Try again</button>
                : "No complete public profiles to show yet."}
            </div>
          )}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to={createRoute} className={gold+" !bg-none bg-[#64172e] !text-white"}><Sparkles size={18} aria-hidden="true"/>Create Biodata</Link>
            <Link to="/explore" className={outline+" !text-[#651932] border-[#945e46]"}>View Profiles <ArrowRight size={18} aria-hidden="true"/></Link>
          </div>
        </div>
      </section>

      <aside className="flex flex-wrap items-center justify-center gap-4 bg-[#401424] px-6 py-7 text-center">
        <Shield aria-hidden="true" className="text-[#ffdb83]"/>
        <p className="max-w-2xl text-base text-white">New biodatas start private. Turn on public listing only if you want visitors to see your profile.</p>
        <Link to="/privacy" className="py-2 text-[#ffdb83] underline underline-offset-4">Privacy policy</Link>
      </aside>
      <div className="bg-[#fff8ed] text-[#421629] selection:bg-[#f4d49b] selection:text-[#35111f]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-16">
          <section aria-labelledby="guide-title">
            <h2 id="guide-title" style={serif} className="text-4xl font-semibold">Biodata guides</h2>
            <p className="mt-3 leading-7 text-[#67464b]">Find a format for your family, from Hindi marriage biodata to a Nikah profile.</p>
            <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
              {guides.map(([Icon, label, to]) => (
                <li key={to}>
                  <Link to={to} className="flex h-full min-h-16 items-center gap-3 rounded-xl border border-[#dfc4a1] bg-white/70 p-4 text-sm font-semibold text-[#62182e] hover:border-[#9f6129] hover:bg-white">
                    {createElement(Icon,{size:20,className:"shrink-0 text-[#995d25]","aria-hidden":true})}{label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
            <h2 id="faq-title" style={serif} className="text-4xl font-semibold">Frequently asked questions</h2>
            <div className="mt-4 divide-y divide-[#e0c8ae] border-y border-[#e0c8ae]">
              {questions.map(([q,a],i) => (
                <details key={q} className="group" lang={i === 2 ? "hi" : "en"}>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                    {q}<ChevronDown aria-hidden="true" size={18} className="shrink-0 group-open:rotate-180"/>
                  </summary>
                  <p className="pb-5 leading-7 text-[#634449]">{a}{i === 5 && <Link to="/contact" className="ml-2 font-semibold underline underline-offset-4">Contact us</Link>}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
      <section aria-labelledby="start-title" className="border-y border-[#936439] bg-gradient-to-r from-[#310f1b] via-[#59182c] to-[#310f1b] px-5 py-12 text-center sm:py-16">
        <Sparkles aria-hidden="true" className="mx-auto mb-4 text-[#ffda8a]" size={26}/>
        <h2 id="start-title" style={serif} className="text-4xl font-semibold text-white sm:text-5xl">Create your <span className="italic text-[#ffda8a]">Shaadi Biodata</span></h2>
        <p lang="hi" className="mt-3 text-lg text-[#fff3e2]">अपना बायोडाटा बनाएं और मुफ़्त में PDF डाउनलोड करें।</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={createRoute} className={gold}>Create Biodata <ArrowRight aria-hidden="true" size={18}/></Link>
          <Link to="/templates" className={outline}>View Templates</Link>
        </div>
      </section>
      <HomeTrust/>
    </div>
  );
};

export default HomePage;
