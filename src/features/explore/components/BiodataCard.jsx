import './BiodataCard.css';
import { Link } from 'react-router-dom';
import { MapPin, GraduationCap, ExternalLink, Heart, Sparkles, Clock, XCircle } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { generateProfileSlug, calculateAgeFromDob } from '@/utils/slug';
import { safeStr, safeTrim, safeInitials } from '@/utils/safeData';

const BiodataCard = ({ biodata, requestStatus = null }) => {
  const { currentUser } = useAuth();
  const safeBiodata = biodata && typeof biodata === 'object' ? biodata : {};
  const _id = safeBiodata._id;
  const personalInfo = safeBiodata.personalInfo && typeof safeBiodata.personalInfo === 'object' ? safeBiodata.personalInfo : {};
  const educationInfo = safeBiodata.educationInfo && typeof safeBiodata.educationInfo === 'object' ? safeBiodata.educationInfo : {};
  const photoURL = safeStr(safeBiodata.photoURL);

  const name = safeTrim(personalInfo.fullName) || 'Anonymous';
  const caste = safeTrim(personalInfo.caste);
  const city = safeTrim(personalInfo.city);
  const state = safeTrim(personalInfo.state);
  const dob = personalInfo.dob || '';
  const education = safeTrim(educationInfo.highestQualification);
  const religion = safeTrim(personalInfo.religion);
  const age = calculateAgeFromDob(dob);

  const location = [city, state].filter(Boolean).join(', ');
  const slug = generateProfileSlug(safeBiodata) || _id || '';

  const viewDestination = slug
    ? currentUser
      ? `/profile/${slug}`
      : `/login?redirect=${encodeURIComponent(`/profile/${slug}`)}`
    : '/explore';

  const initials = safeInitials(name, 'A');

  // Build a descriptive label for screen readers
  const cardLabel = [
    name,
    age ? `${age} years old` : null,
    location || null,
    religion || null,
  ].filter(Boolean).join(', ');

  return (
    <article aria-label={cardLabel}
      className="aguaa-profile relative flex h-full flex-col rounded-2xl overflow-hidden group"
      style={{
        background: 'linear-gradient(145deg, #1a0a00, #2a1200)',
        border: '1px solid rgba(212,160,23,0.35)',

      }}
    >
      {/* ── Age Badge ── */}
      {age && (
        <div
          className="absolute top-3 right-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
          style={{
            background: 'linear-gradient(135deg, #d4a017, #f0c040)',
            color: '#1a0800',
            boxShadow: '0 2px 10px rgba(212,160,23,0.5)',
          }}
        >
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          {age} yrs
        </div>
      )}

      <div className="relative aspect-[5/4] shrink-0 overflow-hidden bg-gradient-to-br from-[#811621] to-[#320710]">
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-4xl font-serif text-amber-200">{initials}</span>
        {photoURL && <img key={photoURL} src={photoURL} alt={`Profile photo of ${name}`}
          loading="lazy" decoding="async" draggable={false}
          onError={event => {event.currentTarget.hidden = true;}}
          className="aguaa-portrait absolute inset-0 h-full w-full object-cover object-[50%_25%]" />}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#1a0a00]/75 to-transparent pointer-events-none"/>
      </div>

      {/* ── Card Content ── */}
      <div className="flex grow flex-col px-4 pt-3 pb-4">
        {/* Name */}
        <h3
          className="text-lg font-bold text-white text-center tracking-wide truncate"
          style={{ fontFamily: 'Cormorant Garamond, serif', textShadow: '0 0 12px rgba(212,160,23,0.3)' }}
        >
          {name}
        </h3>

        {/* Caste immediately below name (small, subtle font, hidden if unavailable) */}
        {caste && (
          <p className="text-[11px] font-semibold text-amber-300 text-center tracking-wider uppercase -mt-0.5 truncate">
            {caste}
          </p>
        )}

        {/* Gold ornament divider */}
        <div className="flex items-center justify-center gap-2 my-2">
          <div className="h-px flex-1" style={{ background: 'linear-gradient(to right, transparent, rgba(212,160,23,0.6))' }} />
          <Heart className="w-3 h-3 fill-current" style={{ color: '#d4a017' }} />
          <div className="h-px flex-1" style={{ background: 'linear-gradient(to left, transparent, rgba(212,160,23,0.6))' }} />
        </div>

        {/* Info rows */}
        <div className="space-y-1.5 mb-3">
          {location && (
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#d4a017' }} aria-hidden="true" />
              <span className="truncate">{location}</span>
            </div>
          )}
          {education && (
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <GraduationCap className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#d4a017' }} aria-hidden="true" />
              <span className="truncate">{education}</span>
            </div>
          )}
          {religion && (
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                style={{
                  background: 'rgba(212,160,23,0.15)',
                  border: '1px solid rgba(212,160,23,0.3)',
                  color: '#f0c040',
                }}>
                {religion}
              </span>
            </div>
          )}
        </div>

        {/* View / Request Status Button */}
        {requestStatus === 'PENDING' ? (
          <Link
            to={viewDestination}
            aria-label={`Access request pending for ${name}`}
            className="flex items-center justify-center gap-2 w-full mt-auto min-h-11 py-2.5 rounded-xl text-xs font-semibold bg-amber-950/50 border border-amber-600/50 text-amber-400 hover:bg-amber-900/40 transition-colors"
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            Request Pending
          </Link>
        ) : requestStatus === 'REJECTED' ? (
          <Link
            to={viewDestination}
            aria-label={`Access request rejected for ${name}`}
            className="flex items-center justify-center gap-2 w-full mt-auto min-h-11 py-2.5 rounded-xl text-xs font-semibold bg-red-950/50 border border-red-800/50 text-red-400 hover:bg-red-900/40 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Request Rejected
          </Link>
        ) : (
          <Link
            to={viewDestination}
            aria-label={`View biodata of ${name}`}
            className="flex items-center justify-center gap-2 w-full mt-auto min-h-11 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300
              group-hover:shadow-[0_0_20px_rgba(212,160,23,0.35)] group-hover:border-yellow-600/60"
            style={{
              background: 'linear-gradient(135deg, rgba(139,0,0,0.7), rgba(90,0,0,0.9))',
              border: '1px solid rgba(212,160,23,0.4)',
              color: '#f0c040',
            }}
          >
            <Heart className="w-3.5 h-3.5 fill-current opacity-70" aria-hidden="true" />
            View Biodata
            <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
};

export default BiodataCard;
