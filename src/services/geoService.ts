import type { GeoPoint } from '../types/journey';

export interface RouteResponse {
  routePoints: Array<[number, number]>;
  distanceKm: number;
  estimatedDurationMin: number;
  provider: string;
}

export interface CloudSample {
  timestampMs: number;
  cloudCoverPct: number;
}

/**
 * Calls Vercel /api/geocode when available; falls back cleanly to Photon in local Vite dev
 * where serverless functions are not running.
 */
export async function searchLocations(query: string): Promise<GeoPoint[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    const apiRes = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`);
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (Array.isArray(data.results)) {
        return data.results;
      }
    }
  } catch {
    // Fall through to direct client call for local `vite` dev
  }

  const photonRes = await fetch(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=6&lang=en`
  );
  if (!photonRes.ok) {
    throw new Error('Could not fetch location suggestions');
  }
  const photonData = await photonRes.json();
  return (photonData.features || []).map((f: any) => {
    const p = f.properties || {};
    const parts = [p.name, p.city || p.town || p.village, p.state, p.country].filter(Boolean);
    const unique = [...new Set(parts)];
    return {
      label: unique.join(', '),
      shortName: p.name || p.city || p.town || p.state || 'Location',
      lat: f.geometry.coordinates[1],
      lng: f.geometry.coordinates[0],
    };
  });
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeoPoint> {
  try {
    const apiRes = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (data.label) return data;
    }
  } catch {
    // Local fallback below
  }

  try {
    const photonRes = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&lang=en`);
    if (photonRes.ok) {
      const data = await photonRes.json();
      const props = data.features?.[0]?.properties;
      if (props) {
        const parts = [props.name, props.city || props.town || props.county, props.state, props.country].filter(Boolean);
        const unique = [...new Set(parts)];
        return {
          label: unique.join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          shortName: props.name || props.city || props.town || props.state || 'Selected Pin',
          lat,
          lng,
        };
      }
    }
  } catch {
    // Ignore reverse lookup failure
  }

  return {
    label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    shortName: 'Selected Pin',
    lat,
    lng,
  };
}

export async function fetchDrivingRoute(
  from: GeoPoint,
  to: GeoPoint,
  via: GeoPoint[] = []
): Promise<RouteResponse> {
  const cleanVia = via.filter((v) => Number.isFinite(v.lat) && Number.isFinite(v.lng)).slice(0, 3);
  const viaParam = cleanVia.length > 0 ? `&via=${cleanVia.map((v) => `${v.lat},${v.lng}`).join(';')}` : '';

  try {
    const apiRes = await fetch(
      `/api/route?fromLat=${from.lat}&fromLng=${from.lng}&toLat=${to.lat}&toLng=${to.lng}${viaParam}`
    );
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (Array.isArray(data.routePoints) && data.routePoints.length >= 2) {
        return data;
      }
    }
  } catch {
    // Fall back to direct OSRM for local `vite` dev
  }

  const waypoints = [from, ...cleanVia, to].map((p) => `${p.lng},${p.lat}`).join(';');
  const osrmRes = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${waypoints}?overview=full&geometries=geojson`
  );
  if (!osrmRes.ok) {
    throw new Error('Routing service is temporarily unavailable. Please try again.');
  }
  const osrmData = await osrmRes.json();
  const route = osrmData.routes?.[0];
  if (!route) {
    throw new Error('No drivable road route was found between these two locations.');
  }

  return {
    routePoints: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
    distanceKm: (route.distance || 0) / 1000,
    estimatedDurationMin: Math.round(((route.duration || 0) / 60) * 1.22),
    provider: 'osrm-direct',
  };
}

export async function fetchHourlyCloudCover(
  lat: number,
  lng: number,
  departureDate: string,
  expectedArrivalDate?: string
): Promise<CloudSample[]> {
  // Include arrival date or next day for overnight / multi-day trips (capped at +6 days)
  const baseDate = new Date(`${departureDate}T00:00:00Z`);
  if (Number.isNaN(baseDate.getTime())) return [];
  const defaultEnd = new Date(baseDate.getTime() + 24 * 3600 * 1000);
  const requestedEnd = expectedArrivalDate ? new Date(`${expectedArrivalDate}T00:00:00Z`) : defaultEnd;
  const maxEnd = new Date(baseDate.getTime() + 6 * 24 * 3600 * 1000);
  const clampedEnd = Number.isNaN(requestedEnd.getTime())
    ? defaultEnd
    : new Date(Math.min(maxEnd.getTime(), Math.max(defaultEnd.getTime(), requestedEnd.getTime())));
  const endDateStr = clampedEnd.toISOString().slice(0, 10);

  try {
    const apiRes = await fetch(
      `/api/weather?lat=${lat}&lng=${lng}&startDate=${departureDate}&endDate=${endDateStr}`
    );
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (Array.isArray(data.hourlyCloudCover)) {
        return data.hourlyCloudCover;
      }
    }
  } catch {
    // Fallback to Open-Meteo direct (supports CORS, no key required)
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&hourly=cloud_cover&timezone=UTC&start_date=${departureDate}&end_date=${endDateStr}`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const data = await r.json();
    const times: string[] = data.hourly?.time || [];
    const clouds: number[] = data.hourly?.cloud_cover || [];
    return times.map((iso, i) => ({
      timestampMs: Date.parse(iso.endsWith('Z') ? iso : `${iso}Z`),
      cloudCoverPct: clouds[i] ?? 0,
    }));
  } catch {
    return [];
  }
}
