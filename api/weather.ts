// Vercel Serverless Function: /api/weather
// Fetches hourly cloud cover from Open-Meteo (free, no key needed) for a coordinate & date

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');

  const { lat, lng, startDate, endDate } = req.query || {};
  const latNum = Number(lat);
  const lngNum = Number(lng);

  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || !startDate) {
    return res.status(400).json({ error: 'Missing lat, lng, or startDate' });
  }

  try {
    const end = endDate || startDate;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latNum.toFixed(4)}&longitude=${lngNum.toFixed(4)}&hourly=cloud_cover&timezone=UTC&start_date=${encodeURIComponent(String(startDate))}&end_date=${encodeURIComponent(String(end))}`;
    const r = await fetch(url);
    if (!r.ok) {
      return res.status(200).json({ hourlyCloudCover: [], available: false });
    }
    const data: any = await r.json();
    const times: string[] = data.hourly?.time || [];
    const clouds: number[] = data.hourly?.cloud_cover || [];
    const hourlyCloudCover = times.map((iso, i) => ({
      timestampMs: Date.parse(iso.endsWith('Z') ? iso : `${iso}Z`),
      cloudCoverPct: clouds[i] ?? 0,
    }));

    return res.status(200).json({ hourlyCloudCover, available: hourlyCloudCover.length > 0 });
  } catch {
    return res.status(200).json({ hourlyCloudCover: [], available: false });
  }
}
