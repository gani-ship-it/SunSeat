import { Cloud, Compass, Moon, Sun } from 'lucide-react';
import type { RouteSegmentSample, TimelineInterval } from '../types/journey';
import { useLanguage } from '../context/LanguageContext';

interface SunlightTimelineProps {
  intervals: TimelineInterval[];
  samples: RouteSegmentSample[];
  activeSampleIndex: number;
  onChangeSampleIndex: (idx: number) => void;
  timezoneOffsetMinutes: number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatTimeAtOffset(
  timestampMs: number,
  offsetMinutes: number,
  includeDate = false
): string {
  const shifted = new Date(timestampMs + offsetMinutes * 60 * 1000);
  const h24 = shifted.getUTCHours();
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  const timeStr = `${h12}:${mm} ${period}`;
  if (!includeDate) return timeStr;
  const mon = MONTHS[shifted.getUTCMonth()];
  const day = shifted.getUTCDate();
  return `${mon} ${day}, ${timeStr}`;
}

export function SunlightTimeline({
  intervals,
  samples,
  activeSampleIndex,
  onChangeSampleIndex,
  timezoneOffsetMinutes,
}: SunlightTimelineProps) {
  const { t } = useLanguage();
  const activeSample = samples[activeSampleIndex] ?? samples[0];
  const isMultiDay =
    samples.length >= 2 &&
    samples[samples.length - 1].timestampMs - samples[0].timestampMs > 18 * 3600 * 1000;

  return (
    <div className="space-y-4 rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-pink-900/50 dark:bg-[#211224]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {t.timelineTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-pink-200/70">
            {t.timelineSub}
          </p>
        </div>

        {activeSample && (
          <div className="font-mono-tech rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-800 dark:bg-pink-950/60 dark:text-pink-200">
            {formatTimeAtOffset(activeSample.timestampMs, timezoneOffsetMinutes, isMultiDay)} ·{' '}
            {Math.round(activeSample.distanceFromStartKm)} km · {activeSample.compassDirection}
          </div>
        )}
      </div>

      {/* Interactive Journey Scrubber */}
      <div className="rounded-2xl bg-pink-50/70 p-3 dark:bg-[#140B16]/70">
        <input
          type="range"
          min={0}
          max={Math.max(0, samples.length - 1)}
          value={activeSampleIndex}
          onChange={(e) => onChangeSampleIndex(Number(e.target.value))}
          className="h-3 w-full cursor-pointer accent-pink-600"
          aria-label="Scrub through journey sunlight timeline"
        />
        <div className="font-mono-tech mt-1.5 flex justify-between text-[11px] text-slate-500 dark:text-pink-200/70">
          <span>
            Depart{' '}
            {samples[0]
              ? formatTimeAtOffset(samples[0].timestampMs, timezoneOffsetMinutes, isMultiDay)
              : ''}
          </span>
          <span>
            Arrive{' '}
            {samples[samples.length - 1]
              ? formatTimeAtOffset(
                  samples[samples.length - 1].timestampMs,
                  timezoneOffsetMinutes,
                  isMultiDay
                )
              : ''}
          </span>
        </div>
      </div>

      {/* Horizontal swipe strip on mobile, clean grid on tablet/desktop */}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {intervals.map((iv) => {
          const isActive =
            activeSample &&
            activeSample.elapsedMin >= iv.startElapsedMin &&
            activeSample.elapsedMin <= iv.endElapsedMin + 1;

          const handleSelect = () => {
            const targetElapsed = (iv.startElapsedMin + iv.endElapsedMin) / 2;
            let bestIdx = 0;
            let bestDiff = Infinity;
            samples.forEach((s, idx) => {
              const d = Math.abs(s.elapsedMin - targetElapsed);
              if (d < bestDiff) {
                bestDiff = d;
                bestIdx = idx;
              }
            });
            onChangeSampleIndex(bestIdx);
          };

          return (
            <button
              key={iv.id}
              type="button"
              onClick={handleSelect}
              className={`min-w-[220px] shrink-0 snap-start rounded-2xl border p-3.5 text-left transition sm:min-w-0 ${
                isActive
                  ? 'border-pink-500 bg-pink-50/90 shadow-sm dark:border-pink-400 dark:bg-pink-950/50'
                  : 'border-pink-100 bg-white hover:border-pink-300 dark:border-pink-900/50 dark:bg-[#190E1C] dark:hover:border-pink-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] font-bold text-slate-900 dark:text-white">
                  {formatTimeAtOffset(iv.startTimestampMs, timezoneOffsetMinutes, isMultiDay)} –{' '}
                  {formatTimeAtOffset(iv.endTimestampMs, timezoneOffsetMinutes)}
                </span>
                {iv.isDaylight ? (
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-slate-400" />
                )}
              </div>

              <div className="mt-1 truncate text-xs font-medium text-slate-600 dark:text-pink-100">
                {iv.approxLocationLabel}
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-pink-200/70">
                <span className="inline-flex items-center gap-1">
                  <Compass className="h-3 w-3" /> {iv.compassDirection} ({Math.round(iv.bearingDeg)}°)
                </span>
                {iv.cloudCoverPct !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Cloud className="h-3 w-3" /> {iv.cloudCoverPct}%
                  </span>
                )}
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="rounded-lg bg-pink-50/80 px-2 py-1 dark:bg-pink-950/40">
                  <span className="text-slate-500 dark:text-pink-200/70">Left: </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-white">
                    {iv.leftExposure}%
                  </span>
                </div>
                <div className="rounded-lg bg-pink-50/80 px-2 py-1 dark:bg-pink-950/40">
                  <span className="text-slate-500 dark:text-pink-200/70">Right: </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-white">
                    {iv.rightExposure}%
                  </span>
                </div>
              </div>

              <div className="mt-2 text-[11px] font-semibold text-pink-700 dark:text-pink-300">
                {!iv.isDaylight
                  ? 'Night — Both sides shaded'
                  : iv.recommendedSide === 'neutral'
                    ? 'Balanced exposure'
                    : `Better side: ${iv.recommendedSide === 'left' ? 'Left' : 'Right'}`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
