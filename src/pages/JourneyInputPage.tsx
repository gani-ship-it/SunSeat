import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  Bus,
  Calendar,
  CloudSun,
  Flame,
  Plus,
  Shield,
  X,
} from 'lucide-react';
import type { BusLayoutId, GeoPoint, SunlightPreference } from '../types/journey';
import { BUS_LAYOUTS } from '../engine/busLayouts';
import { LocationAutocompleteInput } from '../components/LocationAutocompleteInput';
import { LocationPickerMap } from '../components/LocationPickerMap';
import { TimePicker12h } from '../components/TimePicker12h';
import { useLanguage } from '../context/LanguageContext';
import { serializeJourneyToSearchParams } from '../services/storage';
import { haversineKm, parseLocalDateTimeToUtcMs } from '../engine/solarEngine';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function JourneyInputPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [from, setFrom] = useState<GeoPoint | null>(null);
  const [viaStops, setViaStops] = useState<Array<GeoPoint | null>>([]);
  const [to, setTo] = useState<GeoPoint | null>(null);
  const [departureDate, setDepartureDate] = useState<string>(getTodayDateString());
  const [departureTime, setDepartureTime] = useState<string>('08:30');
  const [expectedArrivalDate, setExpectedArrivalDate] = useState<string>('');
  const [expectedArrivalTime, setExpectedArrivalTime] = useState<string>('');
  const [busLayout, setBusLayout] = useState<BusLayoutId>('normal-bus');
  const [preference, setPreference] = useState<SunlightPreference>('shade');
  const [hasCurtains, setHasCurtains] = useState<boolean>(false);
  const [useWeather, setUseWeather] = useState<boolean>(true);
  const [mapPickerTarget, setMapPickerTarget] = useState<'from' | 'to' | { viaIndex: number } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const addViaStop = () => {
    if (viaStops.length >= 3) return;
    setViaStops((prev) => [...prev, null]);
  };

  const updateViaStop = (idx: number, point: GeoPoint | null) => {
    setViaStops((prev) => prev.map((v, i) => (i === idx ? point : v)));
    setValidationError(null);
  };

  const removeViaStop = (idx: number) => {
    setViaStops((prev) => prev.filter((_, i) => i !== idx));
    setValidationError(null);
  };

  const hasCustomArrival = Boolean(expectedArrivalDate || expectedArrivalTime);

  const enableCustomArrival = () => {
    setExpectedArrivalDate(departureDate);
    setExpectedArrivalTime('18:00');
    setValidationError(null);
  };

  const clearCustomArrival = () => {
    setExpectedArrivalDate('');
    setExpectedArrivalTime('');
    setValidationError(null);
  };

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
    setValidationError(null);
  };

  const applySampleRoute = (sampleFrom: GeoPoint, sampleTo: GeoPoint, time: string) => {
    setFrom(sampleFrom);
    setTo(sampleTo);
    setDepartureTime(time);
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from) {
      setValidationError('Please select a starting location using GPS, Map Pin, or Search.');
      return;
    }
    if (!to) {
      setValidationError('Please select a destination location using Map Pin or Search.');
      return;
    }
    if (haversineKm(from.lat, from.lng, to.lat, to.lng) < 1) {
      setValidationError('Starting location and destination are too close. Pick locations at least 1 km apart.');
      return;
    }
    if (!departureDate || !departureTime) {
      setValidationError('Please enter both departure date and departure time.');
      return;
    }

    if (hasCustomArrival) {
      const arrDate = expectedArrivalDate || departureDate;
      const arrTime = expectedArrivalTime || '18:00';
      const depMs = parseLocalDateTimeToUtcMs(departureDate, departureTime, 330);
      const arrMs = parseLocalDateTimeToUtcMs(arrDate, arrTime, 330);
      if (arrMs <= depMs) {
        setValidationError('Arrival date & time must be after departure date & time.');
        return;
      }
      if (arrMs - depMs > 7 * 24 * 60 * 60 * 1000) {
        setValidationError('Journey duration cannot exceed 7 days.');
        return;
      }
    }

    const validVia = viaStops.filter((v): v is GeoPoint => v !== null);
    if (validVia.length !== viaStops.length) {
      setValidationError('Please select a city for each added Via Stop, or remove empty ones.');
      return;
    }

    const qs = serializeJourneyToSearchParams({
      from,
      to,
      via: validVia.length > 0 ? validVia : undefined,
      departureDate,
      departureTime,
      expectedArrivalDate: hasCustomArrival ? expectedArrivalDate || departureDate : undefined,
      expectedArrivalTime: hasCustomArrival ? expectedArrivalTime || '18:00' : undefined,
      busLayout,
      preference,
      hasCurtains,
      useWeather,
    });

    navigate(`/analyze?${qs}`);
  };

  return (
    <div className="cartographic-grid min-h-[calc(100dvh-61px)] pt-7 pb-28 sm:py-10">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <div className="mb-5 space-y-2">
          <span className="font-mono-tech text-xs font-bold tracking-wider text-pink-600 uppercase dark:text-pink-400">
            {t.journeySetup}
          </span>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            {t.journeyHeading}
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm dark:text-pink-200/75">
            {t.journeySub}
          </p>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-1 text-xs">
            <span className="shrink-0 font-medium text-slate-500 dark:text-pink-200/60">
              {t.quickFill}
            </span>
            <button
              type="button"
              onClick={() =>
                applySampleRoute(
                  { lat: 12.9716, lng: 77.5946, label: 'Bengaluru, Karnataka, India', shortName: 'Bengaluru' },
                  { lat: 17.385, lng: 78.4867, label: 'Hyderabad, Telangana, India', shortName: 'Hyderabad' },
                  '07:30'
                )
              }
              className="shrink-0 rounded-xl border border-pink-200 bg-white px-3 py-1.5 font-semibold text-pink-900 hover:bg-pink-50 dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-100"
            >
              Bengaluru → Hyderabad
            </button>
            <button
              type="button"
              onClick={() =>
                applySampleRoute(
                  { lat: 19.076, lng: 72.8777, label: 'Mumbai, Maharashtra, India', shortName: 'Mumbai' },
                  { lat: 18.5204, lng: 73.8567, label: 'Pune, Maharashtra, India', shortName: 'Pune' },
                  '15:30'
                )
              }
              className="shrink-0 rounded-xl border border-pink-200 bg-white px-3 py-1.5 font-semibold text-pink-900 hover:bg-pink-50 dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-100"
            >
              Mumbai → Pune
            </button>
          </div>
        </div>

        <form
          id="sunseat-journey-form"
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-pink-200/80 bg-white p-4 shadow-xl shadow-pink-500/8 sm:space-y-6 sm:p-7 dark:border-pink-900/50 dark:bg-[#211224]"
        >
          {/* Locations Section */}
          <div className="space-y-3.5">
            <LocationAutocompleteInput
              label={t.fromLabel}
              placeholder={t.fromPlaceholder}
              value={from}
              onChange={(p) => {
                setFrom(p);
                setValidationError(null);
              }}
              onOpenMapPicker={() => setMapPickerTarget('from')}
              allowCurrentLocation
              accentColor="pink"
            />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50/80 px-3.5 py-1 text-xs font-semibold text-pink-800 transition hover:bg-pink-100 active:scale-95 dark:border-pink-800 dark:bg-pink-950/60 dark:text-pink-200"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {t.swapFromTo}
              </button>

              {viaStops.length < 3 && (
                <button
                  type="button"
                  onClick={addViaStop}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-dashed border-pink-300 bg-white px-3.5 py-1 text-xs font-semibold text-pink-700 transition hover:border-pink-400 hover:bg-pink-50 active:scale-95 dark:border-pink-700 dark:bg-[#140B16] dark:text-pink-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.addViaStop} ({viaStops.length}/3)
                </button>
              )}
            </div>

            {viaStops.map((viaPt, idx) => (
              <div
                key={idx}
                className="relative rounded-2xl border border-pink-200/80 bg-pink-50/35 p-3 dark:border-pink-900/50 dark:bg-[#140B16]/45"
              >
                <button
                  type="button"
                  onClick={() => removeViaStop(idx)}
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                >
                  <X className="h-3.5 w-3.5" /> {t.remove}
                </button>
                <LocationAutocompleteInput
                  label={`${t.viaStopLabel} ${idx + 1}`}
                  placeholder={t.fromPlaceholder}
                  value={viaPt}
                  onChange={(p) => updateViaStop(idx, p)}
                  onOpenMapPicker={() => setMapPickerTarget({ viaIndex: idx })}
                  allowCurrentLocation={false}
                  accentColor="pink"
                />
              </div>
            ))}

            <LocationAutocompleteInput
              label={t.toLabel}
              placeholder={t.toPlaceholder}
              value={to}
              onChange={(p) => {
                setTo(p);
                setValidationError(null);
              }}
              onOpenMapPicker={() => setMapPickerTarget('to')}
              allowCurrentLocation={false}
              accentColor="rose"
            />
          </div>

          <hr className="border-pink-100 dark:border-pink-900/50" />

          {/* Departure & Multi-Day Arrival Schedule (12-Hour AM/PM) */}
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-pink-900/80 uppercase dark:text-pink-200">
                  <Calendar className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
                  {t.departureDate}
                </label>
                <input
                  type="date"
                  required
                  value={departureDate}
                  onChange={(e) => {
                    const nextDep = e.target.value;
                    setDepartureDate(nextDep);
                    if (expectedArrivalDate && expectedArrivalDate < nextDep) {
                      setExpectedArrivalDate(nextDep);
                    }
                    setValidationError(null);
                  }}
                  className="min-h-[48px] w-full rounded-2xl border border-pink-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-900 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 focus:outline-none sm:text-sm dark:border-pink-800/70 dark:bg-[#140B16] dark:text-white"
                />
              </div>

              <TimePicker12h
                label={t.departureTime}
                value={departureTime}
                onChange={(val) => {
                  setDepartureTime(val);
                  setValidationError(null);
                }}
              />
            </div>

            {/* Optional Multi-Day Arrival Date & Time */}
            {!hasCustomArrival ? (
              <button
                type="button"
                onClick={enableCustomArrival}
                className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-dashed border-pink-300 bg-pink-50/40 px-4 py-2.5 text-left text-xs font-medium text-pink-900 transition hover:border-pink-400 hover:bg-pink-50 sm:text-sm dark:border-pink-800 dark:bg-[#140B16]/60 dark:text-pink-200"
              >
                <span>
                  {t.arrivalAutoLabel} <strong className="font-semibold">{t.autoEstimate}</strong>
                </span>
                <span className="shrink-0 rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-pink-600 shadow-2xs dark:bg-[#211224] dark:text-pink-300">
                  {t.setArrival}
                </span>
              </button>
            ) : (
              <div className="space-y-3 rounded-2xl border border-pink-200 bg-pink-50/40 p-3.5 dark:border-pink-800/60 dark:bg-[#140B16]/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-pink-800 uppercase dark:text-pink-300">
                    {t.expectedArrivalHeading}
                  </span>
                  <button
                    type="button"
                    onClick={clearCustomArrival}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-pink-600 hover:bg-pink-100 dark:text-pink-400 dark:hover:bg-pink-950"
                  >
                    <X className="h-3.5 w-3.5" /> {t.autoEstimate}
                  </button>
                </div>

                <div className="grid gap-3.5 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-pink-900/80 uppercase dark:text-pink-200">
                      <Calendar className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
                      {t.arrivalDate}
                    </label>
                    <input
                      type="date"
                      min={departureDate}
                      value={expectedArrivalDate || departureDate}
                      onChange={(e) => {
                        setExpectedArrivalDate(e.target.value);
                        setValidationError(null);
                      }}
                      className="min-h-[48px] w-full rounded-2xl border border-pink-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-900 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 focus:outline-none sm:text-sm dark:border-pink-800/70 dark:bg-[#140B16] dark:text-white"
                    />
                  </div>

                  <TimePicker12h
                    label={t.arrivalTime}
                    value={expectedArrivalTime || '18:00'}
                    onChange={(val) => {
                      setExpectedArrivalTime(val);
                      setValidationError(null);
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <hr className="border-pink-100 dark:border-pink-900/50" />

          {/* Two Bus Types: Normal Bus vs Sleeper Bus */}
          <div className="space-y-4">
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-pink-900/80 uppercase dark:text-pink-200">
                <Bus className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
                {t.busType}
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {Object.values(BUS_LAYOUTS).map((layout) => {
                  const active = busLayout === layout.id;
                  const name = layout.id === 'normal-bus' ? t.normalBusName : t.sleeperBusName;
                  const sub = layout.id === 'normal-bus' ? t.normalBusSub : t.sleeperBusSub;
                  return (
                    <button
                      key={layout.id}
                      type="button"
                      onClick={() => setBusLayout(layout.id)}
                      className={`min-h-[60px] rounded-2xl border p-3.5 text-left transition active:scale-[0.99] ${
                        active
                          ? 'border-pink-600 bg-pink-50/90 ring-2 ring-pink-500/20 dark:border-pink-400 dark:bg-pink-950/60'
                          : 'border-pink-100 hover:border-pink-300 dark:border-pink-900/50 dark:hover:border-pink-700'
                      }`}
                    >
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {name}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-pink-200/70">
                        {sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-pink-100 p-3 dark:border-pink-900/50">
                <span className="block text-xs font-bold text-pink-900/80 dark:text-pink-200">
                  {t.comfortGoal}
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPreference('shade')}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      preference === 'shade'
                        ? 'bg-pink-600 text-white shadow-xs'
                        : 'bg-pink-50 text-pink-900 dark:bg-pink-950/40 dark:text-pink-200'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5" /> {t.mostShade}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreference('warmth')}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      preference === 'warmth'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'bg-pink-50 text-pink-900 dark:bg-pink-950/40 dark:text-pink-200'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" /> {t.wantWarmth}
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-3 rounded-2xl border border-pink-100 p-3.5 text-xs dark:border-pink-900/50">
                <label className="flex min-h-[28px] cursor-pointer items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-pink-100">
                    <CloudSun className="h-4 w-4 text-amber-500" />
                    {t.includeWeather}
                  </span>
                  <input
                    type="checkbox"
                    checked={useWeather}
                    onChange={(e) => setUseWeather(e.target.checked)}
                    className="h-5 w-5 accent-pink-600"
                  />
                </label>

                <label className="flex min-h-[28px] cursor-pointer items-center justify-between gap-2">
                  <span className="font-medium text-slate-700 dark:text-pink-100">
                    {t.heavyCurtains}
                  </span>
                  <input
                    type="checkbox"
                    checked={hasCurtains}
                    onChange={(e) => setHasCurtains(e.target.checked)}
                    className="h-5 w-5 accent-pink-600"
                  />
                </label>
              </div>
            </div>
          </div>

          {validationError && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <button
            type="submit"
            className="hidden min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-pink-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-pink-600/25 transition hover:bg-pink-500 sm:flex"
          >
            <span>{t.analyzeBtnDesktop}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Sticky Thumb-Zone Submit Bar on Mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-pink-200/80 bg-white/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden dark:border-pink-900/50 dark:bg-[#190E1C]/95">
        <button
          type="submit"
          form="sunseat-journey-form"
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-pink-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-600/25 active:scale-[0.99]"
        >
          <span>{t.analyzeBtnMobile}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {mapPickerTarget && (
        <LocationPickerMap
          title={
            mapPickerTarget === 'from'
              ? 'Select Starting Location on Map'
              : mapPickerTarget === 'to'
                ? 'Select Destination Location on Map'
                : `Select Via Stop ${mapPickerTarget.viaIndex + 1} on Map`
          }
          initialPoint={
            mapPickerTarget === 'from'
              ? from
              : mapPickerTarget === 'to'
                ? to
                : viaStops[mapPickerTarget.viaIndex] ?? null
          }
          onConfirm={(point) => {
            if (mapPickerTarget === 'from') setFrom(point);
            else if (mapPickerTarget === 'to') setTo(point);
            else updateViaStop(mapPickerTarget.viaIndex, point);
            setMapPickerTarget(null);
            setValidationError(null);
          }}
          onClose={() => setMapPickerTarget(null)}
        />
      )}
    </div>
  );
}
