import { useSEO } from "@/hooks/useSEO";
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const articles = [
  ['/biodata-format-for-marriage','What belongs in a marriage biodata?', 'Start with your name, education and work. See how to organise family details and preferences.'],
  ['/hindi-biodata-maker','हिंदी में शादी का बायोडाटा कैसे बनाएं?', 'जानें कि अपना परिचय, शिक्षा और परिवार की जानकारी हिंदी में कैसे लिखें।'],
  ['/biodata-pdf-download','How to share your PDF with family', 'Review your details, save the PDF and attach it as a document in WhatsApp.'],
  ['/muslim-marriage-biodata','A guide to Nikah biodata', 'Find a format for your personal details, family background and expectations.'],
  ['/bihar-up-shaadi-biodata','Biodata for Bihar and UP families', 'Decide which regional and family details to include in your introduction.'],
];

export default function BlogPage() {
  useSEO({title:"Marriage Biodata Guides | AGUAA Blog",description:"Learn how to create, format and share your marriage biodata."});
  return <main className="min-h-screen bg-[#fff8ed] px-5 pb-16 pt-28 text-[#421629]">
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-7 font-serif text-4xl">AGUAA Blog</h1>
      {articles.map(([url,title,text]) => <Link key={url} to={url} className="group flex items-center justify-between gap-5 border-t border-[#d2b594] py-6">
        <div><h2 className="text-xl font-semibold group-hover:underline">{title}</h2><p className="mt-2 text-[#61434b]">{text}</p></div>
        <ArrowRight aria-hidden="true" className="shrink-0"/>
      </Link>)}
    </div>
  </main>;
}
