import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Loader2, Sun } from 'lucide-react';
import { deserializeJourneyFromSearchParams, saveRecentJourney } from '../services/storage';
import { fetchDrivingRoute, fetchHourlyCloudCover } from '../services/geoService';
import { analyzeJourney } from '../engine/solarEngine';

type StageStatus = 'pending' | 'active' | 'done';

interface StageItem {
  id: string;
  label: string;
  detail: string;
  status: StageStatus;
}

export function ProcessingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [stages, setStages] = useState<StageItem[]>([
    {
      id: 'route',
      label: 'Finding your route',
      detail: 'Retrieving highway geometry and road distance',
      status: 'active',
    },
    {
      id: 'sun',
      label: "Analyzing the sun's position",
      detail: 'Computing solar azimuth, elevation, and local timezone',
      status: 'pending',
    },
    {
      id: 'exposure',
      label: 'Calculating left and right sunlight exposure',
      detail: 'Evaluating each segment bearing against window incidence',
      status: 'pending',
    },
    {
      id: 'seats',
      label: 'Generating seat recommendations & 3D cabin',
      detail: 'Scoring window, aisle, and front-row comfort',
      status: 'pending',
    },
  ]);

  const updateStage = (id: string, status: StageStatus) => {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  };

  useEffect(() => {
    let cancelled = false;
    const query = deserializeJourneyFromSearchParams(location.search);

    if (!query) {
      setError('Invalid or incomplete journey parameters.');
      return;
    }

    async function runPipeline() {
      if (!query) return;
      try {
        updateStage('route', 'active');
        const route = await fetchDrivingRoute(query.from, query.to, query.via);
        if (cancelled) return;
        updateStage('route', 'done');

        updateStage('sun', 'active');
        const midPoint = route.routePoints[Math.floor(route.routePoints.length / 2)] ?? [
          query.from.lat,
          query.from.lng,
        ];
        const hourlyCloudCover = query.useWeather
          ? await fetchHourlyCloudCover(
              midPoint[0],
              midPoint[1],
              query.departureDate,
              query.expectedArrivalDate
            )
          : [];
        if (cancelled) return;
        updateStage('sun', 'done');

        updateStage('exposure', 'active');
        const analysis = analyzeJourney({
          from: query.from,
          to: query.to,
          departureDate: query.departureDate,
          departureTime: query.departureTime,
          expectedArrivalDate: query.expectedArrivalDate,
          expectedArrivalTime: query.expectedArrivalTime,
          routePoints: route.routePoints,
          estimatedDurationMin: route.estimatedDurationMin,
          distanceKm: route.distanceKm,
          busLayout: query.busLayout,
          preference: query.preference,
          hasCurtains: query.hasCurtains,
          hourlyCloudCover,
        });
        if (cancelled) return;
        updateStage('exposure', 'done');

        updateStage('seats', 'active');
        saveRecentJourney(query);
        updateStage('seats', 'done');

        if (!cancelled) {
          navigate(`/results${location.search}`, {
            replace: true,
            state: { route, analysis, query, hourlyCloudCover },
          });
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Unable to analyze this route right now.');
        }
      }
    }

    runPipeline();
    return () => {
      cancelled = true;
    };
  }, [location.search, navigate]);

  return (
    <div className="cartographic-grid flex min-h-[calc(100dvh-61px)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-pink-200 bg-white p-6 shadow-2xl shadow-pink-500/10 sm:p-8 dark:border-pink-900/60 dark:bg-[#211224]">
        {error ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Route Analysis Interrupted
            </h2>
            <p className="text-sm text-slate-600 dark:text-pink-100/80">{error}</p>
            <Link
              to="/plan"
              className="inline-flex min-h-[44px] items-center rounded-2xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500"
            >
              Back to Journey Input
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-500/15 text-pink-600 dark:text-pink-400">
                <Sun className="h-6 w-6 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Analyzing Your Journey
                </h1>
                <p className="text-xs text-slate-500 dark:text-pink-200/70">
                  Running real route & astronomical calculations...
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {stages.map((st) => (
                <div
                  key={st.id}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                    st.status === 'active'
                      ? 'border-pink-400/70 bg-pink-50/70 dark:bg-pink-950/40'
                      : st.status === 'done'
                        ? 'border-emerald-500/35 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : 'border-pink-100 opacity-60 dark:border-pink-900/40'
                  }`}
                >
                  <div className="mt-0.5">
                    {st.status === 'done' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : st.status === 'active' ? (
                      <Loader2 className="h-4 w-4 animate-spin text-pink-600 dark:text-pink-400" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border-2 border-pink-200 dark:border-pink-800" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {st.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-pink-200/70">{st.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
