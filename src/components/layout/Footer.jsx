import { useAuth } from '../../hooks/useAuth';
import { useId, useState } from 'react';
import { Flower2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from '../../assets/aguaa-logo-r.webp';

const sections = [
  ['Explore', [
    ['/', 'Home'], ['/explore', 'Explore profiles'], ['/templates', 'Biodata templates'],
    ['/gallery', 'Wedding gallery'], ['/about', 'About AGUAA'],
  ]],
  ['Biodata guides', [
    ['/hindi-biodata-maker', 'Hindi biodata (हिंदी)'], ['/biodata-format-for-marriage', 'Marriage biodata formats'],
    ['/biodata-pdf-download', 'Download a biodata PDF'], ['/muslim-marriage-biodata', 'Nikah biodata'],
    ['/bihar-up-shaadi-biodata', 'Bihar & UP biodata'],
  ]],
  ['Help & policies', [
    ['/contact', 'Contact & support'], ['/privacy', 'Privacy policy'],
    ['/terms', 'Terms of service'], ['/refund', 'Refund policy'],
  ]],
];

const serif = { fontFamily: '"Cormorant Garamond", Georgia, serif' };
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300';

function FooterGroup({ heading, links }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  return (
    <nav className="border-b border-[#51333b] pb-2 md:border-0 md:pb-0" aria-label={`Footer: ${heading}`}>
      <h2 className="text-[24px] font-semibold leading-tight text-[#f6e5ca] md:mb-4" style={serif}>
        <span className="hidden md:inline">{heading}</span>
        <button type="button" aria-expanded={expanded} aria-controls={panelId}
          onClick={() => setExpanded(open => !open)}
          className={`flex min-h-12 w-full items-center justify-between text-left md:hidden ${focus}`}>
          {heading}<span aria-hidden="true" className="text-lg text-[#d9b675]">{expanded ? '−' : '+'}</span>
        </button>
      </h2>
      <ul id={panelId} className={expanded ? 'block' : 'hidden md:block'}>
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to} className={`inline-block rounded-sm py-1.5 text-[15px] leading-5 text-[#deced0] underline-offset-4 hover:text-white hover:underline ${focus}`}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { currentUser } = useAuth();
  return (
    <footer className="border-t border-[#654039] bg-[#210f14] text-[#f8eee2]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div aria-hidden="true" className="flex items-center gap-3 pt-6 text-[#b28c56]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#71553c]" />
          <Flower2 size={16} strokeWidth={1.4} />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#71553c]" />
        </div>
        <div className="grid gap-y-9 py-10 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-14">
          <div>
            <Link to="/" aria-label="AGUAA home" className={`relative block h-16 w-20 overflow-hidden rounded-sm ${focus}`}>
              <img src={logo} alt="" width="300" height="220" className="absolute left-1/2 top-1/2 h-[100px] w-[136px] max-w-none -translate-x-1/2 -translate-y-1/2" />
            </Link>
            <p className="mt-4 max-w-xs text-[26px] font-semibold leading-tight text-[#f6e5ca]" style={serif}>Dil Se Rishta, Vishwas Se Shaadi.</p>
            <p className="mt-3 max-w-[30ch] text-[15px] leading-6 text-[#d6c3c6]">Create your marriage biodata in Hindi or English.</p>
            <Link to={currentUser ? "/create" : "/signup?redirect=%2Fcreate"} className={`mt-5 inline-flex min-h-11 items-center rounded-lg border border-[#c4a168] px-5 text-sm font-semibold text-[#f3d99f] hover:bg-[#39232a] ${focus}`}>Create Biodata</Link>
          </div>
          <div className="grid content-start gap-x-5 md:grid-cols-3">
            {sections.map(([heading, links]) => <FooterGroup key={heading} heading={heading} links={links} />)}
          </div>
        </div>
        <div className="border-t border-[#51333b] py-5 text-[13px] text-[#c8b4b9] text-center">© {new Date().getFullYear()} AGUAA. All rights reserved.</div>
      </div>
    </footer>
  );
}
