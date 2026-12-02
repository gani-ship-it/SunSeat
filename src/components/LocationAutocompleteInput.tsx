import { useEffect, useRef, useState } from 'react';
import { Loader2, LocateFixed, Map as MapIcon, MapPin, Search, X } from 'lucide-react';
import type { GeoPoint } from '../types/journey';
import { reverseGeocode, searchLocations } from '../services/geoService';
import { useLanguage } from '../context/LanguageContext';

interface LocationAutocompleteInputProps {
  label: string;
  placeholder: string;
  value: GeoPoint | null;
  onChange: (point: GeoPoint | null) => void;
  onOpenMapPicker: () => void;
  allowCurrentLocation?: boolean;
  accentColor?: 'pink' | 'rose';
}

export function LocationAutocompleteInput({
  label,
  placeholder,
  value,
  onChange,
  onOpenMapPicker,
  allowCurrentLocation = false,
  accentColor = 'pink',
}: LocationAutocompleteInputProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState(value?.label ?? '');
  const [suggestions, setSuggestions] = useState<GeoPoint[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (value?.label) {
      setQuery(value.label);
    }
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || trimmed === value?.label || trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await searchLocations(trimmed);
        setSuggestions(res);
        setOpen(true);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Search failed');
      } finally {
        setLoading(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query, value?.label]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    setErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const point = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          onChange(point);
          setQuery(point.label);
          setOpen(false);
        } catch {
          setErrorMsg('Location found, but address lookup failed.');
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMsg('Location permission denied. You can search manually or choose on map.');
        } else {
          setErrorMsg('Unable to retrieve GPS coordinates. Try manual search or map pin.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const badgeDot =
    accentColor === 'pink'
      ? 'bg-pink-600 dark:bg-pink-400'
      : 'bg-rose-500 dark:bg-rose-400';

  return (
    <div ref={wrapperRef} className="relative space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-bold tracking-wider text-pink-900/80 uppercase dark:text-pink-200">
          <span className={`h-2.5 w-2.5 rounded-full ${badgeDot}`} />
          {label}
        </label>

        <div className="flex items-center gap-1.5">
          {allowCurrentLocation && (
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={gpsLoading}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-pink-300 bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-800 transition hover:bg-pink-100 active:scale-[0.98] disabled:opacity-50 dark:border-pink-700/60 dark:bg-pink-950/60 dark:text-pink-200 dark:hover:bg-pink-900/60"
            >
              {gpsLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5" />
              )}
              <span>{t.useGps}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMapPicker}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-pink-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-pink-50 active:scale-[0.98] dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-100 dark:hover:bg-pink-950"
          >
            <MapIcon className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
            <span>{t.mapPin}</span>
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pink-400" />
        {/* 16px on mobile prevents iOS Safari auto-zoom on focus */}
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            if (suggestions.length > 0) setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (value) onChange(null);
            setErrorMsg(null);
          }}
          className="min-h-[48px] w-full rounded-2xl border border-pink-200 bg-white py-3 pr-10 pl-10 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 focus:outline-none sm:text-sm dark:border-pink-800/70 dark:bg-[#140B16] dark:text-white dark:placeholder:text-pink-300/40"
        />
        {loading ? (
          <Loader2 className="absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 animate-spin text-pink-500" />
        ) : (
          query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onChange(null);
                setSuggestions([]);
                setOpen(false);
              }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-pink-700 dark:hover:text-pink-200"
              aria-label="Clear location"
            >
              <X className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {value && (
        <p className="font-mono-tech flex items-center gap-1.5 text-[11px] font-medium text-pink-700 dark:text-pink-300">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">
            Selected: {value.lat.toFixed(4)}, {value.lng.toFixed(4)}
          </span>
        </p>
      )}

      {errorMsg && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errorMsg}</p>
      )}

      {open && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-2xl border border-pink-200 bg-white py-1.5 shadow-xl dark:border-pink-800/70 dark:bg-[#211224]">
          {suggestions.map((s, idx) => (
            <li key={`${s.lat}-${s.lng}-${idx}`}>
              <button
                type="button"
                onClick={() => {
                  onChange(s);
                  setQuery(s.label);
                  setOpen(false);
                }}
                className="flex min-h-[44px] w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition hover:bg-pink-50 dark:hover:bg-pink-950/60"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {s.shortName}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-pink-200/70">
                    {s.label}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
