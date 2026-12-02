import { useEffect, useRef, useState } from 'react';
import { MapPin, ShieldCheck, Sparkles, Timer } from 'lucide-react';

interface StepCardData {
  step: string;
  title: string;
  caption: string;
  iconBg: string;
  iconColor: string;
  Icon: typeof MapPin;
  visualType: 'route' | 'clock' | 'physics' | 'seat';
}

const STEPS: StepCardData[] = [
  {
    step: '01',
    title: 'Real Road Geometry',
    caption: 'Splits your highway route into true directional segments.',
    iconBg: 'bg-pink-500/12',
    iconColor: 'text-pink-600 dark:text-pink-400',
    Icon: MapPin,
    visualType: 'route',
  },
  {
    step: '02',
    title: 'Moving Solar Clock',
    caption: 'Tracks sun azimuth every few minutes in local IST time.',
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-600 dark:text-amber-400',
    Icon: Timer,
    visualType: 'clock',
  },
  {
    step: '03',
    title: 'Window & Roof Physics',
    caption: 'Models low-angle aisle penetration vs. midday roof shade.',
    iconBg: 'bg-rose-500/12',
    iconColor: 'text-rose-600 dark:text-rose-400',
    Icon: Sparkles,
    visualType: 'physics',
  },
  {
    step: '04',
    title: 'Seat Pick & Share',
    caption: 'Explore the 3D coach and share your pick in one tap.',
    iconBg: 'bg-emerald-500/12',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    Icon: ShieldCheck,
    visualType: 'seat',
  },
];

function StepMicroVisual({ type, visible }: { type: StepCardData['visualType']; visible: boolean }) {
  if (type === 'route') {
    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-pink-100 bg-pink-50/60 p-3.5 dark:border-pink-900/50 dark:bg-[#140B16]/70">
        <svg viewBox="0 0 220 76" className="h-16 w-full">
          <path
            d="M 18 56 C 58 54, 74 16, 114 24 C 150 32, 166 54, 202 18"
            fill="none"
            stroke="#EC4899"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="245"
            strokeDashoffset={visible ? 0 : 245}
            style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.15s' }}
          />
          <circle
            cx="18"
            cy="56"
            r="5.5"
            fill="#DB2777"
            className={`transition-transform duration-500 ${visible ? 'scale-100' : 'scale-0'}`}
          />
          <circle
            cx="114"
            cy="24"
            r="4"
            fill="#F59E0B"
            className={`transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}
          />
          <circle
            cx="202"
            cy="18"
            r="5.5"
            fill="#10B981"
            className={`transition-transform duration-700 delay-300 ${visible ? 'scale-100' : 'scale-0'}`}
          />
          <text x="14" y="71" className="fill-pink-700 text-[8px] font-bold dark:fill-pink-300">
            FROM
          </text>
          <text x="180" y="71" className="fill-emerald-700 text-[8px] font-bold dark:fill-emerald-300">
            TO
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'clock') {
    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-pink-100 bg-pink-50/60 p-3.5 dark:border-pink-900/50 dark:bg-[#140B16]/70">
        <svg viewBox="0 0 220 76" className="h-16 w-full">
          <path
            d="M 24 60 A 86 48 0 0 1 196 60"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.2"
            strokeDasharray="4 4"
            opacity="0.6"
          />
          <line x1="16" y1="60" x2="204" y2="60" stroke="#F472B6" strokeWidth="1.2" opacity="0.4" />
          <g
            style={{
              transform: visible ? 'translate(148px, 22px)' : 'translate(38px, 50px)',
              transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.2s',
            }}
          >
            <circle cx="0" cy="0" r="12" fill="#F59E0B" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="6.5" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="1.5" />
          </g>
          <text x="20" y="72" className="fill-slate-500 text-[8px] font-semibold">
            07:30 AM
          </text>
          <text x="155" y="72" className="fill-amber-600 text-[8px] font-bold dark:fill-amber-400">
            IST +05:30
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'physics') {
    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-pink-100 bg-pink-50/60 p-3.5 dark:border-pink-900/50 dark:bg-[#140B16]/70">
        <svg viewBox="0 0 220 76" className="h-16 w-full">
          <rect
            x="64"
            y="16"
            width="92"
            height="46"
            rx="8"
            fill="#FFFFFF"
            stroke="#EC4899"
            strokeWidth="2"
          />
          <rect x="60" y="14" width="100" height="6" rx="3" fill="#DB2777" />
          <rect x="72" y="37" width="18" height="17" rx="3" fill="#F59E0B" fillOpacity="0.45" />
          <rect x="94" y="37" width="18" height="17" rx="3" fill="#10B981" fillOpacity="0.45" />
          <rect x="130" y="37" width="18" height="17" rx="3" fill="#10B981" fillOpacity="0.7" />
          <line
            x1="14"
            y1="28"
            x2={visible ? '102' : '14'}
            y2={visible ? '43' : '28'}
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ transition: 'all 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.25s' }}
          />
          <circle cx="14" cy="28" r="5.5" fill="#F59E0B" />
          <text x="166" y="48" className="fill-emerald-700 text-[8px] font-bold dark:fill-emerald-400">
            SHADED
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-pink-100 bg-pink-50/60 p-3.5 dark:border-pink-900/50 dark:bg-[#140B16]/70">
      <div className="flex h-16 items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5">
          <div
            className={`flex h-10 w-12 items-center justify-center rounded-xl border border-emerald-500 bg-emerald-500/20 font-mono-tech text-xs font-bold text-emerald-800 transition-all duration-700 dark:text-emerald-200 ${
              visible ? 'scale-105 shadow-sm shadow-emerald-500/25' : 'scale-95 opacity-60'
            }`}
          >
            4A ✓
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 font-mono-tech text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            4B
          </div>
        </div>
        <div
          className={`rounded-xl bg-pink-600 px-3 py-2 text-[11px] font-bold text-white shadow-xs transition-all duration-700 delay-200 ${
            visible ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
          }`}
        >
          Share Pick →
        </div>
      </div>
    </div>
  );
}

function AnimatedStepCard({ item, index }: { item: StepCardData; index: number }) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { Icon } = item;

  return (
    <div
      ref={cardRef}
      style={{ transitionDelay: `${index * 90}ms` }}
      className={`group relative rounded-3xl border border-pink-200/80 bg-white p-5 shadow-sm transition-all duration-700 ease-out hover:-translate-y-1 hover:border-pink-400 hover:shadow-lg hover:shadow-pink-500/10 dark:border-pink-900/50 dark:bg-[#211224] ${
        visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-7 scale-[0.97] opacity-0'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:scale-105 ${item.iconBg} ${item.iconColor}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <span className="font-mono-tech text-xs font-bold text-pink-400 dark:text-pink-500">
          {item.step}
        </span>
      </div>

      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
        {item.title}
      </h3>
      <p className="mt-1 text-xs text-slate-600 dark:text-pink-200/75">{item.caption}</p>

      <StepMicroVisual type={item.visualType} visible={visible} />
    </div>
  );
}

export function HowItWorksAnimated() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-t border-pink-200/70 bg-white/90 py-12 sm:py-16 dark:border-pink-900/40 dark:bg-[#190E1C]/80"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              How SunSeat works
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-pink-200/75">
              Four visual steps from highway curve to shaded seat.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => (
            <AnimatedStepCard key={item.step} item={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
