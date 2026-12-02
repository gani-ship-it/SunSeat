import type { BusLayoutId, GeoPoint, SunlightPreference } from '../types/journey';
import { normalizeBusLayoutId } from '../engine/busLayouts';

export interface SavedJourneyQuery {
  from: GeoPoint;
  to: GeoPoint;
  via?: GeoPoint[];
  departureDate: string;
  departureTime: string;
  expectedArrivalDate?: string;
  expectedArrivalTime?: string;
  busLayout: BusLayoutId;
  preference: SunlightPreference;
  hasCurtains: boolean;
  useWeather: boolean;
  savedAtMs?: number;
}

const HISTORY_KEY = 'sunseat_recent_journeys_v1';

export function serializeJourneyToSearchParams(q: SavedJourneyQuery): string {
  const params = new URLSearchParams();
  params.set('fromLat', q.from.lat.toFixed(5));
  params.set('fromLng', q.from.lng.toFixed(5));
  params.set('fromLabel', q.from.label);
  if (q.from.shortName) params.set('fromShort', q.from.shortName);

  params.set('toLat', q.to.lat.toFixed(5));
  params.set('toLng', q.to.lng.toFixed(5));
  params.set('toLabel', q.to.label);
  if (q.to.shortName) params.set('toShort', q.to.shortName);

  if (q.via && q.via.length > 0) {
    params.set(
      'via',
      JSON.stringify(
        q.via.map((v) => ({
          lat: Number(v.lat.toFixed(5)),
          lng: Number(v.lng.toFixed(5)),
          label: v.label,
          shortName: v.shortName,
        }))
      )
    );
  }

  params.set('date', q.departureDate);
  params.set('time', q.departureTime);
  if (q.expectedArrivalDate) params.set('arrDate', q.expectedArrivalDate);
  if (q.expectedArrivalTime) params.set('arr', q.expectedArrivalTime);
  params.set('layout', q.busLayout);
  params.set('pref', q.preference);
  if (q.hasCurtains) params.set('curtains', '1');
  params.set('weather', q.useWeather ? '1' : '0');
  return params.toString();
}

export function deserializeJourneyFromSearchParams(search: string): SavedJourneyQuery | null {
  const params = new URLSearchParams(search);
  const fromLat = Number(params.get('fromLat'));
  const fromLng = Number(params.get('fromLng'));
  const toLat = Number(params.get('toLat'));
  const toLng = Number(params.get('toLng'));
  const fromLabel = params.get('fromLabel');
  const toLabel = params.get('toLabel');
  const departureDate = params.get('date');
  const departureTime = params.get('time');

  if (
    !Number.isFinite(fromLat) ||
    !Number.isFinite(fromLng) ||
    !Number.isFinite(toLat) ||
    !Number.isFinite(toLng) ||
    !fromLabel ||
    !toLabel ||
    !departureDate ||
    !departureTime
  ) {
    return null;
  }

  let via: GeoPoint[] | undefined;
  const viaRaw = params.get('via');
  if (viaRaw) {
    try {
      const parsed = JSON.parse(viaRaw);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter(
          (v) => v && Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lng)) && v.label
        );
        if (clean.length > 0) via = clean;
      }
    } catch {
      // Ignore malformed via param
    }
  }

  const busLayout = normalizeBusLayoutId(params.get('layout'));
  const preference: SunlightPreference = params.get('pref') === 'warmth' ? 'warmth' : 'shade';

  return {
    from: {
      lat: fromLat,
      lng: fromLng,
      label: fromLabel,
      shortName: params.get('fromShort') || undefined,
    },
    to: {
      lat: toLat,
      lng: toLng,
      label: toLabel,
      shortName: params.get('toShort') || undefined,
    },
    via,
    departureDate,
    departureTime,
    expectedArrivalDate: params.get('arrDate') || undefined,
    expectedArrivalTime: params.get('arr') || undefined,
    busLayout,
    preference,
    hasCurtains: params.get('curtains') === '1',
    useWeather: params.get('weather') !== '0',
  };
}

export function saveRecentJourney(q: SavedJourneyQuery): void {
  try {
    const existing = getRecentJourneys();
    const viaKey = (q.via || []).map((v) => v.shortName || v.label).join('-');
    const key = `${q.from.shortName || q.from.label}-${viaKey}-${q.to.shortName || q.to.label}-${q.departureDate}-${q.departureTime}`;
    const filtered = existing.filter(
      (item) =>
        `${item.from.shortName || item.from.label}-${(item.via || []).map((v) => v.shortName || v.label).join('-')}-${item.to.shortName || item.to.label}-${item.departureDate}-${item.departureTime}` !==
        key
    );
    const updated = [{ ...q, savedAtMs: Date.now() }, ...filtered].slice(0, 6);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRecentJourneys(): SavedJourneyQuery[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
