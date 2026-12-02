// Vercel Serverless Function: /api/route
// Fetches driving route geometry & estimated bus duration (supports optional ?via=lat,lng;lat,lng waypoints)

function parseViaParam(viaRaw: unknown): Array<[number, number]> {
  if (!viaRaw) return [];
  return String(viaRaw)
    .split(';')
    .map((pair) => pair.split(',').map(Number))
    .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng))
    .slice(0, 3) as Array<[number, number]>;
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');

  const { fromLat, fromLng, toLat, toLng, via } = req.query || {};
  const fLat = Number(fromLat);
  const fLng = Number(fromLng);
  const tLat = Number(toLat);
  const tLng = Number(toLng);

  if (![fLat, fLng, tLat, tLng].every(Number.isFinite)) {
    return res.status(400).json({ error: 'Invalid route coordinates' });
  }

  const viaPoints = parseViaParam(via);
  const waypointsLngLat: Array<[number, number]> = [
    [fLng, fLat],
    ...viaPoints.map(([lat, lng]): [number, number] => [lng, lat]),
    [tLng, tLat],
  ];

  try {
    const orsKey = process.env.ORS_API_KEY;
    if (orsKey) {
      const orsRes = await fetch('https://api.openrouteservice.org/v2/directions/driving-hgv/geojson', {
        method: 'POST',
        headers: {
          Authorization: orsKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ coordinates: waypointsLngLat }),
      });
      if (orsRes.ok) {
        const data: any = await orsRes.json();
        const feat = data.features?.[0];
        if (feat) {
          const coords: Array<[number, number]> = feat.geometry.coordinates.map(
            ([lng, lat]: [number, number]) => [lat, lng]
          );
          const summary = feat.properties?.summary || {};
          return res.status(200).json({
            routePoints: coords,
            distanceKm: (summary.distance || 0) / 1000,
            estimatedDurationMin: Math.round(((summary.duration || 0) / 60) * 1.15),
            provider: 'openrouteservice',
          });
        }
      }
    }

    // Public OSRM fallback (supports semicolon-separated multi-waypoint path)
    const coordStr = waypointsLngLat.map(([lng, lat]) => `${lng},${lat}`).join(';');
    const osrmRes = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`
    );
    if (!osrmRes.ok) {
      return res.status(502).json({ error: 'Routing service unavailable' });
    }
    const osrmData: any = await osrmRes.json();
    const route = osrmData.routes?.[0];
    if (!route) {
      return res.status(404).json({ error: 'No drivable route found between these locations' });
    }

    const coords: Array<[number, number]> = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => [lat, lng]
    );
    return res.status(200).json({
      routePoints: coords,
      distanceKm: (route.distance || 0) / 1000,
      estimatedDurationMin: Math.round(((route.duration || 0) / 60) * 1.22),
      provider: 'osrm',
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Route fetch failed' });
  }
}
