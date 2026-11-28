import React, { useState, useEffect, useRef, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  Eye,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  Printer,
  ShieldCheck,
  ArrowRight,
  Palette,
  CheckCircle2,
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { useAuth } from '../hooks/useAuth';
import { apiGetMyBiodatas } from '../api/client';
import {
  OFFICIAL_TEMPLATES,
  TEMPLATE_COMPONENTS,
  getTemplateById,
  getAdjacentTemplate,
} from '../constants/templates';
import Button from '../components/ui/Button';

/* ── Realistic sample biodata for interactive modal preview ── */
const SAMPLE_BIODATA = {
  isPublic: true,
  photoURL: '',
  personalInfo: {
    fullName: 'Arjun Kumar Sharma',
    dob: '1997-03-15',
    height: "5'10\"",
    weight: '72 kg',
    maritalStatus: 'Unmarried',
    city: 'Patna',
    religion: 'Hindu',
    caste: 'Brahmin',
    gotra: 'Kashyap',
    zodiac: 'Pisces',
    complexion: 'Fair',
    motherTongue: 'Hindi',
    languagesKnown: ['Hindi', 'English', 'Bhojpuri'],
  },
  educationInfo: {
    highestQualification: 'B.Tech (Computer Science)',
    college: 'NIT Patna',
    passingYear: '2019',
    occupation: 'Senior Software Engineer',
    employer: 'TCS / Tech Solutions, Bangalore',
    annualIncome: '₹14 LPA',
    careerDescription:
      'Working as a Senior Full Stack Engineer. Passionate about technology, building scalable web platforms, and continuous learning.',
  },
  familyInfo: {
    fatherName: 'Ramesh Kumar Sharma',
    fatherOccupation: 'Government Officer (Retired)',
    motherName: 'Sunita Sharma',
    motherOccupation: 'Homemaker',
    nativePlace: 'Bhagalpur, Bihar',
    familyType: 'Joint Family',
    familyStatus: 'Upper Middle Class',
    brothersCount: 1,
    sistersCount: 1,
    familyValues: ['Respect', 'Education', 'Tradition', 'Humility'],
    familyDescription:
      'A traditional and respected family deeply rooted in cultural values with an open modern mindset. We value warmth, education, and mutual respect.',
  },
  preferences: {
    bio: 'A simple, ambitious, and family-oriented person who values honest communication, cultural traditions, and personal growth.',
    partnerExpectations:
      'Looking for an educated, kind-hearted life partner from a cultured family background who values mutual respect, family togetherness, and happiness.',
    hobbies: ['Reading Books', 'Travel & Nature', 'Cooking', 'Cricket'],
    contactName: 'Ramesh Kumar Sharma (Father)',
    contactPhone: '+91 98765 43210',
    contactEmail: 'ramesh.sharma@email.com',
  },
};

/* ── Filter categories ── */
const CATEGORIES = [
  { id: 'all', label: 'All Designs (5)' },
  { id: 'royal', label: 'Royal & Heritage' },
  { id: 'modern', label: 'Modern & Minimal' },
  { id: 'romantic', label: 'Floral & Romantic' },
];

/* ── Category mapping helper ── */
const matchesCategory = (templateId, cat) => {
  if (cat === 'all') return true;
  if (cat === 'royal') return templateId === 'default' || templateId === 'royal-gold';
  if (cat === 'modern') return templateId === 'elegant-minimal' || templateId === 'modern-premium';
  if (cat === 'romantic') return templateId === 'floral-wedding';
  return true;
};

/* ═══════════════════════════════════════════════════════════════
   TEMPLATES PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function TemplatesPage() {
  useSEO('/templates');
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [activeCategory, setActiveCategory] = useState('all');
  const [previewTemplateId, setPreviewTemplateId] = useState(null);
  const [modalScale, setModalScale] = useState(0.8);
  const [contentHeight, setContentHeight] = useState(1123);
  const [userBiodatas, setUserBiodatas] = useState([]);
  const [selectModalTemplate, setSelectModalTemplate] = useState(null);

  const modalViewportRef = useRef(null);
  const modalContentRef = useRef(null);

  // ── Fetch user's biodatas if logged in ──
  useEffect(() => {
    if (!currentUser) return;
    let isMounted = true;
    apiGetMyBiodatas()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setUserBiodatas(data);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  // ── Modal responsive scale calculator ──
  useEffect(() => {
    if (!previewTemplateId) return;

    const calcScale = () => {
      if (!modalViewportRef.current) return;
      const containerWidth = modalViewportRef.current.clientWidth - 32;
      // standard A4 preview width is 794px
      const scale = Math.min(0.9, Math.max(0.35, containerWidth / 794));
      setModalScale(scale);
    };

    const timer = setTimeout(calcScale, 50);
    window.addEventListener('resize', calcScale);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calcScale);
    };
  }, [previewTemplateId]);

  // ── Modal canvas height observer to remove trailing scale whitespace ──
  useEffect(() => {
    if (!previewTemplateId || !modalContentRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) {
          setContentHeight(entry.contentRect.height);
        }
      }
    });
    observer.observe(modalContentRef.current);
    return () => observer.disconnect();
  }, [previewTemplateId]);

  // ── Keyboard navigation for preview modal ──
  useEffect(() => {
    if (!previewTemplateId) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewTemplateId(null);
      if (e.key === 'ArrowRight') setPreviewTemplateId((id) => getAdjacentTemplate(id, 'next').id);
      if (e.key === 'ArrowLeft') setPreviewTemplateId((id) => getAdjacentTemplate(id, 'prev').id);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewTemplateId]);

  // ── Handle "Use This Template" Action ──
  const handleUseTemplate = (template) => {
    // If not logged in, take them to /create with template preset (ProtectedRoute preserves auth state)
    if (!currentUser) {
      navigate(`/create?template=${template.id}`);
      return;
    }

    // If logged in and has biodatas, give option or navigate
    if (userBiodatas.length === 1) {
      navigate(`/preview/${userBiodatas[0]._id}/${template.id}`);
    } else if (userBiodatas.length > 1) {
      setSelectModalTemplate(template);
    } else {
      navigate(`/create?template=${template.id}`);
    }
  };

  const activeModalTemplate = previewTemplateId ? getTemplateById(previewTemplateId) : null;
  const ActiveModalComponent = previewTemplateId ? TEMPLATE_COMPONENTS[previewTemplateId] : null;

  const filteredTemplates = OFFICIAL_TEMPLATES.filter((t) => matchesCategory(t.id, activeCategory));

  return (
    <div className="min-h-screen bg-[#0a0500] text-[#f5ead0] font-['DM_Sans',sans-serif] relative overflow-x-hidden pt-20 pb-20">
      {/* ── Background Ambience ── */}
      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(ellipse_at_top,_rgba(212,160,23,0.12)_0%,_transparent_70%)] blur-3xl" />
        <div className="absolute bottom-1/4 right-5 w-[500px] h-[500px] bg-[radial-gradient(circle,_rgba(122,11,11,0.08)_0%,_transparent_65%)] blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #d4a017 0px, #d4a017 1px, transparent 1px, transparent 40px)',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── Hero Section ── */}
        <div className="text-center max-w-3xl mx-auto mb-14 pt-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-950/40 border border-yellow-700/30 text-yellow-400 text-xs uppercase tracking-widest font-semibold mb-4 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Matrimonial Collection</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-wide leading-tight mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Handcrafted Marriage <span className="text-gradient-gold">Biodata Templates</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[#a89060] text-sm sm:text-base leading-relaxed font-light max-w-2xl mx-auto"
          >
            Select from our royal, modern, and traditional matrimonial layouts. Designed specifically for
            marriages in Bihar, Uttar Pradesh, and Jharkhand with dignified A4 print formatting and instant WhatsApp
            sharing.
          </motion.p>

          {/* ── Category Filter Pills ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center flex-wrap gap-2 sm:gap-3 mt-8"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#d4a017] to-[#f0c040] text-black font-semibold shadow-[0_4px_16px_rgba(212,160,23,0.35)] scale-105'
                      : 'bg-black/40 text-gray-400 border border-yellow-900/30 hover:border-yellow-600/50 hover:text-yellow-300'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* ── Templates Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {filteredTemplates.map((template, idx) => {
            return (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group rounded-2xl bg-[#140a04]/90 border border-yellow-900/30 hover:border-yellow-600/60 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_12px_40px_rgba(212,160,23,0.12)] hover:-translate-y-1.5"
              >
                {/* ── Interactive Visual Mockup Header ── */}
                <div
                  className="relative h-64 sm:h-72 overflow-hidden flex flex-col justify-between p-5 cursor-pointer select-none"
                  onClick={() => setPreviewTemplateId(template.id)}
                  style={{
                    background:
                      template.id === 'default'
                        ? 'linear-gradient(135deg, #2b0000 0%, #160000 60%, #0d0000 100%)'
                        : template.id === 'royal-gold'
                        ? 'linear-gradient(135deg, #3d0800 0%, #200400 60%, #110200 100%)'
                        : template.id === 'elegant-minimal'
                        ? 'linear-gradient(135deg, #242424 0%, #141414 60%, #0a0a0a 100%)'
                        : template.id === 'floral-wedding'
                        ? 'linear-gradient(135deg, #381a17 0%, #24110e 60%, #140807 100%)'
                        : 'linear-gradient(135deg, #1f1b14 0%, #0f0c08 60%, #050403 100%)',
                  }}
                >
                  {/* Subtle decorative grid/arch pattern */}
                  <div
                    className="absolute inset-0 opacity-15 pointer-events-none"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 30%, rgba(212,160,23,0.3) 0%, transparent 60%)',
                    }}
                  />

                  {/* Top Badges */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm"
                      style={{
                        background: 'rgba(212,160,23,0.15)',
                        border: '1px solid rgba(212,160,23,0.4)',
                        color: '#f0c040',
                      }}
                    >
                      {template.badge}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                      {template.isPaid ? (template.price ? `₹${template.price}` : 'Premium') : '100% Free'}
                    </span>
                  </div>

                  {/* Stylized Miniature A4 Representation */}
                  <div className="relative z-10 my-auto flex justify-center items-center">
                    <div
                      className="w-44 h-32 rounded-lg shadow-2xl p-3 flex flex-col justify-between border relative overflow-hidden transition-transform duration-300 group-hover:scale-105"
                      style={{
                        background:
                          template.id === 'elegant-minimal'
                            ? '#ffffff'
                            : template.id === 'floral-wedding'
                            ? '#FCF8F5'
                            : template.id === 'modern-premium'
                            ? '#050505'
                            : template.id === 'royal-gold'
                            ? 'linear-gradient(to bottom, #2b0000, #170000)'
                            : '#140202',
                        borderColor:
                          template.id === 'elegant-minimal'
                            ? '#d1d5db'
                            : template.id === 'floral-wedding'
                            ? '#D49B90'
                            : template.id === 'modern-premium'
                            ? 'rgba(212, 175, 55, 0.35)'
                            : template.id === 'royal-gold'
                            ? '#D4AF37'
                            : '#855e14',
                        color:
                          template.id === 'elegant-minimal'
                            ? '#111111'
                            : template.id === 'floral-wedding'
                            ? '#5A4C46'
                            : '#f5ead0',
                      }}
                    >
                      {/* Distinct template micro-accent */}
                      {template.id === 'elegant-minimal' && (
                        <div className="absolute top-0 left-0 right-0 h-1 bg-black" />
                      )}
                      {template.id === 'royal-gold' && (
                        <svg
                          viewBox="0 0 100 20"
                          preserveAspectRatio="none"
                          className="absolute top-0 left-0 w-full h-5 opacity-60 pointer-events-none"
                        >
                          <path d="M 0 20 Q 25 0 50 20 Q 75 0 100 20" fill="none" stroke="#D4AF37" strokeWidth="1.2" />
                        </svg>
                      )}
                      {template.id === 'floral-wedding' && (
                        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#D49B90]/25 border border-[#A3B19B]/40 pointer-events-none" />
                      )}
                      {template.id === 'modern-premium' && (
                        <div className="absolute top-2 left-3 w-5 h-0.5 bg-[#D4AF37]" />
                      )}

                      {/* Mini Header Line */}
                      <div
                        className={`text-center pb-1 ${
                          template.id === 'elegant-minimal'
                            ? 'border-b border-gray-200 mt-1'
                            : template.id === 'floral-wedding'
                            ? 'border-b border-[#D49B90]/30'
                            : 'border-b border-yellow-700/25'
                        }`}
                      >
                        <p
                          className={`text-[10px] font-bold tracking-wider truncate ${
                            template.id === 'floral-wedding' ? 'italic font-serif' : 'font-serif'
                          }`}
                          style={{
                            color:
                              template.id === 'elegant-minimal'
                                ? '#111111'
                                : template.id === 'floral-wedding'
                                ? '#D49B90'
                                : template.id === 'modern-premium'
                                ? '#F3E5AB'
                                : '#eab308',
                          }}
                        >
                          {template.id === 'default'
                            ? '✦ Marriage Biodata ✦'
                            : template.id === 'royal-gold'
                            ? 'Royal Marriage Profile'
                            : template.id === 'elegant-minimal'
                            ? 'BIODATA PROFILE'
                            : template.id === 'floral-wedding'
                            ? 'Wedding Biodata'
                            : 'Exclusive Profile'}
                        </p>
                      </div>

                      {/* Mini Mock Layout Rows */}
                      <div className="space-y-1.5 py-1">
                        <div className="flex items-center gap-1.5">
                          <div
                            className={`w-5 h-5 flex-shrink-0 ${
                              template.id === 'floral-wedding' || template.id === 'default'
                                ? 'rounded-full'
                                : template.id === 'royal-gold'
                                ? 'rounded-t-full'
                                : 'rounded-sm'
                            }`}
                            style={{
                              background:
                                template.id === 'elegant-minimal'
                                  ? '#e5e7eb'
                                  : template.id === 'floral-wedding'
                                  ? '#F7DFDA'
                                  : template.id === 'modern-premium'
                                  ? 'rgba(212,175,55,0.2)'
                                  : 'rgba(212,160,23,0.3)',
                            }}
                          />
                          <div className="space-y-0.5 flex-1">
                            <div
                              className="h-1.5 rounded w-3/4"
                              style={{
                                background:
                                  template.id === 'elegant-minimal'
                                    ? '#111827'
                                    : template.id === 'floral-wedding'
                                    ? '#D49B90'
                                    : '#d4af37',
                              }}
                            />
                            <div className="h-1 rounded w-1/2 opacity-40 bg-current" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1 pt-0.5">
                          <div className="h-1 rounded opacity-30 bg-current" />
                          <div className="h-1 rounded opacity-30 bg-current" />
                        </div>
                      </div>

                      {/* Mini Footer Accent */}
                      <div className="text-[7px] text-center opacity-65 uppercase tracking-widest font-mono truncate">
                        {template.name}
                      </div>
                    </div>
                  </div>

                  {/* Hover Overlay Pill */}
                  <div className="relative z-10 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-yellow-600/40 text-yellow-300 text-xs font-medium backdrop-blur-sm group-hover:border-yellow-400 group-hover:bg-yellow-950/70 transition-all">
                      <Eye className="w-3.5 h-3.5 text-yellow-400" />
                      <span>Click to Preview Layout</span>
                    </span>
                  </div>
                </div>

                {/* ── Card Body & Details ── */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <h3
                        className="text-xl font-bold text-white tracking-wide"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        {template.name}
                      </h3>
                    </div>

                    <p className="text-xs text-[#d4af37] font-medium mb-3">{template.tagline}</p>

                    <p className="text-xs text-[#a89060] leading-relaxed mb-5 font-light line-clamp-2">
                      {template.description}
                    </p>

                    {/* Feature Pills */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className="inline-flex items-center gap-1 text-[11px] text-gray-300 bg-black/40 px-2.5 py-1 rounded-md border border-yellow-900/20">
                        <Printer className="w-3 h-3 text-[#d4a017]" />
                        <span>A4 Print Ready</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-gray-300 bg-black/40 px-2.5 py-1 rounded-md border border-yellow-900/20">
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Gotra &amp; Family</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-gray-300 bg-black/40 px-2.5 py-1 rounded-md border border-yellow-900/20">
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Bilingual (EN/HI)</span>
                      </span>
                    </div>
                  </div>

                  {/* ── Action Buttons ── */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-yellow-900/20">
                    <button
                      onClick={() => setPreviewTemplateId(template.id)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-yellow-300 border border-yellow-700/40 bg-yellow-950/20 hover:bg-yellow-900/40 transition-all hover:border-yellow-500"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      onClick={() => handleUseTemplate(template)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#d4a017] to-[#f0c040] hover:brightness-110 shadow-[0_4px_16px_rgba(212,160,23,0.3)] transition-all active:scale-95"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Use Design</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Key Highlights / Feature Strip ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-8 rounded-2xl bg-black/50 border border-yellow-900/30 mb-16 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-950/60 border border-yellow-700/40 flex items-center justify-center text-yellow-400 mb-3">
              <Printer className="w-5 h-5" />
            </div>
            <h4
              className="text-base font-semibold text-white mb-1"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Pixel-Perfect A4 Format
            </h4>
            <p className="text-xs text-[#a89060] font-light max-w-xs">
              Every design is meticulously engineered to fit standard A4 paper with zero clipping for printing and PDF
              download.
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-950/60 border border-yellow-700/40 flex items-center justify-center text-yellow-400 mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4
              className="text-base font-semibold text-white mb-1"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Traditional Cultural Fields
            </h4>
            <p className="text-xs text-[#a89060] font-light max-w-xs">
              Includes auspicious headers, Gotra, Kul, Nanihal, horoscope, Manglik status, and complete family
              background.
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-950/60 border border-yellow-700/40 flex items-center justify-center text-yellow-400 mb-3">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h4
              className="text-base font-semibold text-white mb-1"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              100% Free Without Watermarks
            </h4>
            <p className="text-xs text-[#a89060] font-light max-w-xs">
              Create, download, and share as many biodata copies as you need. No hidden fees or watermarks on your PDF.
            </p>
          </div>
        </div>

        {/* ── Bottom Call To Action ── */}
        <div className="text-center py-12 px-6 rounded-2xl bg-gradient-to-b from-[#1a0c04] to-[#0a0500] border border-yellow-700/30">
          <h2
            className="text-2xl sm:text-3xl font-bold text-white mb-3"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Ready to Create Your Marriage Biodata?
          </h2>
          <p className="text-sm text-[#a89060] max-w-md mx-auto mb-6 font-light">
            Fill in your details in 5 minutes and generate a beautiful, dignified matrimonial biodata for your family.
          </p>
          <Link to="/create">
            <Button variant="gold" size="lg" className="shadow-[0_4px_24px_rgba(212,160,23,0.4)] px-8">
              <Sparkles className="w-4 h-4 mr-2" />
              <span>Create Free Biodata Now</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          INTERACTIVE FULLSCREEN SAMPLE PREVIEW MODAL
          ═══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {previewTemplateId && activeModalTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-md"
          >
            {/* ── Modal Sticky Top Bar ── */}
            <header
              className="px-4 sm:px-6 py-3 border-b border-yellow-900/30 flex items-center justify-between gap-4 flex-shrink-0"
              style={{ background: 'rgba(20, 6, 3, 0.96)' }}
            >
              {/* Left: Template Info */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPreviewTemplateId(null)}
                  className="p-1.5 rounded-lg bg-yellow-950/40 border border-yellow-800/30 text-yellow-400 hover:text-yellow-200 transition-colors"
                  aria-label="Close Preview"
                >
                  <X className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <h3
                      className="text-base sm:text-lg font-bold text-white truncate"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      {activeModalTemplate.name}
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-300">
                      {activeModalTemplate.isPaid ? (activeModalTemplate.price ? `₹${activeModalTemplate.price}` : 'Premium') : 'Free'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#a89060] hidden sm:block truncate max-w-sm">
                    {activeModalTemplate.tagline}
                  </p>
                </div>
              </div>

              {/* Center: Template Switcher Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-black/60 border border-yellow-800/40">
                <button
                  onClick={() => setPreviewTemplateId((id) => getAdjacentTemplate(id, 'prev').id)}
                  aria-label="Previous Template"
                  className="p-1 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-950/60 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-yellow-300/90 font-medium px-2 min-w-[80px] text-center">
                  {OFFICIAL_TEMPLATES.findIndex((t) => t.id === previewTemplateId) + 1} /{' '}
                  {OFFICIAL_TEMPLATES.length}
                </span>
                <button
                  onClick={() => setPreviewTemplateId((id) => getAdjacentTemplate(id, 'next').id)}
                  aria-label="Next Template"
                  className="p-1 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-950/60 rounded-full transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Right: CTA */}
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    const chosen = activeModalTemplate;
                    setPreviewTemplateId(null);
                    handleUseTemplate(chosen);
                  }}
                  variant="gold"
                  size="sm"
                  className="text-xs font-bold !px-4 shadow-gold-glow"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  <span>Use This Template</span>
                </Button>
              </div>
            </header>

            {/* ── Modal Canvas Preview Area ── */}
            <main
              ref={modalViewportRef}
              onClick={(e) => { if (e.target === e.currentTarget) setPreviewTemplateId(null); }}
              className="flex-1 w-full overflow-y-auto overflow-x-hidden p-4 sm:p-6 flex flex-col items-center justify-start"
            >
              <div className="flex items-center gap-2 mb-3 text-[11px] text-[#a89060] font-mono bg-black/50 px-3 py-1 rounded-full border border-yellow-900/30">
                <Eye className="w-3 h-3 text-yellow-500" />
                <span>Live Sample Preview · A4 Print Scale ({Math.round(modalScale * 100)}%)</span>
              </div>

              <div
                className="relative transition-all duration-200 ease-out"
                style={{
                  width: `${Math.round(794 * modalScale)}px`,
                  height: `${Math.round(contentHeight * modalScale)}px`,
                }}
              >
                <div
                  ref={modalContentRef}
                  className="shadow-[0_20px_70px_rgba(0,0,0,0.95)] border border-yellow-900/40 rounded-sm overflow-hidden"
                  style={{
                    width: '794px',
                    transform: `scale(${modalScale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <Suspense
                    fallback={
                      <div className="w-[794px] h-[1123px] bg-[#140000] flex flex-col items-center justify-center gap-3">
                        <div className="w-10 h-10 border-2 border-yellow-700/40 border-t-yellow-500 rounded-full animate-spin" />
                        <span className="text-xs text-yellow-600 uppercase tracking-widest font-mono">
                          Rendering Preview…
                        </span>
                      </div>
                    }
                  >
                    {ActiveModalComponent && <ActiveModalComponent biodata={SAMPLE_BIODATA} />}
                  </Suspense>
                </div>
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════════════
          SELECT BIODATA MODAL (For users with multiple biodatas)
          ═══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectModalTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => { if (e.target === e.currentTarget) setSelectModalTemplate(null); }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          >
            <div className="w-full max-w-md bg-[#160b04] border border-yellow-700/40 rounded-2xl p-6 shadow-2xl relative">
              <button
                onClick={() => setSelectModalTemplate(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <Palette className="w-5 h-5 text-yellow-400" />
                <h3
                  className="text-lg font-bold text-white"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Apply "{selectModalTemplate.name}"
                </h3>
              </div>
              <p className="text-xs text-[#a89060] mb-5">
                Select one of your existing biodata profiles to preview or generate with this template:
              </p>

              <div className="space-y-2.5 max-h-60 overflow-y-auto mb-5 pr-1">
                {userBiodatas.map((bio) => {
                  const bioName = bio.personalInfo?.fullName || 'Untitled Biodata';
                  return (
                    <button
                      key={bio._id}
                      onClick={() => {
                        navigate(`/preview/${bio._id}/${selectModalTemplate.id}`);
                        setSelectModalTemplate(null);
                      }}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-black/40 border border-yellow-900/30 hover:border-yellow-600/60 hover:bg-yellow-950/30 text-left transition-all group"
                    >
                      <div className="truncate pr-2">
                        <p className="text-sm font-semibold text-white group-hover:text-yellow-300 truncate">
                          {bioName}
                        </p>
                        <p className="text-[11px] text-[#a89060] truncate">
                          {bio.personalInfo?.city || 'India'} · {bio.personalInfo?.caste || 'Biodata'}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-yellow-500 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all flex-shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-yellow-900/20 flex items-center justify-between">
                <button
                  onClick={() => {
                    navigate(`/create?template=${selectModalTemplate.id}`);
                    setSelectModalTemplate(null);
                  }}
                  className="text-xs text-yellow-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Create new biodata instead</span>
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectModalTemplate(null)}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
