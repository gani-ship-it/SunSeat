import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Cloud,
  Info,
  Loader2,
  Moon,
  Share2,
  ShieldCheck,
  Sun,
  Ticket,
} from 'lucide-react';
import type { DepartureSlotOption, JourneyAnalysis } from '../types/journey';
import type { CloudSample, RouteResponse } from '../services/geoService';
import { fetchDrivingRoute, fetchHourlyCloudCover } from '../services/geoService';
import {
  deserializeJourneyFromSearchParams,
  saveRecentJourney,
  serializeJourneyToSearchParams,
  type SavedJourneyQuery,
} from '../services/storage';
import { analyzeJourney, optimizeDepartureSlots } from '../engine/solarEngine';
import { getBusLayout } from '../engine/busLayouts';
import { SolarCompassDial } from '../components/SolarCompassDial';
import { DepartureOptimizer } from '../components/DepartureOptimizer';
import { RouteMap } from '../components/RouteMap';
import { SunlightTimeline, formatTimeAtOffset } from '../components/SunlightTimeline';
import { ShareCardModal } from '../components/ShareCardModal';
import { format24hTo12h } from '../components/TimePicker12h';
import { useLanguage } from '../context/LanguageContext';

const Bus3DScene = React.lazy(() =>
  import('../components/Bus3DScene').then((m) => ({ default: m.Bus3DScene }))
);

interface LocationResultState {
  route: RouteResponse;
  analysis: JourneyAnalysis;
  query: SavedJourneyQuery;
  hourlyCloudCover?: CloudSample[];
}

function formatDuration(minutes: number): string {
  const days = Math.floor(minutes / (24 * 60));
  const rem = minutes % (24 * 60);
  const h = Math.floor(rem / 60);
  const m = rem % 60;
  if (days > 0) return `${days}d ${h}h ${m}m`;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const passedState = (location.state as LocationResultState | null) ?? null;

  const [data, setData] = useState<LocationResultState | null>(passedState);
  const [loading, setLoading] = useState<boolean>(!passedState);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(
    passedState?.analysis.topRecommendedSeatIds[0] ?? null
  );
  const [activeSampleIndex, setActiveSampleIndex] = useState<number>(0);
  const [shareOpen, setShareOpen] = useState<boolean>(false);

  useEffect(() => {
    if (passedState) return;
    let cancelled = false;
    const parsed = deserializeJourneyFromSearchParams(location.search);
    if (!parsed) {
      navigate('/plan', { replace: true });
      return;
    }

    async function computeOnRefresh() {
      if (!parsed) return;
      setLoading(true);
      setError(null);
      try {
        const route = await fetchDrivingRoute(parsed.from, parsed.to, parsed.via);
        const mid = route.routePoints[Math.floor(route.routePoints.length / 2)] ?? [
          parsed.from.lat,
          parsed.from.lng,
        ];
        const clouds = parsed.useWeather
          ? await fetchHourlyCloudCover(
              mid[0],
              mid[1],
              parsed.departureDate,
              parsed.expectedArrivalDate
            )
          : [];
        const analysis = analyzeJourney({
          from: parsed.from,
          to: parsed.to,
          departureDate: parsed.departureDate,
          departureTime: parsed.departureTime,
          expectedArrivalDate: parsed.expectedArrivalDate,
          expectedArrivalTime: parsed.expectedArrivalTime,
          routePoints: route.routePoints,
          estimatedDurationMin: route.estimatedDurationMin,
          distanceKm: route.distanceKm,
          busLayout: parsed.busLayout,
          preference: parsed.preference,
          hasCurtains: parsed.hasCurtains,
          hourlyCloudCover: clouds,
        });
        if (!cancelled) {
          setData({ route, analysis, query: parsed, hourlyCloudCover: clouds });
          setSelectedSeatId(analysis.topRecommendedSeatIds[0] ?? null);
          setLoading(false);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Failed to recompute journey.');
          setLoading(false);
        }
      }
    }

    computeOnRefresh();
    return () => {
      cancelled = true;
    };
  }, [location.search, navigate, passedState]);

  const optimization = useMemo(() => {
    if (!data) return null;
    return optimizeDepartureSlots({
      from: data.query.from,
      to: data.query.to,
      departureDate: data.query.departureDate,
      departureTime: data.query.departureTime,
      expectedArrivalDate: data.query.expectedArrivalDate,
      expectedArrivalTime: data.query.expectedArrivalTime,
      routePoints: data.route.routePoints,
      estimatedDurationMin: data.route.estimatedDurationMin,
      distanceKm: data.route.distanceKm,
      busLayout: data.query.busLayout,
      preference: data.query.preference,
      hasCurtains: data.query.hasCurtains,
      hourlyCloudCover: data.hourlyCloudCover,
    });
  }, [data]);

  const handleSelectSlot = (slot: DepartureSlotOption) => {
    if (!data) return;
    const nextQuery: SavedJourneyQuery = {
      ...data.query,
      departureDate: slot.departureDate,
      departureTime: slot.departureTime,
      expectedArrivalDate: slot.expectedArrivalDate,
      expectedArrivalTime: slot.expectedArrivalTime,
    };
    const nextAnalysis = analyzeJourney({
      from: nextQuery.from,
      to: nextQuery.to,
      departureDate: nextQuery.departureDate,
      departureTime: nextQuery.departureTime,
      expectedArrivalDate: nextQuery.expectedArrivalDate,
      expectedArrivalTime: nextQuery.expectedArrivalTime,
      routePoints: data.route.routePoints,
      estimatedDurationMin: data.route.estimatedDurationMin,
      distanceKm: data.route.distanceKm,
      busLayout: nextQuery.busLayout,
      preference: nextQuery.preference,
      hasCurtains: nextQuery.hasCurtains,
      hourlyCloudCover: data.hourlyCloudCover,
    });

    saveRecentJourney(nextQuery);
    const nextState: LocationResultState = {
      route: data.route,
      analysis: nextAnalysis,
      query: nextQuery,
      hourlyCloudCover: data.hourlyCloudCover,
    };
    setData(nextState);
    setSelectedSeatId(nextAnalysis.topRecommendedSeatIds[0] ?? null);
    setActiveSampleIndex(0);
    navigate(`/results?${serializeJourneyToSearchParams(nextQuery)}`, {
      replace: true,
      state: nextState,
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100dvh-61px)] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-pink-600" />
        <p className="text-sm font-medium text-slate-600 dark:text-pink-200">
          Rebuilding route and solar exposure model...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[calc(100dvh-61px)] flex-col items-center justify-center gap-4 px-4 text-center">
        <AlertTriangle className="h-10 w-10 text-rose-500" />
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Unable to load journey results
        </h2>
        <p className="max-w-md text-sm text-slate-600 dark:text-pink-200/75">
          {error || 'Please start a new journey calculation.'}
        </p>
        <Link
          to="/plan"
          className="rounded-2xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Plan a Journey
        </Link>
      </div>
    );
  }

  const { route, analysis, query } = data;
  const layout = getBusLayout(query.busLayout);
  const activeSample = analysis.samples[activeSampleIndex] ?? analysis.samples[0];
  const selectedSeat =
    analysis.seatResults.find((s) => s.seat.id === selectedSeatId) ?? analysis.seatResults[0];

  const fromName = query.from.shortName || query.from.label.split(',')[0];
  const toName = query.to.shortName || query.to.label.split(',')[0];
  const viaLabel =
    query.via && query.via.length > 0
      ? `via ${query.via.map((v) => v.shortName || v.label.split(',')[0]).join(', ')}`
      : '';

  const winnerTitle = analysis.isNightJourney
    ? t.nightTitle
    : analysis.recommendedSide === 'neutral'
      ? t.balancedTitle
      : analysis.recommendedSide === 'left'
        ? t.chooseLeftTitle
        : t.chooseRightTitle;

  const localizedSummary = t.recommendationSummary({
    isNight: analysis.isNightJourney,
    recommendedSide: analysis.recommendedSide,
    isWarmth: query.preference === 'warmth',
    leftExp: analysis.leftOverallExposure,
    rightExp: analysis.rightOverallExposure,
  });

  const localizedCheatSheet = t.cheatSheetSummary({
    isNight: analysis.isNightJourney,
    recommendedSide: analysis.recommendedSide,
    isWarmth: query.preference === 'warmth',
    maxRow: Math.max(4, layout.rows - 1),
    topSeats: analysis.topRecommendedSeatIds,
  });

  const confidenceLabel =
    analysis.confidence === 'high'
      ? t.confidenceHigh
      : analysis.confidence === 'medium'
        ? t.confidenceMedium
        : t.confidenceLow;

  return (
    <div className="cartographic-grid min-h-[100dvh] pb-16">
      <div className="mx-auto max-w-7xl space-y-6 px-5 pt-6 sm:px-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/plan"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-semibold text-pink-900 hover:bg-pink-50 dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-100 dark:hover:bg-pink-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.edit}
            </Link>
            <div className="min-w-0">
              <h1 className="font-display truncate text-lg font-bold text-slate-900 sm:text-2xl dark:text-white">
                {fromName} → {toName}
              </h1>
              <p className="font-mono-tech truncate text-[11px] text-slate-500 sm:text-xs dark:text-pink-200/70">
                {viaLabel ? `${viaLabel} · ` : ''}
                {query.departureDate} {format24hTo12h(query.departureTime)}
                {query.expectedArrivalDate && query.expectedArrivalDate !== query.departureDate
                  ? ` → ${query.expectedArrivalDate}`
                  : ''}{' '}
                · {analysis.distanceKm} km · ~{formatDuration(analysis.totalDurationMin)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-pink-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-pink-500 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" />
            <span>{t.shareSeatPick}</span>
          </button>
        </div>

        {/* Section A: Overall Recommendation Banner */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm sm:p-6 lg:col-span-8 dark:border-pink-900/50 dark:bg-[#211224]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/12 px-3 py-1 text-xs font-semibold text-pink-700 dark:text-pink-300">
                  {analysis.isNightJourney ? (
                    <Moon className="h-3.5 w-3.5" />
                  ) : (
                    <Sun className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {query.preference === 'warmth' ? t.warmthModeBadge : t.shadeRecBadge}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                  {winnerTitle}
                </h2>
              </div>

              <span
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  analysis.confidence === 'high'
                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : analysis.confidence === 'medium'
                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      : 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200'
                }`}
              >
                {confidenceLabel}
              </span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-pink-100/85">
              {localizedSummary}
            </p>

            {/* Left vs Right Exposure Bars */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div
                className={`rounded-2xl border p-3.5 ${
                  analysis.recommendedSide === 'left'
                    ? 'border-emerald-500/60 bg-emerald-50/70 dark:bg-emerald-950/25'
                    : 'border-pink-100 bg-pink-50/40 dark:border-pink-900/50 dark:bg-[#140B16]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-pink-100">{t.leftSideExposure}</span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-white">
                    {analysis.leftOverallExposure}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-pink-100 dark:bg-pink-950">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{ width: `${analysis.leftOverallExposure}%` }}
                  />
                </div>
                {analysis.hasWeatherAdjustment && (
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-pink-200/60">
                    {t.clearSkyLabel} {analysis.leftRawExposure}%
                  </p>
                )}
              </div>

              <div
                className={`rounded-2xl border p-3.5 ${
                  analysis.recommendedSide === 'right'
                    ? 'border-emerald-500/60 bg-emerald-50/70 dark:bg-emerald-950/25'
                    : 'border-pink-100 bg-pink-50/40 dark:border-pink-900/50 dark:bg-[#140B16]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-pink-100">{t.rightSideExposure}</span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-white">
                    {analysis.rightOverallExposure}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-pink-100 dark:bg-pink-950">
                  <div
                    className="h-full rounded-full bg-rose-500 transition-all"
                    style={{ width: `${analysis.rightOverallExposure}%` }}
                  />
                </div>
                {analysis.hasWeatherAdjustment && (
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-pink-200/60">
                    {t.clearSkyLabel} {analysis.rightRawExposure}%
                  </p>
                )}
              </div>
            </div>

            {/* Booking Cheat Sheet */}
            <div className="mt-4 flex flex-col gap-1 rounded-2xl border border-pink-200 bg-pink-50/80 px-4 py-3 text-xs dark:border-pink-800/60 dark:bg-pink-950/45">
              <div className="flex items-center gap-2 font-bold text-pink-900 dark:text-pink-100">
                <Ticket className="h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
                <span>{localizedCheatSheet}</span>
              </div>
              <span className="text-[11px] text-pink-800/80 dark:text-pink-200/75">
                {analysis.timezoneLabel} ·{' '}
                {layout.id === 'normal-bus' ? t.normalBusName : t.sleeperBusName}
              </span>
            </div>

            {analysis.hasWeatherAdjustment && analysis.averageCloudCoverPct !== null && (
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-pink-200/75">
                <Cloud className="h-4 w-4 shrink-0 text-pink-500" />
                <span>
                  Forecast shows ~{analysis.averageCloudCoverPct}% average cloud cover along the
                  route (separated from clear-sky geometry above).
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            {activeSample && (
              <SolarCompassDial
                busBearingDeg={activeSample.bearingDeg}
                sunAzimuthDeg={activeSample.sunAzimuthDeg}
                sunElevationDeg={activeSample.sunElevationDeg}
                isDaylight={activeSample.isDaylight}
                leftExposure={activeSample.weatherAdjustedLeft}
                rightExposure={activeSample.weatherAdjustedRight}
              />
            )}
          </div>
        </section>

        {/* Departure Time Optimizer (±2h comparison) */}
        {optimization && (
          <DepartureOptimizer
            optimization={optimization}
            baseDepartureDate={query.departureDate}
            onSelectSlot={handleSelectSlot}
          />
        )}

        {/* Section D: Interactive 3D Bus Model + Seat Inspector */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Suspense
              fallback={
                <div className="flex h-[340px] items-center justify-center rounded-3xl border border-pink-200 bg-[#1A0D1E] text-sm text-pink-100 sm:h-[460px]">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-pink-400" />
                  Loading 3D Cutaway Coach...
                </div>
              }
            >
              <Bus3DScene
                busLayout={query.busLayout}
                seatResults={analysis.seatResults}
                selectedSeatId={selectedSeatId}
                onSelectSeat={setSelectedSeatId}
                relativeSunAngleDeg={activeSample?.relativeSunAngleDeg ?? 90}
                sunElevationDeg={activeSample?.sunElevationDeg ?? 35}
                isDaylight={activeSample?.isDaylight ?? true}
              />
            </Suspense>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-pink-900/50 dark:bg-[#211224] lg:col-span-4">
            {selectedSeat ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold tracking-wider text-pink-700 uppercase dark:text-pink-300">
                      {t.seatInspector}
                    </span>
                    <h3 className="font-display mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
                      {selectedSeat.seat.id}
                    </h3>
                    <p className="text-xs capitalize text-slate-500 dark:text-pink-200/70">
                      {selectedSeat.seat.deck ? `${selectedSeat.seat.deck} Deck · ` : ''}
                      {selectedSeat.seat.isSleeper ? 'Bay' : 'Row'} {selectedSeat.seat.row} ·{' '}
                      {t.sideName(selectedSeat.seat.side)} · {selectedSeat.seat.role}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-pink-50 px-3 py-2 text-center dark:bg-pink-950/60">
                    <span className="block text-[10px] font-semibold text-pink-700 uppercase dark:text-pink-300">
                      {t.comfortLabel}
                    </span>
                    <span className="font-mono-tech text-lg font-bold text-pink-600 dark:text-pink-300">
                      {selectedSeat.comfortScore}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-2xl bg-pink-50/60 p-3 dark:bg-[#140B16]/60">
                    <span className="block text-slate-500 dark:text-pink-200/70">{t.avgSun}</span>
                    <span className="font-mono-tech mt-0.5 block text-base font-bold text-slate-900 dark:text-white">
                      {selectedSeat.adjustedExposureScore}%
                    </span>
                  </div>
                  <div className="rounded-2xl bg-pink-50/60 p-3 dark:bg-[#140B16]/60">
                    <span className="block text-slate-500 dark:text-pink-200/70">{t.peakGlare}</span>
                    <span className="font-mono-tech mt-0.5 block text-base font-bold text-slate-900 dark:text-white">
                      {selectedSeat.peakExposurePct}%
                    </span>
                  </div>
                  <div className="rounded-2xl bg-pink-50/60 p-3 dark:bg-[#140B16]/60">
                    <span className="block text-slate-500 dark:text-pink-200/70">{t.directSun}</span>
                    <span className="font-mono-tech mt-0.5 block text-base font-bold text-slate-900 dark:text-white">
                      ~{selectedSeat.directSunMinutes} min
                    </span>
                  </div>
                  <div className="rounded-2xl bg-pink-50/60 p-3 dark:bg-[#140B16]/60">
                    <span className="block text-slate-500 dark:text-pink-200/70">{t.clearSky}</span>
                    <span className="font-mono-tech mt-0.5 block text-base font-bold text-slate-900 dark:text-white">
                      {selectedSeat.rawExposureScore}%
                    </span>
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-pink-100">
                    Seat Sunlight Over Trip Intervals
                  </span>
                  <div className="flex h-20 items-end gap-1.5 rounded-2xl bg-pink-50/60 p-3 dark:bg-[#140B16]/60">
                    {selectedSeat.intervalExposures.map((val, idx) => {
                      const iv = analysis.intervals[idx];
                      const barColor =
                        val > 55
                          ? 'bg-rose-500'
                          : val > 25
                            ? 'bg-amber-500'
                            : 'bg-emerald-500';
                      return (
                        <div key={idx} className="flex flex-1 flex-col items-center gap-1">
                          <div className="flex h-11 w-full items-end rounded bg-pink-100 dark:bg-pink-950">
                            <div
                              className={`w-full rounded ${barColor}`}
                              style={{ height: `${Math.max(8, val)}%` }}
                              title={`${val}% sun`}
                            />
                          </div>
                          <span className="font-mono-tech text-[9px] text-slate-500 dark:text-pink-200/70">
                            {iv ? formatTimeAtOffset(iv.startTimestampMs, analysis.timezoneOffsetMinutes) : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-2 flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-pink-100">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    {t.topRecSeats}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.topRecommendedSeatIds.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedSeatId(id)}
                        className={`font-mono-tech min-h-[36px] rounded-xl border px-3 py-1 text-xs font-bold transition active:scale-95 ${
                          selectedSeatId === id
                            ? 'border-pink-600 bg-pink-600 text-white'
                            : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300'
                        }`}
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Section C: Sunlight Timeline */}
        <SunlightTimeline
          intervals={analysis.intervals}
          samples={analysis.samples}
          activeSampleIndex={activeSampleIndex}
          onChangeSampleIndex={setActiveSampleIndex}
          timezoneOffsetMinutes={analysis.timezoneOffsetMinutes}
        />

        {/* Section B: Journey Map */}
        <RouteMap
          from={query.from}
          to={query.to}
          via={query.via}
          routePoints={route.routePoints}
          samples={analysis.samples}
          activeSampleIndex={activeSampleIndex}
          onSelectSampleIndex={setActiveSampleIndex}
        />

        {/* Honest Disclaimer */}
        <footer className="flex items-start gap-2.5 rounded-2xl border border-pink-200/80 bg-white/85 p-4 text-xs leading-relaxed text-slate-600 dark:border-pink-900/50 dark:bg-[#211224]/80 dark:text-pink-200/75">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
          <p>
            <strong>{t.accuracyNoteTitle}</strong> {t.accuracyNoteBody}
          </p>
        </footer>
      </div>

      {shareOpen && (
        <ShareCardModal query={query} analysis={analysis} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
}
