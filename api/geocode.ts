// Vercel Serverless Function: /api/geocode
// Supports forward English autocomplete (?q=...) and reverse geocoding (?lat=...&lng=...)

interface GeocodeSuggestion {
  label: string;
  shortName: string;
  lat: number;
  lng: number;
  type?: string;
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');

  const { q, lat, lng } = req.query || {};

  try {
    // Reverse geocoding
    if (lat !== undefined && lng !== undefined) {
      const latNum = Number(lat);
      const lngNum = Number(lng);
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
        return res.status(400).json({ error: 'Invalid coordinates' });
      }

      const geoapifyKey = process.env.GEOAPIFY_API_KEY;
      if (geoapifyKey) {
        const r = await fetch(
          `https://api.geoapify.com/v1/geocode/reverse?lat=${latNum}&lon=${lngNum}&lang=en&apiKey=${geoapifyKey}`
        );
        if (r.ok) {
          const data: any = await r.json();
          const feat = data.features?.[0]?.properties;
          if (feat) {
            return res.status(200).json({
              label: feat.formatted || `${latNum.toFixed(4)}, ${lngNum.toFixed(4)}`,
              shortName: feat.city || feat.town || feat.village || feat.suburb || feat.name || 'Selected Pin',
              lat: latNum,
              lng: lngNum,
            });
          }
        }
      }

      // Fallback to Photon reverse
      const photonRes = await fetch(`https://photon.komoot.io/reverse?lat=${latNum}&lon=${lngNum}&lang=en`);
      if (photonRes.ok) {
        const data: any = await photonRes.json();
        const props = data.features?.[0]?.properties;
        if (props) {
          const parts = [props.name, props.city || props.town || props.county, props.state, props.country].filter(Boolean);
          const unique = [...new Set(parts)];
          return res.status(200).json({
            label: unique.join(', ') || `${latNum.toFixed(4)}, ${lngNum.toFixed(4)}`,
            shortName: props.name || props.city || props.town || props.state || 'Selected Pin',
            lat: latNum,
            lng: lngNum,
          });
        }
      }

      return res.status(200).json({
        label: `${latNum.toFixed(4)}, ${lngNum.toFixed(4)}`,
        shortName: 'Selected Location',
        lat: latNum,
        lng: lngNum,
      });
    }

    // Forward English autocomplete
    const query = String(q || '').trim();
    if (query.length < 2) {
      return res.status(200).json({ results: [] });
    }

    const geoapifyKey = process.env.GEOAPIFY_API_KEY;
    if (geoapifyKey) {
      const r = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(query)}&lang=en&limit=6&apiKey=${geoapifyKey}`
      );
      if (r.ok) {
        const data: any = await r.json();
        const results: GeocodeSuggestion[] = (data.features || []).map((f: any) => ({
          label: f.properties.formatted,
          shortName: f.properties.city || f.properties.name || f.properties.formatted.split(',')[0],
          lat: f.properties.lat,
          lng: f.properties.lon,
          type: f.properties.result_type,
        }));
        return res.status(200).json({ results });
      }
    }

    const orsKey = process.env.ORS_API_KEY;
    if (orsKey) {
      const r = await fetch(
        `https://api.openrouteservice.org/geocode/autocomplete?api_key=${orsKey}&text=${encodeURIComponent(query)}&size=6`
      );
      if (r.ok) {
        const data: any = await r.json();
        const results: GeocodeSuggestion[] = (data.features || []).map((f: any) => ({
          label: f.properties.label,
          shortName: f.properties.locality || f.properties.name || f.properties.label.split(',')[0],
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          type: f.properties.layer,
        }));
        return res.status(200).json({ results });
      }
    }

    // Photon (OSM autocomplete-friendly)
    const photonRes = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lang=en`
    );
    if (!photonRes.ok) {
      return res.status(502).json({ error: 'Geocoding upstream unavailable' });
    }
    const photonData: any = await photonRes.json();
    const results: GeocodeSuggestion[] = (photonData.features || []).map((f: any) => {
      const p = f.properties || {};
      const parts = [p.name, p.city || p.town || p.village, p.state, p.country].filter(Boolean);
      const unique = [...new Set(parts)];
      return {
        label: unique.join(', '),
        shortName: p.name || p.city || p.town || p.state || 'Place',
        lat: f.geometry.coordinates[1],
        lng: f.geometry.coordinates[0],
        type: p.osm_value,
      };
    });

    return res.status(200).json({ results });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Geocoding failed' });
  }
}
