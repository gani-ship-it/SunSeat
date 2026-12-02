import { Clock, X } from 'lucide-react';

export type Meridiem = 'AM' | 'PM';

export function to12hParts(time24: string): { hour12: number; minute: number; period: Meridiem } {
  const [hStr, mStr] = (time24 || '08:30').split(':');
  const h24 = Math.max(0, Math.min(23, Number(hStr) || 0));
  const minute = Math.max(0, Math.min(59, Number(mStr) || 0));
  const period: Meridiem = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute, period };
}

export function to24hString(hour12: number, minute: number, period: Meridiem): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function format24hTo12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const { hour12, minute, period } = to12hParts(time24);
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

interface TimePicker12hProps {
  label: string;
  value: string; // "HH:mm" (24h internally) or "" when optional and unset
  onChange: (val24: string) => void;
  optional?: boolean;
  optionalHint?: string;
}

export function TimePicker12h({
  label,
  value,
  onChange,
  optional = false,
  optionalHint,
}: TimePicker12hProps) {
  const isUnset = optional && !value;
  const { hour12, minute, period } = to12hParts(value || '06:00');

  // Ensure exact minute (e.g. from URL param like 08:37) appears in options
  const minuteOptions = MINUTES.includes(minute)
    ? MINUTES
    : [...MINUTES, minute].sort((a, b) => a - b);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-pink-900/80 uppercase dark:text-pink-200">
          <Clock className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
          {label}
        </label>
        {optional && !isUnset && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-pink-600 hover:text-pink-500 dark:text-pink-400"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      {isUnset ? (
        <button
          type="button"
          onClick={() => onChange('18:00')}
          className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-dashed border-pink-300 bg-pink-50/40 px-3.5 py-2.5 text-left text-sm font-medium text-pink-800 transition hover:border-pink-400 hover:bg-pink-50 dark:border-pink-800 dark:bg-[#140B16]/60 dark:text-pink-200"
        >
          <span>Auto-estimate from route</span>
          <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-semibold text-pink-600 shadow-2xs dark:bg-[#211224] dark:text-pink-300">
            Set Time
          </span>
        </button>
      ) : (
        <div className="flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-pink-200 bg-white p-1.5 focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-500/20 dark:border-pink-800/70 dark:bg-[#140B16]">
          <select
            aria-label={`${label} hour`}
            value={hour12}
            onChange={(e) => onChange(to24hString(Number(e.target.value), minute, period))}
            className="min-h-[36px] flex-1 rounded-xl bg-transparent px-2 text-center text-base font-semibold text-slate-900 focus:outline-none sm:text-sm dark:text-white"
          >
            {HOURS_12.map((h) => (
              <option key={h} value={h} className="bg-white text-slate-900 dark:bg-[#211224] dark:text-white">
                {String(h).padStart(2, '0')}
              </option>
            ))}
          </select>

          <span className="font-bold text-pink-400">:</span>

          <select
            aria-label={`${label} minute`}
            value={minute}
            onChange={(e) => onChange(to24hString(hour12, Number(e.target.value), period))}
            className="min-h-[36px] flex-1 rounded-xl bg-transparent px-2 text-center text-base font-semibold text-slate-900 focus:outline-none sm:text-sm dark:text-white"
          >
            {minuteOptions.map((m) => (
              <option key={m} value={m} className="bg-white text-slate-900 dark:bg-[#211224] dark:text-white">
                {String(m).padStart(2, '0')}
              </option>
            ))}
          </select>

          <div className="flex shrink-0 rounded-xl bg-pink-50 p-0.5 dark:bg-pink-950/60">
            {(['AM', 'PM'] as const).map((mer) => (
              <button
                key={mer}
                type="button"
                onClick={() => onChange(to24hString(hour12, minute, mer))}
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold transition ${
                  period === mer
                    ? 'bg-pink-600 text-white shadow-2xs'
                    : 'text-pink-900/70 hover:text-pink-700 dark:text-pink-200/70'
                }`}
              >
                {mer}
              </button>
            ))}
          </div>
        </div>
      )}

      {optionalHint && (
        <p className="mt-1 text-[11px] text-slate-500 dark:text-pink-200/60">{optionalHint}</p>
      )}
    </div>
  );
}
