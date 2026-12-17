import React from 'react';

/**
 * Lightweight inline SVG Indian wedding mandala & hanging diya ornaments backdrop.
 * Zero external network asset weight; aria-hidden for screen readers.
 */
export default function WeddingMandalaBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 60% at 50% 0%, rgba(120, 12, 34, 0.44), transparent 72%), linear-gradient(160deg, #160309 0%, #260712 45%, #120206 100%)',
        }}
      />
      <svg className="w-full h-full opacity-25" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="agWeave" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M22 0L44 22L22 44L0 22Z" fill="none" stroke="#d4a017" strokeWidth="0.6" />
          </pattern>
          <g id="agRosette" fill="none" stroke="#edbc73" strokeWidth="1.2">
            <circle r="110" opacity="0.55" />
            <circle r="165" strokeDasharray="3 6" opacity="0.45" />
            <circle r="220" opacity="0.35" />
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <circle cy="-227" r="2" fill="#fcd797" />
                <path d="M0-12Q-15-66 0-92Q15-66 0-12Z" />
              </g>
            ))}
          </g>
        </defs>
        <rect width="100%" height="100%" fill="url(#agWeave)" opacity="0.1" />
        <use href="#agRosette" x="0" y="420" opacity="0.34" />
        <use href="#agRosette" x="100%" y="420" opacity="0.34" />
      </svg>

      {['left', 'right'].map((side) => (
        <svg
          key={side}
          viewBox="0 0 150 240"
          className="absolute top-[68px] w-[72px] sm:w-28 lg:w-36 opacity-55 hidden sm:block"
          style={{
            [side]: 0,
            transform: side === 'right' ? 'scaleX(-1)' : undefined,
          }}
          fill="none"
          stroke="#edbc73"
        >
          {[156, 102, 64].map((h, i) => (
            <g key={h} transform={`translate(${30 + 43 * i} 0)`}>
              <path d={`M0 0V${h}`} strokeDasharray="1 5" strokeWidth="2" strokeLinecap="round" />
              <g transform={`translate(0 ${h})`}>
                <path d="M0-22l4 7-4 7-4-7Z" fill="#d59846" />
                <circle r="4" fill="#ffdf97" />
                <path d="M-16 27C-7 22-16 6 0 5C16 6 7 22 16 27ZM-12 22H12M-17 30H17" strokeWidth="1.6" />
                <circle cy="34" r="2.8" fill="#ffe7a8" />
              </g>
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}
