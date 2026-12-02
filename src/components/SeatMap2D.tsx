import { useState } from 'react';
import { CheckCircle2, MinusCircle, SunMedium, AlertTriangle } from 'lucide-react';
import type { BusLayoutId, SeatCategory, SeatDeck, SeatExposureResult } from '../types/journey';
import { getBusLayout } from '../engine/busLayouts';

interface SeatMap2DProps {
  busLayout: BusLayoutId;
  seatResults: SeatExposureResult[];
  selectedSeatId: string | null;
  onSelectSeat: (seatId: string) => void;
}

const CATEGORY_STYLES: Record<
  SeatCategory,
  { bg: string; border: string; text: string; icon: typeof CheckCircle2 }
> = {
  recommended: {
    bg: 'bg-emerald-500/15 hover:bg-emerald-500/25 dark:bg-emerald-500/20',
    border: 'border-emerald-600/60 dark:border-emerald-400/60',
    text: 'text-emerald-900 dark:text-emerald-200',
    icon: CheckCircle2,
  },
  moderate: {
    bg: 'bg-amber-500/15 hover:bg-amber-500/25 dark:bg-amber-500/20',
    border: 'border-amber-500/70 dark:border-amber-400/60',
    text: 'text-amber-900 dark:text-amber-200',
    icon: SunMedium,
  },
  high: {
    bg: 'bg-rose-500/15 hover:bg-rose-500/25 dark:bg-rose-500/20',
    border: 'border-rose-600/65 dark:border-rose-400/60',
    text: 'text-rose-900 dark:text-rose-200',
    icon: AlertTriangle,
  },
  neutral: {
    bg: 'bg-slate-200/70 hover:bg-slate-300/70 dark:bg-slate-800',
    border: 'border-slate-400/60 dark:border-slate-600',
    text: 'text-slate-800 dark:text-slate-200',
    icon: MinusCircle,
  },
};

export function SeatMap2D({
  busLayout,
  seatResults,
  selectedSeatId,
  onSelectSeat,
}: SeatMap2DProps) {
  const layout = getBusLayout(busLayout);
  const isSleeper = layout.id === 'sleeper-bus';
  const [activeDeck, setActiveDeck] = useState<SeatDeck>('lower');

  const filteredSeats = isSleeper
    ? seatResults.filter((sr) => (sr.seat.deck ?? 'lower') === activeDeck)
    : seatResults;

  const byRow = new Map<number, SeatExposureResult[]>();
  filteredSeats.forEach((sr) => {
    const arr = byRow.get(sr.seat.row) ?? [];
    arr.push(sr);
    byRow.set(sr.seat.row, arr);
  });

  const rows = Array.from(byRow.entries()).sort((a, b) => a[0] - b[0]);

  return (
    <div className="rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm dark:border-pink-900/50 dark:bg-[#211224]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-pink-200/70">
        <span className="font-bold uppercase tracking-wider text-pink-700 dark:text-pink-300">
          {layout.name} · 2D Grid
        </span>
        {isSleeper ? (
          <div className="inline-flex rounded-xl bg-pink-50 p-1 font-semibold dark:bg-[#140B16]">
            {(['lower', 'upper'] as const).map((deck) => (
              <button
                key={deck}
                type="button"
                onClick={() => setActiveDeck(deck)}
                className={`rounded-lg px-2.5 py-1 capitalize transition ${
                  activeDeck === deck
                    ? 'bg-pink-600 text-white'
                    : 'text-pink-900 dark:text-pink-200'
                }`}
              >
                {deck} Deck
              </button>
            ))}
          </div>
        ) : (
          <span>{layout.seatsPerRowLabel}</span>
        )}
      </div>

      <div className="mx-auto max-w-sm rounded-t-3xl rounded-b-2xl border-2 border-pink-200 bg-pink-50/40 px-3 py-3 dark:border-pink-900/60 dark:bg-[#140B16]/70">
        <div className="mb-3 flex items-center justify-between border-b border-dashed border-pink-200 pb-2 text-[11px] font-semibold text-pink-800/70 dark:border-pink-900/60 dark:text-pink-200/70">
          <span>FRONT · DOOR</span>
          <span className="rounded-md bg-pink-100 px-2 py-0.5 text-pink-900 dark:bg-pink-950 dark:text-pink-200">
            DRIVER
          </span>
        </div>

        <div className="mb-2 flex justify-between px-1 text-[10px] font-bold tracking-wider text-pink-700/60 uppercase dark:text-pink-300/60">
          <span>Left Side</span>
          <span>Aisle</span>
          <span>Right Side</span>
        </div>

        <div className="space-y-2">
          {rows.map(([rowNum, seats]) => {
            const leftSeats = seats.filter((s) => s.seat.side === 'left').sort((a, b) => a.seat.colIndex - b.seat.colIndex);
            const rightSeats = seats.filter((s) => s.seat.side === 'right').sort((a, b) => a.seat.colIndex - b.seat.colIndex);

            const renderSeat = (sr: SeatExposureResult) => {
              const st = CATEGORY_STYLES[sr.category];
              const Icon = st.icon;
              const isSelected = selectedSeatId === sr.seat.id;
              return (
                <button
                  key={sr.seat.id}
                  type="button"
                  onClick={() => onSelectSeat(sr.seat.id)}
                  title={`${sr.seat.isSleeper ? 'Berth' : 'Seat'} ${sr.seat.id} (${sr.seat.role}) — Comfort ${sr.comfortScore}/100`}
                  className={`flex ${
                    sr.seat.isSleeper ? 'min-h-[60px] min-w-[54px]' : 'min-h-[44px] min-w-[44px]'
                  } flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-xs font-semibold transition active:scale-95 ${st.bg} ${st.border} ${st.text} ${
                    isSelected ? 'ring-2 ring-pink-600 ring-offset-1 dark:ring-pink-400' : ''
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="font-mono-tech">{sr.seat.id}</span>
                  </div>
                  <span className="text-[9px] opacity-80">
                    {sr.seat.role === 'window' ? 'WIN' : 'AIS'}
                  </span>
                </button>
              );
            };

            return (
              <div key={rowNum} className="flex items-center justify-between gap-2">
                <div className="flex flex-1 gap-1.5">{leftSeats.map(renderSeat)}</div>
                <div className="font-mono-tech w-6 text-center text-[10px] font-semibold text-pink-700/60 dark:text-pink-300/60">
                  {rowNum}
                </div>
                <div className="flex flex-1 justify-end gap-1.5">{rightSeats.map(renderSeat)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
