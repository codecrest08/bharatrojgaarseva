"use client";

import React, { useState } from 'react';
import Link from "next/link";
import Image from "next/image";
import { SITE_CONTACT_PHONE, SITE_CONTACT_TEL, SITE_OFFICE_ADDRESS } from "@/lib/site-contact";
import {
  Phone,
  MapPin,
  Calendar,
  Clock,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Briefcase,
  Users,
  Zap,
  ShieldCheck,
  Building2,
  Settings,
  Target,
  CheckCircle2,
  Handshake,
  HelpCircle,
  Mail,
  Send,
  Lock,
  Menu,
  X
} from 'lucide-react';

// --- Custom SVG Components for Logos & Complex Visuals ---

const BharatRojgarLogo = () => (
  <div className="flex items-center gap-2.5 select-none">
    {/* Stylized Leaf / Swirl Emblem matching Indian Tricolor */}
    <div className="relative w-11 h-11 flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-green-50 rounded-xl border border-orange-200/80 shadow-sm">
      <svg viewBox="0 0 48 48" className="w-9 h-9">
        <path
          d="M24 6C15 11 10 20 14 31C17 39 26 42 35 37C27 36 21 30 20 22C19 15 21 10 24 6Z"
          fill="#F97316"
        />
        <path
          d="M27 10C34 14 38 22 35 31C32 37 25 40 18 38C25 36 30 30 31 23C32 17 30 13 27 10Z"
          fill="#16A34A"
        />
        <circle cx="24" cy="19" r="3.5" fill="#1E3A8A" />
      </svg>
    </div>
    <div className="flex flex-col leading-tight">
      <span className="text-[19px] font-extrabold tracking-tight text-[#1E3A8A]">
        भारत रोजगार सेवा
      </span>
      <span className="text-[12px] font-bold tracking-wide text-[#475569]">
        Bharat Rojgar Sewa
      </span>
    </div>
  </div>
);

const WhatsAppIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 32 32" fill="currentColor" className={className}>
    <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 29.02l6.81-1.786a12.746 12.746 0 0 0 6.094 1.554h.006c7.058 0 12.798-5.74 12.798-12.8 0-3.42-1.332-6.636-3.75-9.054A12.716 12.716 0 0 0 16.004 3.2zm0 23.43h-.004a10.61 10.61 0 0 1-5.408-1.48l-.388-.23-4.04 1.06 1.078-3.94-.252-.402a10.594 10.594 0 0 1-1.626-5.638c0-5.868 4.774-10.642 10.644-10.642 2.842 0 5.514 1.108 7.524 3.118a10.573 10.573 0 0 1 3.116 7.528c0 5.868-4.776 10.626-10.646 10.626zm5.838-7.97c-.32-.16-1.892-.934-2.186-1.04-.294-.108-.508-.16-.72.16-.214.32-.826 1.04-1.012 1.254-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.894-1.778-2.214-.186-.32-.02-.494.14-.652.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.106-.214.054-.4-.026-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668 0 1.574 1.146 3.094 1.306 3.308.16.214 2.256 3.444 5.466 4.83.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.128.614-.092 1.892-.774 2.158-1.52.266-.748.266-1.388.186-1.52-.08-.134-.294-.214-.614-.374z" />
  </svg>
);

// Company Brand Logo Renderer
const CompanyBrandBadge = ({ brand }: { brand: string }) => {
  switch (brand) {
    case 'tata-motors':
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="w-14 h-9 rounded-full border-2 border-[#1D4ED8] flex items-center justify-center bg-blue-50/40">
            <span className="text-[#1D4ED8] font-black text-lg tracking-tighter">T</span>
          </div>
          <span className="text-[9px] font-extrabold text-[#1D4ED8] tracking-wider mt-0.5">TATA MOTORS</span>
        </div>
      );
    case 'airtel':
      return (
        <div className="flex items-center gap-1 text-[#E11D48]">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
            <path d="M12 2C7.5 2 4 5.2 4 9.2c0 2.5 1.5 4.4 3.5 4.4 1.5 0 2.6-.9 2.6-2.1 0-.9-.6-1.6-1.4-1.6-.5 0-.9.3-1.1.7-.3-.4-.4-.9-.4-1.5 0-2.3 2.1-4.1 4.8-4.1 2.8 0 5 2 5 4.6 0 3.3-3.1 6.3-8.1 8.4l.9 2C16.2 17.5 20 13.7 20 9.4 20 5.1 16.5 2 12 2z" />
          </svg>
          <span className="font-extrabold text-lg tracking-tight lowercase">airtel</span>
        </div>
      );
    case 'samsung':
      return (
        <div className="bg-[#1428A0] text-white px-3 py-1 rounded-full font-extrabold text-xs tracking-widest">
          SAMSUNG
        </div>
      );
    case 'adani':
      return (
        <div className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-[#0284C7] via-[#7C3AED] to-[#DB2777] bg-clip-text text-transparent">
          adani
        </div>
      );
    case 'iron-mountain':
      return (
        <div className="flex items-center gap-1 text-[#1E3A8A]">
          <div className="w-5 h-5 bg-[#1E3A8A] text-white rounded-sm flex items-center justify-center text-[10px] font-bold">
            ▲
          </div>
          <div className="leading-none">
            <div className="text-[10px] font-black tracking-tight">IRON</div>
            <div className="text-[9px] font-bold tracking-tight">MOUNTAIN®</div>
          </div>
        </div>
      );
    case 'ics-foods':
      return (
        <div className="flex items-center gap-0.5 font-black text-sm text-[#15803D]">
          <span>ICS</span>
          <span className="text-[#EA580C]">FOODS</span>
          <span className="text-xs">🌿</span>
        </div>
      );
    case 'dmart':
      return (
        <div className="flex items-center font-black text-base text-[#15803D]">
          <span>D</span>
          <span className="text-[#F97316] mx-0.5">▲</span>
          <span>Mart</span>
        </div>
      );
    case 'tata-electronics':
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="w-12 h-7 rounded-full border-2 border-[#1E40AF] flex items-center justify-center">
            <span className="text-[#1E40AF] font-black text-sm">T</span>
          </div>
          <span className="text-[8px] font-extrabold text-[#1E40AF] tracking-wider mt-0.5">TATA ELECTRONICS</span>
        </div>
      );
    case 'whirlpool':
      return (
        <div className="flex items-center font-extrabold text-sm text-[#1E293B] relative">
          <span>Whirlp</span>
          <span className="relative inline-flex items-center justify-center">
            oo
            <span className="absolute -inset-1 border-2 border-[#F59E0B] rounded-full rotate-12 pointer-events-none"></span>
          </span>
          <span>l</span>
        </div>
      );
    case 'zf-rane':
      return (
        <div className="flex items-center gap-1">
          <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white font-black text-[10px] flex items-center justify-center">
            ZF
          </span>
          <span className="font-extrabold text-xs text-[#1E3A8A] tracking-wide">RANE</span>
        </div>
      );
    case 'sbi-card':
      return (
        <div className="flex items-center gap-1">
          <span className="w-5 h-5 rounded-full bg-[#0284C7] inline-flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
          </span>
          <span className="font-extrabold text-sm text-[#1E3A8A]">SBI</span>
          <span className="font-semibold text-sm text-[#0284C7]">card</span>
        </div>
      );
    case 'tata':
      return (
        <div className="flex flex-col items-center">
          <div className="w-12 h-7 rounded-full border-2 border-[#1D4ED8] flex items-center justify-center">
            <span className="text-[#1D4ED8] font-black text-sm">T</span>
          </div>
          <span className="text-[9px] font-black text-[#1D4ED8] tracking-widest">TATA</span>
        </div>
      );
    default:
      return <span className="font-bold text-slate-700">{brand}</span>;
  }
};

// Keep the illustrations available as a fallback if a city photograph fails to load.
const CityMonumentCardFallback = ({ city }: { city: string }) => {
  if (city === 'Lucknow') {
    return (
      <div className="relative w-full h-full bg-gradient-to-b from-amber-100 via-orange-100 to-amber-200 overflow-hidden flex items-end justify-center">
        <svg viewBox="0 0 300 180" className="w-full h-full object-cover">
          <defs>
            <linearGradient id="lkoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <rect width="300" height="180" fill="url(#lkoSky)" />
          {/* Sun */}
          <circle cx="235" cy="45" r="22" fill="#F59E0B" opacity="0.35" />
          {/* Rumi Darwaza Silhouette */}
          <path d="M45 180 L45 75 Q150 25 255 75 L255 180 Z" fill="#D97706" />
          <path d="M60 180 L60 82 Q150 38 240 82 L240 180 Z" fill="#B45309" />
          {/* Central Grand Arch */}
          <path d="M105 180 L105 110 Q150 65 195 110 L195 180 Z" fill="#FEF3C7" />
          <path d="M115 180 L115 116 Q150 78 185 116 L185 180 Z" fill="#FDE68A" />
          {/* Minarets & Chhatris */}
          <rect x="40" y="55" width="12" height="125" fill="#92400E" />
          <circle cx="46" cy="52" r="8" fill="#D97706" />
          <rect x="248" y="55" width="12" height="125" fill="#92400E" />
          <circle cx="254" cy="52" r="8" fill="#D97706" />
          {/* Top Decorative Domes */}
          <circle cx="150" cy="42" r="10" fill="#B45309" />
          <circle cx="115" cy="52" r="7" fill="#D97706" />
          <circle cx="185" cy="52" r="7" fill="#D97706" />
          {/* Side Windows */}
          <rect x="72" y="105" width="16" height="26" rx="8" fill="#FEF3C7" />
          <rect x="72" y="140" width="16" height="26" rx="8" fill="#FEF3C7" />
          <rect x="212" y="105" width="16" height="26" rx="8" fill="#FEF3C7" />
          <rect x="212" y="140" width="16" height="26" rx="8" fill="#FEF3C7" />
        </svg>
      </div>
    );
  }
  if (city === 'Kanpur') {
    return (
      <div className="relative w-full h-full bg-gradient-to-b from-orange-100 via-amber-50 to-orange-200 overflow-hidden">
        <svg viewBox="0 0 300 180" className="w-full h-full object-cover">
          <rect width="300" height="180" fill="#FFEDD5" />
          <circle cx="70" cy="42" r="20" fill="#FB923C" opacity="0.3" />
          {/* Kanpur Memorial Church / Clock Tower Architecture */}
          <rect x="65" y="95" width="170" height="85" fill="#C2410C" />
          <polygon points="150,25 125,95 175,95" fill="#9A3412" />
          <rect x="130" y="95" width="40" height="85" fill="#EA580C" />
          <circle cx="150" cy="78" r="9" fill="#FEF3C7" />
          <path d="M138 180 L138 135 Q150 120 162 135 L162 180 Z" fill="#FFF7ED" />
          <path d="M85 180 L85 140 Q95 128 105 140 L105 180 Z" fill="#FED7AA" />
          <path d="M195 180 L195 140 Q205 128 215 140 L215 180 Z" fill="#FED7AA" />
        </svg>
      </div>
    );
  }
  if (city === 'Varanasi') {
    return (
      <div className="relative w-full h-full bg-gradient-to-b from-amber-100 via-orange-100 to-sky-200 overflow-hidden">
        <svg viewBox="0 0 300 180" className="w-full h-full object-cover">
          <rect width="300" height="180" fill="#FEF3C7" />
          <circle cx="220" cy="40" r="24" fill="#F97316" opacity="0.35" />
          {/* Temple Spires along Kashi Ghat */}
          <polygon points="75,35 55,115 95,115" fill="#D97706" />
          <polygon points="130,22 105,115 155,115" fill="#B45309" />
          <polygon points="185,42 165,115 205,115" fill="#EA580C" />
          <rect x="40" y="110" width="220" height="35" fill="#92400E" />
          {/* Ganga River & Boats */}
          <rect x="0" y="142" width="300" height="38" fill="#38BDF8" opacity="0.55" />
          <path d="M90 156 Q120 166 150 156 Z" fill="#78350F" />
          <path d="M185 162 Q210 170 235 162 Z" fill="#78350F" />
        </svg>
      </div>
    );
  }
  return (
    <div className="relative w-full h-full bg-gradient-to-b from-sky-100 via-amber-50 to-cyan-100 overflow-hidden">
      <svg viewBox="0 0 300 180" className="w-full h-full object-cover">
        <rect width="300" height="180" fill="#E0F2FE" />
        {/* Triveni Sangam & Fort */}
        <rect x="30" y="85" width="240" height="50" fill="#D97706" />
        <path d="M60 85 Q80 65 100 85" fill="#B45309" />
        <path d="M130 85 Q150 60 170 85" fill="#B45309" />
        <path d="M200 85 Q220 65 240 85" fill="#B45309" />
        {/* Confluence Water */}
        <path d="M0 135 Q150 125 300 138 L300 180 L0 180 Z" fill="#0284C7" opacity="0.45" />
        <path d="M0 152 Q150 144 300 156 L300 180 L0 180 Z" fill="#0EA5E9" opacity="0.5" />
      </svg>
    </div>
  );
};

const cityPhotos: Record<
  string,
  {
    src: string;
    alt: string;
    credit: string;
    source: string;
    license: string;
    licenseUrl: string;
  }
> = {
  Lucknow: {
    src: "/cities/lucknow.webp",
    alt: "Bara Imambara in Lucknow",
    credit: "Slyronit",
    source: "https://commons.wikimedia.org/wiki/File:Bara_Imambara,_Lucknow_2.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  Kanpur: {
    src: "/cities/kanpur.webp",
    alt: "J.K. Temple in Kanpur",
    credit: "NiteshSingh6789",
    source: "https://commons.wikimedia.org/wiki/File:J.K._Temple.jpg",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  Varanasi: {
    src: "/cities/varanasi.webp",
    alt: "Dashashwamedh Ghat on the Ganges in Varanasi",
    credit: "Maskaravivek",
    source: "https://commons.wikimedia.org/wiki/File:Dashashwamedh_Ghat%27s_View_Varanasi.jpg",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  Prayagraj: {
    src: "/cities/prayagraj.webp",
    alt: "Boats on the Triveni Sangam in Prayagraj",
    credit: "Rangan Datta Wiki",
    source: "https://commons.wikimedia.org/wiki/File:Prayagraj_Sangam_2.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
};

const CityMonumentCardArt = ({ city }: { city: string }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const photo = cityPhotos[city];

  if (!photo || imageFailed) {
    return <CityMonumentCardFallback city={city} />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-100">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        loading="lazy"
        onError={() => setImageFailed(true)}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pb-1 pt-6">
        <p className="truncate text-[9px] font-medium text-white">
          Photo:{" "}
          <a
            href={photo.source}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto underline underline-offset-2"
          >
            {photo.credit}
          </a>
          {" · "}
          <a
            href={photo.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto underline underline-offset-2"
            title="Photo resized, cropped, and converted to WebP"
          >
            {photo.license}
          </a>
          {" · cropped"}
        </p>
      </div>
    </div>
  );
};

// --- Main Application Component ---

export default function App() {
  const [lang, setLang] = useState('HI');
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalInfo, setModalInfo] = useState<{ title: string; desc: string } | null>(null);

  const openWhatsApp = (message = 'नमस्ते! मुझे भारत रोजगार महोत्सव के बारे में जानकारी चाहिए।') => {
    const url = `https://wa.me/918527595775?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Data Arrays matching screenshot word-for-word
  const stats = [
    {
      number: '4,50,000+',
      label: 'Total Conversations Started',
      subLabel: '(WhatsApp)',
      iconBg: 'bg-green-100 text-green-600',
      numberColor: 'text-[#15803D]',
      icon: <WhatsAppIcon className="w-6 h-6" />
    },
    {
      number: '12,00,000+',
      label: 'Total Jobs & Candidates',
      subLabel: '(Registered)',
      iconBg: 'bg-orange-100 text-orange-600',
      numberColor: 'text-[#C2410C]',
      icon: <Users className="w-6 h-6" />
    },
    {
      number: '8,75,000+',
      label: 'Total Connections Sent',
      subLabel: '(Candidates ↔ Employers)',
      iconBg: 'bg-blue-100 text-blue-600',
      numberColor: 'text-[#1D4ED8]',
      icon: <Send className="w-6 h-6" />
    },
    {
      number: '100+',
      label: 'Cities Covered',
      subLabel: '(Across India)',
      iconBg: 'bg-amber-100 text-amber-600',
      numberColor: 'text-[#B45309]',
      icon: <MapPin className="w-6 h-6" />
    }
  ];

  const upcomingEvents = [
    {
      city: 'Lucknow',
      state: 'Lucknow, Uttar Pradesh',
      date: '25 जनवरी 2025',
      day: '(शनिवार)',
      isNext: true,
      venue: 'इंदिरा गांधी प्रतिष्ठान, गोमती नगर, लखनऊ'
    },
    {
      city: 'Kanpur',
      state: 'Kanpur, Uttar Pradesh',
      date: '08 फरवरी 2025',
      day: '(शनिवार)',
      isNext: false,
      venue: 'सीएसजेएम विश्वविद्यालय परिसर, कानपुर'
    },
    {
      city: 'Varanasi',
      state: 'Varanasi, Uttar Pradesh',
      date: '22 फरवरी 2025',
      day: '(शनिवार)',
      isNext: false,
      venue: 'रुद्राक्ष कन्वेंशन सेंटर, वाराणसी'
    },
    {
      city: 'Prayagraj',
      state: 'Prayagraj, Uttar Pradesh',
      date: '08 मार्च 2025',
      day: '(शनिवार)',
      isNext: false,
      venue: 'केपी कम्युनिटी सेंटर, प्रयागराज'
    }
  ];

  const participatingCompanies = [
    { name: 'Tata Motors', brand: 'tata-motors' },
    { name: 'Airtel', brand: 'airtel' },
    { name: 'Samsung', brand: 'samsung' },
    { name: 'Adani', brand: 'adani' },
    { name: 'Iron Mountain', brand: 'iron-mountain' },
    { name: 'ICS Foods', brand: 'ics-foods' },
    { name: 'DMart', brand: 'dmart' },
    { name: 'Tata Electronics', brand: 'tata-electronics' }
  ];

  const employerJobs = [
    {
      company: 'Tata Motors',
      brand: 'tata-motors',
      role: 'Trainee / Operator / Technician',
      location: 'Lucknow, Sanand, Pune',
      salary: '₹18,000 – ₹32,000 / month',
      eligibility: '10th / 12th / ITI / Diploma'
    },
    {
      company: 'Tata Electronics',
      brand: 'tata-electronics',
      role: 'Production / Assembly / Testing',
      location: 'Noida / Hosur / Gujarat',
      salary: '₹20,000 – ₹28,000 / month',
      eligibility: '12th / ITI / Diploma'
    },
    {
      company: 'Whirlpool',
      brand: 'whirlpool',
      role: 'Production / Quality / Technician',
      location: 'Faridabad / Pune',
      salary: '₹18,000 – ₹30,000 / month',
      eligibility: '12th / ITI / Diploma'
    },
    {
      company: 'ZF Rane',
      brand: 'zf-rane',
      role: 'Operator / Fitter / Maintenance',
      location: 'Noida / Chennai',
      salary: '₹18,000 – ₹29,000 / month',
      eligibility: '10th / 12th / ITI'
    },
    {
      company: 'Airtel',
      brand: 'airtel',
      role: 'Customer Support / Field Sales',
      location: 'Pan India (Multiple Cities)',
      salary: '₹18,000 – ₹35,000 / month',
      eligibility: '12th / Graduate'
    },
    {
      company: 'SBI Card',
      brand: 'sbi-card',
      role: 'Sales Executive / Relationship Officer',
      location: 'Major Cities (UP & India)',
      salary: '₹20,000 – ₹40,000 / month + incentives',
      eligibility: '12th / Graduate'
    }
  ];

  const b2bPartners = [
    'tata',
    'adani',
    'samsung',
    'whirlpool',
    'airtel',
    'sbi-card',
    'zf-rane',
    'dmart'
  ];

  const teamMembers = [
    {
      name: 'Er. Pankaj Kumar',
      role: 'Founder & CEO',
      org: 'Bharat Rojgar Sewa',
      initials: 'PK',
      bgGradient: 'from-blue-600 to-indigo-700'
    },
    {
      name: 'T. P. Singh',
      role: 'Advisor',
      org: 'Industry & Skill Development',
      initials: 'TS',
      bgGradient: 'from-amber-600 to-orange-700'
    },
    {
      name: 'Dr. A. K. Singh',
      role: 'Advisor',
      org: 'Employment & HR',
      initials: 'AS',
      bgGradient: 'from-emerald-600 to-teal-700'
    }
  ];

  const faqs = [
    {
      q: 'भारत रोजगार महोत्सव क्या है?',
      a: 'भारत रोजगार महोत्सव देश-विदेश की प्रतिष्ठित कंपनियों और नौकरी चाहने वाले युवाओं को एक ही मंच पर जोड़ने वाला एक विशाल रोजगार अभियान है, जहाँ WhatsApp के माध्यम से निःशुल्क पंजीकरण और सीधा इंटरव्यू होता है।'
    },
    {
      q: 'क्या यह नौकरी पाने के लिए निःशुल्क है?',
      a: 'जी हाँ! भारत रोजगार सेवा और रोजगार महोत्सव उम्मीदवारों (Job Seekers) के लिए 100% निःशुल्क है। किसी भी प्रकार का कोई शुल्क नहीं लिया जाता है।'
    },
    {
      q: 'रजिस्ट्रेशन कैसे करें?',
      a: 'आप पेज पर दिए गए "WhatsApp से पंजीकरण करें" बटन पर क्लिक करके या +91 85275 95775 पर WhatsApp मैसेज भेजकर केवल 2 मिनट में अपना रजिस्ट्रेशन पूरा कर सकते हैं।'
    },
    {
      q: 'क्या सिर्फ उत्तर प्रदेश के उम्मीदवार हिस्सा ले सकते हैं?',
      a: 'नहीं, भारत के किसी भी राज्य के योग्य युवा इसमें भाग ले सकते हैं। लखनऊ, कानपुर, वाराणसी और प्रयागराज के अलावा देश के 100+ शहरों के लिए नौकरियां उपलब्ध हैं।'
    },
    {
      q: 'कौन-कौन सी कंपनियाँ भाग लेती हैं?',
      a: 'Tata Motors, Tata Electronics, Airtel, Samsung, Adani, Whirlpool, SBI Card, ZF Rane, DMart, Iron Mountain, ICS Foods सहित 100+ प्रमुख राष्ट्रीय और बहुराष्ट्रीय कंपनियाँ भाग लेती हैं।'
    },
    {
      q: 'नियोक्ता (Employers) के लिए यह कैसे काम करता है?',
      a: 'कंपनियाँ अपनी रिक्तियों (Roles, Location, Salary, Eligibility) की जानकारी साझा करती हैं और हमारा AI सिस्टम सत्यापित (Aadhaar & Police Verified) उम्मीदवारों से सीधा संपर्क कराता है।'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E293B] font-sans antialiased selection:bg-orange-200 selection:text-orange-900">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#FFF4E5] border-b border-orange-200/70 py-1.5 px-4 text-[12px] sm:text-[13px]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[#334155] font-medium">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B]">
              <span className="text-orange-600">📢</span> रोजगार महोत्सव पूरी तरह निःशुल्क है।
            </span>
            <span className="hidden md:inline text-orange-300">|</span>
            <span className="inline-flex items-center gap-1.5">
              किसी भी जानकारी के लिए संपर्क करें:
              <a href="tel:+918527595775" className="font-bold text-[#0F172A] hover:text-orange-600 inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-orange-600" /> +91 85275 95775
              </a>
              <span className="text-slate-400">|</span>
              <a href="tel:+919311350139" className="font-bold text-[#0F172A] hover:text-orange-600">
                +91 93113 50139
              </a>
            </span>
          </div>
          <div className="hidden sm:block">
            <span className="bg-green-100 text-[#15803D] border border-green-300 px-3 py-0.5 rounded-full text-xs font-bold">
              देशभर में रोजगार, हर युवा के लिए अवसर
            </span>
          </div>
        </div>
      </div>

      {/* 2. STICKY MAIN HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-2.5 flex items-center justify-between gap-4">
          <a href="#top" className="shrink-0">
            <BharatRojgarLogo />
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-[14px] font-semibold text-slate-700">
            <a
              href="#top"
              className="bg-[#FFF7ED] text-[#EA580C] border border-orange-200 px-3 py-1 rounded-full font-bold"
            >
              Home
            </a>
            <a href="#events" className="hover:text-[#EA580C] inline-flex items-center gap-1 transition">
              Mahotsav <ChevronDown className="w-3.5 h-3.5" />
            </a>
            <a href="#events" className="hover:text-[#EA580C] transition">
              Events
            </a>
            <a href="#companies" className="hover:text-[#EA580C] transition">
              Companies
            </a>
            <a href="#how-it-works" className="hover:text-[#EA580C] transition">
              How it Works
            </a>
            <a href="#partners" className="hover:text-[#EA580C] transition">
              Partners
            </a>
            <Link
              href="/enquiry"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#C2410C]"
            >
              Enquiry <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>

          {/* Right Action Controls */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={() => setModalInfo({ title: 'Admin Login', desc: 'भारत रोजगार सेवा एडमिन डैशबोर्ड केवल अधिकृत अधिकारियों के लिए है।' })}
              className="inline-flex items-center gap-1.5 bg-[#EEF2FF] hover:bg-indigo-100 text-[#3730A3] border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" /> Admin Login
            </button>

            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setLang('EN')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  lang === 'EN' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('HI')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  lang === 'HI' ? 'bg-[#F97316] text-white shadow-2xs' : 'text-slate-500'
                }`}
              >
                HI
              </button>
            </div>

            <button
              onClick={() => openWhatsApp()}
              className="inline-flex items-center gap-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" /> WhatsApp पर जुड़ें
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-slate-700">
              <a href="#top" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded bg-orange-50 text-orange-600">Home</a>
              <a href="#events" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded hover:bg-slate-50">Events</a>
              <a href="#companies" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded hover:bg-slate-50">Companies</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded hover:bg-slate-50">How it Works</a>
              <a href="#partners" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded hover:bg-slate-50">Partners</a>
              <Link
                href="/enquiry"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded bg-[#EA580C] p-2 font-bold text-white hover:bg-[#C2410C]"
              >
                Enquiry
              </Link>
            </div>
            <button
              onClick={() => openWhatsApp()}
              className="w-full flex items-center justify-center gap-2 bg-[#16A34A] text-white py-2.5 rounded-lg font-bold text-sm"
            >
              <WhatsAppIcon className="w-4 h-4" /> WhatsApp पर जुड़ें
            </button>
          </div>
        )}
      </header>

      {/* 3. HERO BANNER SECTION */}
      <section
        id="top"
        className="relative isolate overflow-hidden bg-[#FFF9F2] border-b border-orange-200/60"
      >
        <Image
          src="/rojgaar banner.png"
          alt=""
          fill
          preload
          unoptimized
          sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 1280px) calc(100vw - 3rem), 1280px"
          className="z-0 object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-r from-[#FFF9F2]/60 via-[#FFF9F2]/30 to-transparent"
        />
        {/* Subtle decorative radial glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 z-20 h-96 w-96 rounded-full bg-orange-300/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 z-20 h-80 w-80 rounded-full bg-green-300/15 blur-3xl" />

        <div className="relative z-30 mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:py-12">
          {/* Left Hero Column */}
          <div className="max-w-3xl space-y-5 lg:max-w-[60%]">
            <div className="inline-flex items-center gap-2 bg-white/90 border border-orange-200 px-3.5 py-1.5 rounded-full shadow-2xs">
              <Calendar className="w-4 h-4 text-[#EA580C]" />
              <span className="text-xs sm:text-sm font-bold text-[#9A3412]">
                Bharat Rojgar Mahotsav
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.2] tracking-tight text-[#0F172A]">
              <span className="text-[#EA580C]">भारत रोजगार महोत्सव</span> –{' '}
              <span className="block sm:inline">देश-विदेश में रोजगार के अवसर</span>
            </h1>

            <p className="text-base sm:text-lg text-[#334155] font-medium max-w-2xl leading-relaxed">
              नौकरी पाने और योग्य उम्मीदवारों को नियुक्त करने के लिए भारत का तेज, सरल और WhatsApp-आधारित रोजगार प्लेटफॉर्म।
            </p>

            {/* 3 Feature Highlight Pills */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm font-semibold text-[#1E293B]">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </span>
                <span>Jobs in India & Abroad</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
                <span>Direct Employer Connect</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </span>
                <span>Fast & Simple (WhatsApp)</span>
              </div>
            </div>

            {/* Hero CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => openWhatsApp('नमस्ते! मैं भारत रोजगार महोत्सव में पंजीकरण करना चाहता/चाहती हूँ।')}
                className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold px-5 py-3 rounded-xl shadow-md shadow-green-600/20 transition transform hover:-translate-y-0.5 cursor-pointer text-sm sm:text-base"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>WhatsApp से पंजीकरण करें</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#mega-event"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#1E293B] border border-slate-300 font-bold px-4 py-3 rounded-xl shadow-2xs transition text-sm"
              >
                <Calendar className="w-4 h-4 text-slate-600" />
                <span>Event Details</span>
              </a>

              <a
                href="#companies"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#1E293B] border border-slate-300 font-bold px-4 py-3 rounded-xl shadow-2xs transition text-sm"
              >
                <Building2 className="w-4 h-4 text-slate-600" />
                <span>View Companies</span>
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* 4. FEATURED MEGA EVENT CARD (LUCKNOW) */}
      <section id="mega-event" className="max-w-7xl mx-auto px-4 sm:px-6 -mt-5 relative z-10">
        <div className="bg-white rounded-2xl border border-orange-200/90 shadow-md p-4 sm:p-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Left Rumi Darwaza Monument Card */}
            <div className="group relative h-44 overflow-hidden rounded-xl border border-amber-200 shadow-xs sm:h-48 lg:col-span-3">
              <CityMonumentCardArt city="Lucknow" />
              <div className="absolute bottom-2.5 left-2.5 bg-[#15803D] text-white text-xs font-bold px-3 py-1 rounded-full shadow flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> लखनऊ (Lucknow)
              </div>
            </div>

            {/* Middle Event Details */}
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-1.5 bg-orange-100 text-[#C2410C] text-xs font-extrabold px-3 py-1 rounded-full">
                <span>🎪</span> Next Mega Event
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
                  Bharat Rojgar Mahotsav – Lucknow
                </h2>
                <p className="text-sm text-slate-600 font-medium mt-1">
                  उत्तर प्रदेश के युवाओं के लिए विशाल रोजगार अवसर। देश-विदेश की कई प्रमुख कंपनियाँ एक ही मंच पर।
                </p>
              </div>

              {/* 3 Metadata Boxes + Map Pin */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
                <div className="sm:col-span-3 bg-[#FFF8F1] border border-orange-200/80 rounded-xl p-2.5">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#EA580C]">
                    <Calendar className="w-3.5 h-3.5" /> तारीख
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 mt-1">
                    25 जनवरी 2025
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500">(शनिवार)</div>
                </div>

                <div className="sm:col-span-3 bg-[#FFF8F1] border border-orange-200/80 rounded-xl p-2.5">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#EA580C]">
                    <Clock className="w-3.5 h-3.5" /> समय
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 mt-1">
                    10:00 AM –
                  </div>
                  <div className="text-[11px] font-semibold text-slate-700">5:00 PM</div>
                </div>

                <div className="sm:col-span-4 bg-[#FFF8F1] border border-orange-200/80 rounded-xl p-2.5">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#EA580C]">
                    <MapPin className="w-3.5 h-3.5" /> स्थान
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 mt-1 leading-snug">
                    इंदिरा गांधी प्रतिष्ठान, गोमती नगर, लखनऊ
                  </div>
                </div>

                <a
                  href="https://maps.google.com/?q=Indira+Gandhi+Pratishthan+Gomti+Nagar+Lucknow"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sm:col-span-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl p-2 flex flex-col items-center justify-center text-center transition"
                >
                  <div className="w-7 h-7 rounded-full bg-white shadow-2xs flex items-center justify-center text-red-500">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-extrabold text-[#1D4ED8] leading-tight mt-1">
                    Google Map
                    <br />
                    देखें ↗
                  </span>
                </a>
              </div>
            </div>

            {/* Right Helpline & Direct WhatsApp Box */}
            <div className="lg:col-span-3 bg-[#FFFBF5] border border-orange-200/80 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#9A3412]">
                <span>📞</span> संपर्क करें
              </div>

              <div className="space-y-1.5 text-sm font-extrabold text-[#0F172A]">
                <a href="tel:+918527595775" className="flex items-center gap-2 hover:text-orange-600">
                  <Phone className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>+91 85275 95775</span>
                </a>
                <a href="tel:+919311350139" className="flex items-center gap-2 hover:text-orange-600">
                  <Phone className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>+91 93113 50139</span>
                </a>
              </div>

              <button
                onClick={() => openWhatsApp('नमस्ते! मुझे लखनऊ रोजगार महोत्सव (25 जनवरी 2025) के बारे में बात करनी है।')}
                className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2.5 px-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span className="leading-tight text-left">
                  WhatsApp पर
                  <br />
                  सीधे बात करें
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. KEY METRICS / STATS ROW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-center gap-4 shadow-2xs hover:shadow-md transition"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${item.iconBg}`}>
                {item.icon}
              </div>
              <div>
                <div className={`text-xl sm:text-2xl font-black tracking-tight ${item.numberColor}`}>
                  {item.number}
                </div>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  {item.label}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {item.subLabel}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. UPCOMING BHARAT ROJGAR MAHOTSAV EVENTS */}
      <section id="events" className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              Upcoming Bharat Rojgar Mahotsav Events
            </h2>
          </div>

          <button
            onClick={() => setModalInfo({ title: 'Upcoming Mahotsav Calendar 2025', desc: 'लखनऊ (25 जनवरी), कानपुर (08 फरवरी), वाराणसी (22 फरवरी), और प्रयागराज (08 मार्च) के बाद गोरखपुर, आगरा, मेरठ और बरेली में भी रोजगार महोत्सव आयोजित किए जाएंगे।' })}
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
          >
            View All Events <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {upcomingEvents.map((ev, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition group flex flex-col"
            >
              <div className="relative h-36 w-full overflow-hidden">
                <CityMonumentCardArt city={ev.city} />
                {ev.isNext && (
                  <span className="absolute top-2.5 right-2.5 bg-[#16A34A] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shadow">
                    Next Event
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-black text-[#0F172A]">{ev.city}</h3>
                  <div className="flex items-center gap-1 text-xs font-medium text-slate-500 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span>{ev.state}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{ev.date}</div>
                      <div className="text-[11px] font-semibold text-slate-500">{ev.day}</div>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setModalInfo({
                        title: `Bharat Rojgar Mahotsav – ${ev.city}`,
                        desc: `तारीख: ${ev.date} ${ev.day} | स्थान: ${ev.venue}। समय: सुबह 10:00 बजे से शाम 5:00 बजे तक। प्रवेश एवं पंजीकरण पूर्णतः निःशुल्क है।`
                      })
                    }
                    className="w-8 h-8 rounded-full bg-orange-50 group-hover:bg-orange-500 text-orange-600 group-hover:text-white flex items-center justify-center transition cursor-pointer"
                    aria-label={`Details for ${ev.city}`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. PARTICIPATING COMPANIES */}
      <section id="companies" className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 inline-flex items-center justify-center self-center">
              <Building2 className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              Participating Companies
            </h2>
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              (Mahotsav में शामिल प्रमुख कंपनियाँ)
            </span>
          </div>

          <a
            href="#jobs"
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1"
          >
            View All Companies <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {participatingCompanies.map((comp, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200/90 p-3 flex flex-col items-center justify-between h-24 shadow-2xs hover:border-orange-300 hover:shadow-sm transition"
            >
              <div className="flex-1 flex items-center justify-center">
                <CompanyBrandBadge brand={comp.brand} />
              </div>
              <span className="text-[11px] font-bold text-slate-700 text-center">
                {comp.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 9. HOW IT WORKS? (यह कैसे काम करता है?) */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Settings className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              How It Works? <span className="text-slate-700 font-extrabold">(यह कैसे काम करता है?)</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
            दोनों के लिए आसान, तेज और पारदर्शी प्रक्रिया – Candidates और Employers (Companies)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* For Candidates (Job Seekers) */}
          <div className="bg-gradient-to-br from-[#F0FDF4] to-white rounded-2xl border border-green-200 p-5 shadow-2xs">
            <div className="flex items-center gap-2.5 pb-3 border-b border-green-200/70">
              <span className="w-8 h-8 rounded-lg bg-green-100 text-green-700 flex items-center justify-center font-bold">
                👤
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#14532D]">
                For Candidates <span className="font-bold text-green-700 text-sm">(Job Seekers)</span>
              </h3>
            </div>

            <div className="space-y-3 mt-4">
              <div className="bg-white rounded-xl border border-green-100 p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#16A34A] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      WhatsApp पर रजिस्ट्रेशन करें
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      अपना नाम, योग्यता, अनुभव और पसंदीदा नौकरी की जानकारी भेजें।
                    </p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-green-100 p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#16A34A] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      नौकरी के अवसर प्राप्त करें
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      आपकी प्रोफाइल के अनुसार कंपनियों से जॉब, इंटरव्यू और इवेंट की जानकारी सीधे WhatsApp पर पाएं।
                    </p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* For Employers (Companies) */}
          <div className="bg-gradient-to-br from-[#EFF6FF] to-white rounded-2xl border border-blue-200 p-5 shadow-2xs">
            <div className="flex items-center gap-2.5 pb-3 border-b border-blue-200/70">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                🏢
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1E3A8A]">
                For Employers <span className="font-bold text-blue-700 text-sm">(Companies)</span>
              </h3>
            </div>

            <div className="space-y-3 mt-4">
              <div className="bg-white rounded-xl border border-blue-100 p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      अपनी आवश्यकता साझा करें
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      अपने द्वारा की जाने वाली भर्ती (Roles, Location, Salary आदि) की जानकारी भेजें।
                    </p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-blue-100 p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      योग्य उम्मीदवारों से जुड़ें
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      हम आपकी आवश्यकता के अनुसार उपयुक्त और सत्यापित उम्मीदवारों से आपकी सीधे कनेक्ट कराते हैं।
                    </p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. EMPLOYER DESKS – JOB OPPORTUNITIES AT THE MAHOTSAV */}
      <section id="jobs" className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-amber-600" />
              <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
                Employer Desks – Job Opportunities at the Mahotsav
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              भारत रोजगार महोत्सव में शामिल कुछ प्रमुख कंपनियों द्वारा उपलब्ध अवसर (उदाहरण)
            </p>
          </div>

          <button
            onClick={() => openWhatsApp('नमस्ते! मुझे भारत रोजगार महोत्सव में उपलब्ध सभी नौकरियों की सूची चाहिए।')}
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
          >
            View All Opportunities <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employerJobs.map((job, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                {/* Header: Logo + Company Name + Hiring Pill */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-11 rounded-lg border border-slate-100 bg-slate-50/70 flex items-center justify-center px-1.5">
                      <CompanyBrandBadge brand={job.brand} />
                    </div>
                    <h3 className="text-base font-black text-[#0F172A]">{job.company}</h3>
                  </div>

                  <span className="bg-green-100 text-[#15803D] text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                    Hiring
                  </span>
                </div>

                {/* Job Specs List */}
                <div className="space-y-2 mt-3 text-xs">
                  <div className="flex items-start gap-2">
                    <span className="text-slate-400 w-4">👤</span>
                    <span className="text-slate-500 font-semibold w-16 shrink-0">Role</span>
                    <span className="text-slate-800 font-bold">: {job.role}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-orange-500 w-4">📍</span>
                    <span className="text-slate-500 font-semibold w-16 shrink-0">Location</span>
                    <span className="text-slate-800 font-bold">: {job.location}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-amber-600 w-4">💰</span>
                    <span className="text-slate-500 font-semibold w-16 shrink-0">Salary</span>
                    <span className="text-slate-900 font-extrabold">: {job.salary}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 w-4">🎓</span>
                    <span className="text-slate-500 font-semibold w-16 shrink-0">Eligibility</span>
                    <span className="text-slate-800 font-bold">: {job.eligibility}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() =>
                  setModalInfo({
                    title: `${job.company} – Job Details`,
                    desc: `पद (Role): ${job.role} | स्थान: ${job.location} | वेतन: ${job.salary} | योग्यता: ${job.eligibility}। सीधे आवेदन करने के लिए WhatsApp पर कंपनी का नाम लिखकर भेजें।`
                  })
                }
                className="mt-4 w-full bg-[#FFF7ED] hover:bg-orange-100 text-[#C2410C] border border-orange-200 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <span>View Full Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 11. OUR VISION & MISSION – UP 2031 WORKFORCE MISSION + 8-STEP ROADMAP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="bg-gradient-to-br from-[#FFF9F2] via-white to-[#FFF3E0] rounded-2xl border border-orange-200/80 p-5 sm:p-7 shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Vision Text */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-base font-black text-[#0F172A]">
                <Target className="w-6 h-6 text-red-500" />
                <span>Our Vision & Mission</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#EA580C] tracking-tight">
                UP 2031 Workforce Mission
              </h2>

              <p className="text-lg sm:text-xl font-extrabold text-[#1E293B] leading-snug">
                उत्तर प्रदेश को 2031 तक देश का
                <br />
                सबसे बड़ा और कुशल कार्यबल (Workforce) केंद्र बनाना।
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-slate-900">Vision :</strong> हर युवा के लिए रोजगार और कौशल के अवसर।
                  </p>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-slate-900">Mission :</strong> उद्योगों और युवाओं को एक साझा, डिजिटल और विश्वसनीय मंच पर जोड़ना।
                  </p>
                </div>
              </div>
            </div>

            {/* Right UP 2031: 8-Step Workforce Roadmap Diagram */}
            <div className="lg:col-span-6 bg-white/90 rounded-2xl border border-orange-200/70 p-4 sm:p-5 shadow-xs">
              <h3 className="text-center text-sm sm:text-base font-black text-[#EA580C] mb-4">
                UP 2031 : <span className="text-[#0F172A]">8-Step Workforce Roadmap</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                {/* Left Column Steps (1, 2, 3, 7) */}
                <div className="space-y-2.5">
                  {[
                    { num: '1', title: 'रिक्ति मैपिंग', sub: '(Skill Mapping)', color: 'bg-orange-500' },
                    { num: '2', title: 'स्किल मैपिंग', sub: '(Skill Mapping)', color: 'bg-amber-500' },
                    { num: '3', title: 'उद्योग सहयोग', sub: '(Industry Partnership)', color: 'bg-blue-600' },
                    { num: '7', title: 'सत्यापन व ट्रैक', sub: '(Verification & Tracking)', color: 'bg-emerald-600' }
                  ].map((step) => (
                    <div
                      key={step.num}
                      className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl p-2"
                    >
                      <span className={`w-6 h-6 rounded-full ${step.color} text-white text-xs font-black flex items-center justify-center shrink-0`}>
                        {step.num}
                      </span>
                      <div className="leading-tight">
                        <div className="text-[11px] font-extrabold text-slate-900">{step.title}</div>
                        <div className="text-[9px] font-semibold text-slate-500">{step.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Center Hub Circle */}
                <div className="flex flex-col items-center justify-center py-2">
                  <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 via-amber-500 to-green-600 p-1.5 shadow-md">
                    <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center text-center p-2">
                      <span className="text-xs font-black text-[#EA580C]">UP 2031</span>
                      <span className="text-[11px] font-extrabold text-[#0F172A] leading-tight mt-0.5">
                        Workforce
                        <br />
                        Mission
                      </span>
                      <span className="text-[9px] font-bold text-green-700 mt-1">8-Step Hub</span>
                    </div>
                  </div>
                </div>

                {/* Right Column Steps (2, 3, 4, 5) */}
                <div className="space-y-2.5">
                  {[
                    { num: '2', title: 'उद्योग सहयोग', sub: '(Industry Partnership)', color: 'bg-indigo-600' },
                    { num: '3', title: 'बड़े रोजगार मेले', sub: '(Mega Job Fairs)', color: 'bg-orange-600' },
                    { num: '4', title: 'देश-विदेश अवसर', sub: '(India & Abroad Jobs)', color: 'bg-teal-600' },
                    { num: '5', title: 'डिजिटल कनेक्शन', sub: '(WhatsApp + AI)', color: 'bg-green-600' }
                  ].map((step, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl p-2"
                    >
                      <span className={`w-6 h-6 rounded-full ${step.color} text-white text-xs font-black flex items-center justify-center shrink-0`}>
                        {step.num}
                      </span>
                      <div className="leading-tight">
                        <div className="text-[11px] font-extrabold text-slate-900">{step.title}</div>
                        <div className="text-[9px] font-semibold text-slate-500">{step.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. OUR B2B PARTNERS */}
      <section id="partners" className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Handshake className="w-6 h-6 text-amber-600" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              Our B2B Partners
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
            उद्योगों, संस्थाओं और कौशल विकास से जुड़े हमारे प्रमुख साझेदार।
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {b2bPartners.map((brand, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200/90 h-16 px-3 flex items-center justify-center shadow-2xs hover:border-orange-300 transition"
            >
              <CompanyBrandBadge brand={brand} />
            </div>
          ))}
        </div>
      </section>

      {/* 13. OUR TEAM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">Our Team</h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              अनुभवी नेतृत्व और सलाहकारों की वह टीम, जो भारत रोजगार सेवा को विश्वसनीय, प्रभावी और बड़े स्तर पर रोजगार समाधान बनाने के लिए समर्पित है।
            </p>
          </div>

          <button
            onClick={() => setModalInfo({ title: 'Bharat Rojgar Sewa Leadership Team', desc: 'Er. Pankaj Kumar (Founder & CEO), T. P. Singh (Advisor - Industry & Skill Development), और Dr. A. K. Singh (Advisor - Employment & HR) के नेतृत्व में 50+ समन्वयकों की टीम कार्यरत है।' })}
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
          >
            Meet the Complete Team <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teamMembers.map((member, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-center gap-4 shadow-2xs hover:shadow-md transition"
            >
              {/* Stylized Portrait Avatar */}
              <div
                className={`w-16 h-16 rounded-full bg-gradient-to-br ${member.bgGradient} text-white flex flex-col items-center justify-center shrink-0 border-2 border-orange-200 shadow-xs`}
              >
                <span className="text-lg font-black tracking-wider">{member.initials}</span>
              </div>

              <div>
                <h3 className="text-base font-black text-[#0F172A]">{member.name}</h3>
                <div className="text-xs font-extrabold text-[#EA580C] mt-0.5">
                  {member.role}
                </div>
                <div className="text-xs font-medium text-slate-600 mt-0.5">
                  {member.org}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 14. FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              Frequently Asked Questions (FAQ)
            </h2>
          </div>

          <button
            onClick={() => openWhatsApp('नमस्ते! मेरा भारत रोजगार महोत्सव से जुड़ा एक प्रश्न है।')}
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
          >
            View All FAQs <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-2xs"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-orange-50/40 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ChevronRight
                      className={`w-4 h-4 text-orange-600 shrink-0 transition-transform ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                    />
                    <span className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-3.5 pt-1 text-xs text-slate-600 font-medium leading-relaxed border-t border-slate-100 bg-orange-50/20">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 15. BOTTOM CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="relative isolate overflow-hidden rounded-2xl border border-orange-300/80 bg-[#FFF4E4] px-6 py-6 text-center shadow-sm sm:py-7">
          <Image
            src="/workplace-cta.webp"
            alt=""
            fill
            sizes="100vw"
            loading="lazy"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#FDE68A]/75 via-[#FFF4E4]/70 to-[#FDBA74]/75"
          />
          <div className="relative z-10">
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              Find your next job or the right candidate across India.
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1.5">
              अभी WhatsApp पर जुड़ें और भारत रोजगार सेवा के साथ
              <br className="hidden sm:inline" /> रोजगार के नए अवसरों से जुड़ें!
            </p>

            <div className="mt-4">
              <button
                onClick={() => openWhatsApp('नमस्ते! मैं भारत रोजगार सेवा के साथ जुड़ना चाहता/चाहती हूँ।')}
                className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold px-6 py-3 rounded-xl shadow-md transition transform hover:-translate-y-0.5 cursor-pointer text-sm"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>WhatsApp से पंजीकरण करें</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 16. COMPREHENSIVE FOOTER */}
      <footer id="footer" className="bg-white border-t border-slate-200 mt-10 pt-10 pb-6 text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-200/80">
          {/* Col 1: Brand & Mission */}
          <div className="lg:col-span-4 space-y-3">
            <BharatRojgarLogo />
            <p className="text-xs leading-relaxed text-slate-600 font-medium">
              भारत का भरोसेमंद रोजगार प्लेटफॉर्म, जो युवाओं को देश-विदेश में नौकरी के अवसरों से और कंपनियों को योग्य और सत्यापित उम्मीदवारों से जोड़ता है।
            </p>
            <div className="inline-flex items-center gap-1.5 bg-green-50 text-[#15803D] border border-green-200 px-3 py-1 rounded-full text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Trusted Employment Solution in India</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-black text-[#0F172A] mb-3">Quick Links</h4>
            <ul className="space-y-1.5 text-xs font-semibold">
              <li><a href="#top" className="hover:text-orange-600">• Home</a></li>
              <li><a href="#mega-event" className="hover:text-orange-600">• Bharat Rojgar Mahotsav</a></li>
              <li><a href="#events" className="hover:text-orange-600">• Events</a></li>
              <li><a href="#companies" className="hover:text-orange-600">• Companies</a></li>
              <li><a href="#how-it-works" className="hover:text-orange-600">• How it Works</a></li>
              <li><a href="#partners" className="hover:text-orange-600">• Partners</a></li>
              <li><a href="#footer" className="hover:text-orange-600">• Contact</a></li>
            </ul>
          </div>

          {/* Col 3: Important */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-black text-[#0F172A] mb-3">Important</h4>
            <ul className="space-y-1.5 text-xs font-semibold">
              <li><a href="#top" className="hover:text-orange-600">• About Us</a></li>
              <li><a href="#top" className="hover:text-orange-600">• Our Team</a></li>
              <li><a href="#top" className="hover:text-orange-600">• Vision & Mission</a></li>
              <li><a href="#partners" className="hover:text-orange-600">• B2B Partners</a></li>
              <li><a href="#top" className="hover:text-orange-600">• FAQ</a></li>
              <li><a href="#footer" className="hover:text-orange-600">• Terms & Conditions</a></li>
              <li><a href="#footer" className="hover:text-orange-600">• Privacy Policy</a></li>
            </ul>
          </div>

          {/* Col 4: Contact Us */}
          <div className="lg:col-span-2 space-y-2.5">
            <h4 className="text-sm font-black text-[#0F172A]">Contact Us</h4>
            <div className="space-y-1.5 text-xs font-semibold">
              <a href={SITE_CONTACT_TEL} className="flex items-center gap-1.5 font-bold text-[#EA580C] transition-colors hover:text-[#C2410C]">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{SITE_CONTACT_PHONE}</span>
              </a>
              <a href="mailto:support@bharatrojgarsewa.com" className="flex items-center gap-1.5 hover:text-orange-600 break-all">
                <Mail className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>support@bharatrojgarsewa.com</span>
              </a>
              <div className="flex items-start gap-1.5 text-slate-600">
                <MapPin className="mt-0.5 w-3.5 h-3.5 shrink-0 text-red-500" />
                <span className="min-w-0 break-words leading-relaxed">
                  <span className="font-bold text-slate-700">Office Address: </span>
                  {SITE_OFFICE_ADDRESS}
                </span>
              </div>
            </div>

            <button
              onClick={() => openWhatsApp()}
              className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp पर जुड़ें</span>
            </button>
          </div>

          {/* Col 5: Follow Us & Admin Panel Card */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-black text-[#0F172A]">Follow Us</h4>
            <div className="flex items-center gap-2">
              <a href="#footer" aria-label="YouTube" className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">▶</a>
              <a href="#footer" aria-label="Facebook" className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">f</a>
              <a href="#footer" aria-label="Instagram" className="w-7 h-7 rounded-full bg-pink-600 text-white flex items-center justify-center text-xs font-bold">◎</a>
              <a href="#footer" aria-label="LinkedIn" className="w-7 h-7 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs font-bold">in</a>
              <a href="#footer" aria-label="X" className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">𝕏</a>
            </div>

            <div
              onClick={() => setModalInfo({ title: 'Admin Panel (Dynamic)', desc: 'Events, Companies, Jobs, Content & Registrations Managed by Admin.' })}
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl p-3 cursor-pointer transition"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E3A8A]">
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Panel (Dynamic)</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                Events, Companies, Jobs, Content & Registrations Managed by Admin
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 text-center text-[11px] font-semibold text-slate-500">
          © 2025 Bharat Rojgar Sewa. All Rights Reserved. &nbsp;|&nbsp; A National Employment & Hiring Platform &nbsp;|&nbsp; Built for India&apos;s Workforce
        </div>
      </footer>

      {/* Clean Custom Modal (No alert/confirm used) */}
      {modalInfo && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-orange-200 max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-[#0F172A]">{modalInfo.title}</h3>
              <button
                onClick={() => setModalInfo(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{modalInfo.desc}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setModalInfo(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                बंद करें
              </button>
              <button
                onClick={() => {
                  const title = modalInfo.title;
                  setModalInfo(null);
                  openWhatsApp(`नमस्ते! मुझे "${title}" के बारे में पंजीकरण करना है।`);
                }}
                className="px-4 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#15803D] cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4" /> WhatsApp पर जुड़ें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}