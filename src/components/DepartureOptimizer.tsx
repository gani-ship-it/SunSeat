import { Check, Clock, Moon, Sparkles } from 'lucide-react';
import type { DepartureOptimizationResult, DepartureSlotOption } from '../types/journey';
import { format24hTo12h } from './TimePicker12h';
import { useLanguage } from '../context/LanguageContext';

interface DepartureOptimizerProps {
  optimization: DepartureOptimizationResult;
  baseDepartureDate: string;
  onSelectSlot: (slot: DepartureSlotOption) => void;
}

function formatOffsetLabel(offsetMin: number): string {
  if (offsetMin === 0) return 'Selected';
  const hrs = Math.abs(offsetMin) / 60;
  return offsetMin < 0 ? `${hrs}h earlier` : `${hrs}h later`;
}

export function DepartureOptimizer({
  optimization,
  baseDepartureDate,
  onSelectSlot,
}: DepartureOptimizerProps) {
  const { t } = useLanguage();
  return (
    <section className="space-y-4 rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-pink-900/50 dark:bg-[#211224]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.optimizerTitle}
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-pink-200/70">
            {t.optimizerSub}
          </p>
        </div>

        <span className="font-mono-tech rounded-xl bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-pink-700 dark:bg-pink-950/60 dark:text-pink-300">
          5 Slots Analyzed
        </span>
      </div>

      {/* Insight Banner */}
      <div
        className={`flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-medium ${
          optimization.bestSlot.offsetMin === 0
            ? 'border-emerald-500/30 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
            : 'border-pink-300/70 bg-pink-50/80 text-pink-900 dark:border-pink-800/70 dark:bg-pink-950/50 dark:text-pink-100'
        }`}
      >
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
        <span>{optimization.insight}</span>
      </div>

      {/* Horizontal swipe strip on mobile, 5-column grid on desktop */}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {optimization.slots.map((slot) => {
          const dateChanged = slot.departureDate !== baseDepartureDate;
          return (
            <button
              key={slot.offsetMin}
              type="button"
              onClick={() => !slot.isSelected && onSelectSlot(slot)}
              className={`min-w-[162px] shrink-0 snap-start rounded-2xl border p-3 text-left transition active:scale-[0.98] lg:min-w-0 ${
                slot.isSelected
                  ? 'border-pink-600 bg-pink-50/90 ring-2 ring-pink-500/20 dark:border-pink-400 dark:bg-pink-950/50'
                  : slot.isBestSlot
                    ? 'border-emerald-500/70 bg-emerald-50/50 hover:border-emerald-600 dark:border-emerald-500/50 dark:bg-emerald-950/20'
                    : 'border-pink-100 bg-white hover:border-pink-300 dark:border-pink-900/50 dark:bg-[#190E1C] dark:hover:border-pink-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-pink-200/70">
                  {formatOffsetLabel(slot.offsetMin)}
                </span>
                {slot.isBestSlot && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-bold text-white uppercase">
                    <Check className="h-2.5 w-2.5" /> Best
                  </span>
                )}
              </div>

              <div className="font-mono-tech mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {format24hTo12h(slot.departureTime)}
              </div>
              {dateChanged && (
                <div className="font-mono-tech text-[10px] text-pink-600 dark:text-pink-400">
                  {slot.departureDate}
                </div>
              )}

              {/* Mini L vs R sun bars */}
              <div className="mt-2.5 space-y-1 text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 font-bold text-slate-500">L</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-pink-100 dark:bg-pink-950">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${slot.leftOverallExposure}%` }}
                    />
                  </div>
                  <span className="font-mono-tech w-7 text-right font-semibold text-slate-700 dark:text-pink-100">
                    {slot.leftOverallExposure}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 font-bold text-slate-500">R</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-pink-100 dark:bg-pink-950">
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{ width: `${slot.rightOverallExposure}%` }}
                    />
                  </div>
                  <span className="font-mono-tech w-7 text-right font-semibold text-slate-700 dark:text-pink-100">
                    {slot.rightOverallExposure}%
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold">
                <span className="text-pink-700 dark:text-pink-300">
                  {slot.isNightJourney ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                      <Moon className="h-3 w-3" /> Night
                    </span>
                  ) : slot.recommendedSide === 'neutral' ? (
                    'Balanced'
                  ) : (
                    `Pick ${slot.recommendedSide === 'left' ? 'Left' : 'Right'}`
                  )}
                </span>
                {!slot.isSelected && (
                  <span className="text-[10px] text-pink-600 underline dark:text-pink-400">
                    Use
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
