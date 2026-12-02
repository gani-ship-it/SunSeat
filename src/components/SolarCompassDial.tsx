import { bearingToCompass } from '../engine/solarEngine';

interface SolarCompassDialProps {
  busBearingDeg: number;
  sunAzimuthDeg: number;
  sunElevationDeg: number;
  isDaylight: boolean;
  leftExposure: number;
  rightExposure: number;
}

export function SolarCompassDial({
  busBearingDeg,
  sunAzimuthDeg,
  sunElevationDeg,
  isDaylight,
  leftExposure,
  rightExposure,
}: SolarCompassDialProps) {
  const cx = 110;
  const cy = 110;
  const sunRad = ((sunAzimuthDeg - 90) * Math.PI) / 180;
  const sunRadius = 74;
  const sunX = cx + Math.cos(sunRad) * sunRadius;
  const sunY = cy + Math.sin(sunRad) * sunRadius;

  return (
    <div className="flex flex-col items-center rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm dark:border-pink-900/50 dark:bg-[#211224]">
      <div className="mb-2 flex w-full items-center justify-between text-xs">
        <span className="font-bold tracking-wider text-pink-700 uppercase dark:text-pink-300">
          Solar Azimuth Dial
        </span>
        <span className="font-mono-tech rounded-lg bg-pink-50 px-2 py-0.5 text-[11px] font-semibold text-pink-800 dark:bg-pink-950/60 dark:text-pink-200">
          {isDaylight ? `Elev ${Math.round(sunElevationDeg)}°` : 'Night'}
        </span>
      </div>

      <svg viewBox="0 0 220 220" className="h-40 w-40 sm:h-44 sm:w-44">
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle
          cx={cx}
          cy={cy}
          r={86}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          className="text-pink-200 dark:text-pink-900"
          strokeDasharray="3 4"
        />
        <circle
          cx={cx}
          cy={cy}
          r={60}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-pink-100 dark:text-pink-950"
        />

        <text x={cx} y={16} textAnchor="middle" className="fill-pink-700 text-[10px] font-bold dark:fill-pink-300">
          N
        </text>
        <text x={206} y={cy + 3} textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold">
          E
        </text>
        <text x={cx} y={211} textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold">
          S
        </text>
        <text x={14} y={cy + 3} textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold">
          W
        </text>

        {isDaylight && (
          <>
            <line
              x1={sunX}
              y1={sunY}
              x2={cx}
              y2={cy}
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            <circle cx={sunX} cy={sunY} r={18} fill="url(#sunGlow)" />
            <circle cx={sunX} cy={sunY} r={8} fill="#F59E0B" stroke="#FFFBEB" strokeWidth="2" />
          </>
        )}

        <g transform={`translate(${cx}, ${cy}) rotate(${busBearingDeg})`}>
          <rect
            x={-17}
            y={-26}
            width={5}
            height={52}
            rx={2.5}
            fill={leftExposure > 45 ? '#EF4444' : leftExposure > 18 ? '#F59E0B' : '#10B981'}
            opacity="0.95"
          />
          <rect
            x={12}
            y={-26}
            width={5}
            height={52}
            rx={2.5}
            fill={rightExposure > 45 ? '#EF4444' : rightExposure > 18 ? '#F59E0B' : '#10B981'}
            opacity="0.95"
          />
          <rect
            x={-11}
            y={-28}
            width={22}
            height={56}
            rx={5}
            fill="#2D162C"
            stroke="#F472B6"
            strokeWidth="1.5"
          />
          <rect x={-8} y={-25} width={16} height={7} rx={2} fill="#FBCFE8" opacity="0.9" />
          <polygon points="0,-39 -5,-30 5,-30" fill="#EC4899" />
          <text x={-23} y={4} textAnchor="middle" className="fill-slate-500 text-[8px] font-bold">
            L
          </text>
          <text x={23} y={4} textAnchor="middle" className="fill-slate-500 text-[8px] font-bold">
            R
          </text>
        </g>
      </svg>

      <div className="mt-1 grid w-full grid-cols-2 gap-2 text-center text-xs">
        <div className="rounded-xl bg-pink-50/70 px-2 py-1.5 dark:bg-pink-950/40">
          <span className="block text-[10px] text-slate-500 uppercase dark:text-pink-200/70">
            Bus Heading
          </span>
          <span className="font-mono-tech font-semibold text-slate-900 dark:text-white">
            {Math.round(busBearingDeg)}° {bearingToCompass(busBearingDeg)}
          </span>
        </div>
        <div className="rounded-xl bg-amber-50 px-2 py-1.5 dark:bg-amber-950/30">
          <span className="block text-[10px] text-slate-500 uppercase dark:text-amber-200/70">
            Sun Bearing
          </span>
          <span className="font-mono-tech font-semibold text-amber-600 dark:text-amber-400">
            {isDaylight ? `${Math.round(sunAzimuthDeg)}° ${bearingToCompass(sunAzimuthDeg)}` : '—'}
          </span>
        </div>
      </div>
    </div>
  );
}
