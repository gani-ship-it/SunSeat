import SunCalc from 'suncalc';
import type {
  BusSide,
  DepartureOptimizationResult,
  DepartureSlotOption,
  JourneyAnalysis,
  JourneyInput,
  RouteSegmentSample,
  SeatCategory,
  SeatExposureResult,
  TimelineInterval,
} from '../types/journey';
import { getBusLayout } from './busLayouts';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * DEG_TO_RAD;
  const dLng = (lng2 - lng1) * DEG_TO_RAD;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * DEG_TO_RAD) * Math.cos(lat2 * DEG_TO_RAD) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Calculates forward compass bearing in degrees [0, 360) from True North.
 */
export function calculateBearingDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const phi1 = lat1 * DEG_TO_RAD;
  const phi2 = lat2 * DEG_TO_RAD;
  const dLambda = (lng2 - lng1) * DEG_TO_RAD;
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const theta = Math.atan2(y, x) * RAD_TO_DEG;
  return (theta + 360) % 360;
}

export function bearingToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return dirs[idx];
}

/**
 * Infers standard timezone offset in minutes for a coordinate.
 * Explicitly returns +330 (IST +05:30) for India bounding box so calculations
 * remain accurate regardless of the user's browser/device timezone.
 */
export function inferTimezoneOffsetMinutes(lat: number, lng: number): number {
  // India + Sri Lanka (+05:30)
  if (lat >= 5.5 && lat <= 37.5 && lng >= 68.0 && lng <= 97.5) {
    return 330;
  }
  // Nepal (+05:45)
  if (lat >= 26.3 && lat <= 30.5 && lng >= 80.0 && lng <= 88.3) {
    return 345;
  }
  // Approximate solar/standard zone by 15° bands if outside South Asia
  return Math.round(lng / 15) * 60;
}

export function formatTimezoneLabel(offsetMinutes: number): string {
  if (offsetMinutes === 330) return 'IST (UTC+05:30)';
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

/**
 * Parses YYYY-MM-DD and HH:mm in the origin's timezone into UTC epoch ms.
 */
export function parseLocalDateTimeToUtcMs(
  dateStr: string,
  timeStr: string,
  timezoneOffsetMinutes: number
): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const utcWallMs = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
  return utcWallMs - timezoneOffsetMinutes * 60 * 1000;
}

/**
 * Computes total duration in minutes, honoring expectedArrivalDate + expectedArrivalTime if provided.
 * If expectedArrivalDate is omitted and expectedArrivalTime is earlier than departureTime, assumes next-day arrival.
 */
export function resolveDurationMinutes(
  departureDate: string,
  departureTime: string,
  expectedArrivalDate: string | undefined,
  expectedArrivalTime: string | undefined,
  estimatedDurationMin: number,
  timezoneOffsetMinutes: number
): number {
  const safeEstimated = Math.max(15, Math.round(estimatedDurationMin || 60));
  if (!expectedArrivalTime || !expectedArrivalTime.includes(':')) {
    return safeEstimated;
  }
  const startMs = parseLocalDateTimeToUtcMs(departureDate, departureTime, timezoneOffsetMinutes);
  const arrDate = expectedArrivalDate && expectedArrivalDate.includes('-') ? expectedArrivalDate : departureDate;
  let endMs = parseLocalDateTimeToUtcMs(arrDate, expectedArrivalTime, timezoneOffsetMinutes);
  if (endMs <= startMs && !expectedArrivalDate) {
    // Overnight bus arriving next calendar day
    endMs += 24 * 60 * 60 * 1000;
  }
  const diffMin = Math.round((endMs - startMs) / 60000);
  return diffMin >= 10 && diffMin <= 7 * 24 * 60 ? diffMin : safeEstimated;
}

/**
 * Resamples a route polyline into evenly spaced samples along distance,
 * targeting ~1 sample every 5-8 minutes of travel (min 12, max 96 samples).
 */
export function resampleRoute(
  points: Array<[number, number]>,
  durationMin: number
): Array<{ lat: number; lng: number; fraction: number; distKm: number; bearingDeg: number }> {
  if (points.length === 0) return [];
  if (points.length === 1) {
    return [{ lat: points[0][0], lng: points[0][1], fraction: 0, distKm: 0, bearingDeg: 0 }];
  }

  const cumDist: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const d = haversineKm(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
    cumDist.push(cumDist[i - 1] + d);
  }
  const totalDist = cumDist[cumDist.length - 1];
  if (totalDist < 0.05) {
    const b = calculateBearingDeg(points[0][0], points[0][1], points[points.length - 1][0], points[points.length - 1][1]);
    return [{ lat: points[0][0], lng: points[0][1], fraction: 0, distKm: 0, bearingDeg: b }];
  }

  const targetCount = clamp(Math.round(durationMin / 6), 14, 90);
  const samples: Array<{ lat: number; lng: number; fraction: number; distKm: number; bearingDeg: number }> = [];

  let segIdx = 0;
  for (let s = 0; s < targetCount; s++) {
    const fraction = targetCount === 1 ? 0 : s / (targetCount - 1);
    const targetDist = fraction * totalDist;

    while (segIdx < cumDist.length - 2 && cumDist[segIdx + 1] < targetDist) {
      segIdx++;
    }
    const segStartDist = cumDist[segIdx];
    const segEndDist = cumDist[segIdx + 1];
    const segLen = segEndDist - segStartDist;
    const t = segLen > 0 ? clamp((targetDist - segStartDist) / segLen, 0, 1) : 0;

    const p1 = points[segIdx];
    const p2 = points[segIdx + 1];
    const lat = p1[0] + (p2[0] - p1[0]) * t;
    const lng = p1[1] + (p2[1] - p1[1]) * t;

    // Look ahead slightly for smoother road bearing so micro-jitter doesn't flip side
    const lookAheadDist = Math.min(totalDist, targetDist + Math.max(0.5, totalDist * 0.015));
    let lookIdx = segIdx;
    while (lookIdx < cumDist.length - 2 && cumDist[lookIdx + 1] < lookAheadDist) {
      lookIdx++;
    }
    const laLen = cumDist[lookIdx + 1] - cumDist[lookIdx];
    const laT = laLen > 0 ? clamp((lookAheadDist - cumDist[lookIdx]) / laLen, 0, 1) : 0;
    const laLat = points[lookIdx][0] + (points[lookIdx + 1][0] - points[lookIdx][0]) * laT;
    const laLng = points[lookIdx][1] + (points[lookIdx + 1][1] - points[lookIdx][1]) * laT;

    const bearingDeg =
      haversineKm(lat, lng, laLat, laLng) > 0.01
        ? calculateBearingDeg(lat, lng, laLat, laLng)
        : calculateBearingDeg(p1[0], p1[1], p2[0], p2[1]);

    samples.push({ lat, lng, fraction, distKm: targetDist, bearingDeg });
  }

  return samples;
}

/**
 * Converts SunCalc azimuth (radians clockwise from South) to compass bearing [0, 360) from North.
 */
export function sunCalcAzimuthToCompassDeg(azimuthRad: number): number {
  return ((azimuthRad * RAD_TO_DEG) + 180 + 360) % 360;
}

/**
 * Computes signed relative angle in [-180, +180]:
 * +90 = sun directly to the RIGHT of bus
 * -90 = sun directly to the LEFT of bus
 *   0 = sun directly ahead (windshield)
 */
export function relativeSunAngleDeg(sunCompassDeg: number, busBearingDeg: number): number {
  return ((sunCompassDeg - busBearingDeg + 540) % 360) - 180;
}

function interpolateCloudCover(
  timestampMs: number,
  hourly?: Array<{ timestampMs: number; cloudCoverPct: number }>
): number | null {
  if (!hourly || hourly.length === 0) return null;
  let best = hourly[0];
  let bestDiff = Math.abs(timestampMs - best.timestampMs);
  for (let i = 1; i < hourly.length; i++) {
    const diff = Math.abs(timestampMs - hourly[i].timestampMs);
    if (diff < bestDiff) {
      best = hourly[i];
      bestDiff = diff;
    }
  }
  return bestDiff <= 3 * 3600 * 1000 ? clamp(best.cloudCoverPct, 0, 100) : null;
}

export function analyzeJourney(input: JourneyInput): JourneyAnalysis {
  const tzOffsetMin =
    input.timezoneOffsetMinutes ?? inferTimezoneOffsetMinutes(input.from.lat, input.from.lng);
  const startUtcMs = parseLocalDateTimeToUtcMs(input.departureDate, input.departureTime, tzOffsetMin);
  const totalDurationMin = resolveDurationMinutes(
    input.departureDate,
    input.departureTime,
    input.expectedArrivalDate,
    input.expectedArrivalTime,
    input.estimatedDurationMin,
    tzOffsetMin
  );

  const rawPoints: Array<[number, number]> =
    input.routePoints.length >= 2
      ? input.routePoints
      : [
          [input.from.lat, input.from.lng],
          [input.to.lat, input.to.lng],
        ];

  const resampled = resampleRoute(rawPoints, totalDurationMin);
  const totalDistKm =
    input.distanceKm > 0
      ? input.distanceKm
      : resampled.length > 0
        ? resampled[resampled.length - 1].distKm
        : haversineKm(input.from.lat, input.from.lng, input.to.lat, input.to.lng);

  const curtainFactor = input.hasCurtains ? 0.55 : 1.0;

  const samples: RouteSegmentSample[] = resampled.map((pt, idx) => {
    const elapsedMin = pt.fraction * totalDurationMin;
    const timestampMs = startUtcMs + elapsedMin * 60 * 1000;
    const sunPos = SunCalc.getPosition(new Date(timestampMs), pt.lat, pt.lng);
    const sunElevationDeg = sunPos.altitude * RAD_TO_DEG;
    const sunAzimuthDeg = sunCalcAzimuthToCompassDeg(sunPos.azimuth);
    const relDeg = relativeSunAngleDeg(sunAzimuthDeg, pt.bearingDeg);
    const relRad = relDeg * DEG_TO_RAD;
    const altRad = Math.max(0, sunPos.altitude);

    const isDaylight = sunElevationDeg > 0.5;
    let leftExposure = 0;
    let rightExposure = 0;
    let frontGlare = 0;

    if (isDaylight) {
      // Roof overhang blocks high midday sun (> 50 deg), low sun shines deeply into windows
      const roofTransmission = clamp(1 - Math.max(0, (sunElevationDeg - 46) / 36), 0.14, 1.0);
      // Very low sun (< 6 deg) loses some intensity to horizon haze/buildings/trees
      const horizonAttenuation = sunElevationDeg < 8 ? 0.55 + (sunElevationDeg / 8) * 0.45 : 1.0;
      const sideSin = Math.sin(relRad);
      const incidence = Math.abs(sideSin) * Math.cos(altRad * 0.65);
      const rawSideIntensity = clamp(incidence * roofTransmission * horizonAttenuation * 100 * curtainFactor, 0, 100);

      if (sideSin > 0.04) {
        rightExposure = rawSideIntensity;
      } else if (sideSin < -0.04) {
        leftExposure = rawSideIntensity;
      }

      // Front windshield glare when sun is directly ahead and low enough to enter windshield
      const frontCos = Math.cos(relRad);
      if (frontCos > 0.6 && sunElevationDeg < 38) {
        frontGlare = clamp(((frontCos - 0.6) / 0.4) * (1 - sunElevationDeg / 42) * 100, 0, 100);
      }
    }

    const cloudCoverPct = interpolateCloudCover(timestampMs, input.hourlyCloudCover);
    const cloudScale = cloudCoverPct !== null ? 1 - 0.65 * (cloudCoverPct / 100) : 1;
    const weatherAdjustedLeft = leftExposure * cloudScale;
    const weatherAdjustedRight = rightExposure * cloudScale;

    let recommendedSide: BusSide | 'neutral' = 'neutral';
    const diff = weatherAdjustedLeft - weatherAdjustedRight;
    if (isDaylight && Math.abs(diff) >= 4) {
      recommendedSide = diff > 0 ? 'right' : 'left';
    }

    return {
      index: idx,
      lat: pt.lat,
      lng: pt.lng,
      timestampMs,
      elapsedMin,
      distanceFromStartKm: pt.distKm,
      bearingDeg: pt.bearingDeg,
      compassDirection: bearingToCompass(pt.bearingDeg),
      sunAzimuthDeg,
      sunElevationDeg,
      relativeSunAngleDeg: relDeg,
      leftExposure,
      rightExposure,
      frontGlare,
      cloudCoverPct,
      weatherAdjustedLeft,
      weatherAdjustedRight,
      recommendedSide,
      isDaylight,
    };
  });

  // Group samples into 5-8 readable timeline intervals
  const intervalCount = clamp(Math.round(totalDurationMin / 45), 4, 8);
  const intervals: TimelineInterval[] = [];
  const stepSize = Math.max(1, Math.ceil(samples.length / intervalCount));

  for (let i = 0; i < samples.length; i += stepSize) {
    const chunk = samples.slice(i, i + stepSize);
    const first = chunk[0];
    const last = chunk[chunk.length - 1];
    const mid = chunk[Math.floor(chunk.length / 2)];
    const avgLeft = chunk.reduce((acc, s) => acc + s.weatherAdjustedLeft, 0) / chunk.length;
    const avgRight = chunk.reduce((acc, s) => acc + s.weatherAdjustedRight, 0) / chunk.length;
    const avgElev = chunk.reduce((acc, s) => acc + s.sunElevationDeg, 0) / chunk.length;
    const cloudSamples = chunk.filter((s) => s.cloudCoverPct !== null);
    const avgCloud =
      cloudSamples.length > 0
        ? Math.round(cloudSamples.reduce((a, s) => a + (s.cloudCoverPct ?? 0), 0) / cloudSamples.length)
        : null;

    const anyDay = chunk.some((s) => s.isDaylight);
    const diff = avgLeft - avgRight;
    let rec: BusSide | 'neutral' = 'neutral';
    if (anyDay && Math.abs(diff) >= 4) {
      rec = diff > 0 ? 'right' : 'left';
    }

    const progressPct = Math.round((mid.index / Math.max(1, samples.length - 1)) * 100);
    const approxLocationLabel =
      progressPct < 15
        ? `Near ${input.from.shortName || input.from.label.split(',')[0]}`
        : progressPct > 85
          ? `Approaching ${input.to.shortName || input.to.label.split(',')[0]}`
          : `${Math.round(mid.distanceFromStartKm)} km (${progressPct}% of route)`;

    intervals.push({
      id: `interval-${intervals.length}`,
      startElapsedMin: Math.round(first.elapsedMin),
      endElapsedMin: Math.round(last.elapsedMin),
      startTimestampMs: first.timestampMs,
      endTimestampMs: last.timestampMs,
      midLat: mid.lat,
      midLng: mid.lng,
      approxLocationLabel,
      bearingDeg: mid.bearingDeg,
      compassDirection: mid.compassDirection,
      sunElevationDeg: avgElev,
      sunAzimuthDeg: mid.sunAzimuthDeg,
      leftExposure: Math.round(avgLeft),
      rightExposure: Math.round(avgRight),
      recommendedSide: rec,
      isDaylight: anyDay,
      cloudCoverPct: avgCloud,
    });
  }

  const daylightSamples = samples.filter((s) => s.isDaylight);
  const daylightMinutes = Math.round((daylightSamples.length / Math.max(1, samples.length)) * totalDurationMin);
  const isNightJourney = daylightSamples.length === 0;

  const leftRawExposure = Math.round(samples.reduce((a, s) => a + s.leftExposure, 0) / Math.max(1, samples.length));
  const rightRawExposure = Math.round(samples.reduce((a, s) => a + s.rightExposure, 0) / Math.max(1, samples.length));
  const leftOverallExposure = Math.round(
    samples.reduce((a, s) => a + s.weatherAdjustedLeft, 0) / Math.max(1, samples.length)
  );
  const rightOverallExposure = Math.round(
    samples.reduce((a, s) => a + s.weatherAdjustedRight, 0) / Math.max(1, samples.length)
  );

  const cloudSamplesAll = samples.filter((s) => s.cloudCoverPct !== null);
  const hasWeatherAdjustment = cloudSamplesAll.length > 0;
  const averageCloudCoverPct = hasWeatherAdjustment
    ? Math.round(cloudSamplesAll.reduce((a, s) => a + (s.cloudCoverPct ?? 0), 0) / cloudSamplesAll.length)
    : null;

  const isWarmthMode = input.preference === 'warmth';
  const sideDiff = Math.abs(leftOverallExposure - rightOverallExposure);

  let recommendedSide: BusSide | 'neutral' = 'neutral';
  if (!isNightJourney && sideDiff >= 4) {
    if (isWarmthMode) {
      recommendedSide = leftOverallExposure > rightOverallExposure ? 'left' : 'right';
    } else {
      recommendedSide = leftOverallExposure < rightOverallExposure ? 'left' : 'right';
    }
  }

  // Confidence indicator
  let confidence: 'high' | 'medium' | 'low' = 'medium';
  let confidenceReason = 'Balanced route turns shift sunlight partway through the journey.';
  if (isNightJourney) {
    confidence = 'high';
    confidenceReason = 'The entire journey occurs after sunset and before sunrise (0° or lower solar elevation).';
  } else if (sideDiff >= 20) {
    confidence = 'high';
    confidenceReason = `Clear ${sideDiff}-point exposure gap between Left and Right sides across daylight segments.`;
  } else if (sideDiff < 8) {
    confidence = 'low';
    confidenceReason =
      'Either high midday solar elevation or frequent route turns give both sides nearly equal exposure.';
  }

  // Seat-level scoring
  const layout = getBusLayout(input.busLayout);
  const minutesPerSample = totalDurationMin / Math.max(1, samples.length);

  const seatResults: SeatExposureResult[] = layout.seats.map((seat) => {
    let rawSum = 0;
    let adjSum = 0;
    let peak = 0;
    let directMin = 0;

    const sampleSeatScores = samples.map((s) => {
      if (!s.isDaylight) return { raw: 0, adj: 0 };
      const penetration = Math.cos(Math.max(0, s.sunElevationDeg) * DEG_TO_RAD) * Math.abs(Math.sin(s.relativeSunAngleDeg * DEG_TO_RAD));
      const roleFactor =
        seat.role === 'window'
          ? 1.0
          : seat.role === 'middle'
            ? 0.35 + 0.45 * penetration
            : 0.12 + 0.46 * penetration;

      const sideRaw = seat.side === 'left' ? s.leftExposure : s.rightExposure;
      const sideAdj = seat.side === 'left' ? s.weatherAdjustedLeft : s.weatherAdjustedRight;

      // Very low sun (<8 deg) on opposite side can slightly cross the aisle for aisle seats
      const oppSideRaw = seat.side === 'left' ? s.rightExposure : s.leftExposure;
      const crossAisleRaw =
        seat.role === 'aisle' && s.sunElevationDeg < 10 ? oppSideRaw * 0.18 * (1 - s.sunElevationDeg / 10) : 0;

      const frontBoost = seat.isFrontRow ? s.frontGlare * 0.45 : 0;
      // Lower sleeper berths are partially shaded by the upper berth deck
      const deckFactor = seat.isSleeper && seat.deck === 'lower' ? 0.85 : 1.0;

      const raw = clamp(sideRaw * roleFactor * deckFactor + crossAisleRaw + frontBoost, 0, 100);
      const cloudScale = s.cloudCoverPct !== null ? 1 - 0.65 * (s.cloudCoverPct / 100) : 1;
      const adj = clamp(
        sideAdj * roleFactor * deckFactor + crossAisleRaw * cloudScale + frontBoost * cloudScale,
        0,
        100
      );
      return { raw, adj };
    });

    sampleSeatScores.forEach(({ raw, adj }) => {
      rawSum += raw;
      adjSum += adj;
      if (adj > peak) peak = adj;
      if (adj >= 25) directMin += minutesPerSample;
    });

    const rawExposureScore = Math.round(rawSum / Math.max(1, samples.length));
    const adjustedExposureScore = Math.round(adjSum / Math.max(1, samples.length));
    const comfortScore = isWarmthMode ? adjustedExposureScore : 100 - adjustedExposureScore;

    // Interval exposures per seat
    const intervalExposures = intervals.map((iv) => {
      const ivSamples = sampleSeatScores.filter((_, idx) => {
        const em = samples[idx].elapsedMin;
        return em >= iv.startElapsedMin && em <= iv.endElapsedMin + 1;
      });
      if (ivSamples.length === 0) return 0;
      return Math.round(ivSamples.reduce((a, b) => a + b.adj, 0) / ivSamples.length);
    });

    let category: SeatCategory = 'moderate';
    if (isNightJourney) {
      category = 'neutral';
    } else if (comfortScore >= 72) {
      category = 'recommended';
    } else if (comfortScore >= 48) {
      category = 'moderate';
    } else {
      category = 'high';
    }

    return {
      seat,
      rawExposureScore,
      adjustedExposureScore,
      comfortScore,
      category,
      peakExposurePct: Math.round(peak),
      directSunMinutes: Math.round(directMin),
      intervalExposures,
    };
  });

  const sortedSeats = [...seatResults].sort((a, b) => b.comfortScore - a.comfortScore);
  const topRecommendedSeatIds = sortedSeats.slice(0, 6).map((s) => s.seat.id);

  const avgBearing =
    samples.length > 0
      ? bearingToCompass(
          calculateBearingDeg(input.from.lat, input.from.lng, input.to.lat, input.to.lng)
        )
      : 'N';

  let explanation = '';
  let bookingCheatSheet = '';

  if (isNightJourney) {
    explanation = `Your journey takes place during nighttime hours (${daylightMinutes} daylight minutes), so direct solar glare is not a factor on either side.`;
    bookingCheatSheet = 'Night journey: Any window or aisle seat works comfortably with zero direct sun.';
  } else if (recommendedSide === 'neutral') {
    explanation = `Travelling generally ${avgBearing}, route bends and solar elevation keep Left (${leftOverallExposure}%) and Right (${rightOverallExposure}%) sunlight exposure nearly balanced. Prefer aisle seats if you want extra shade.`;
    bookingCheatSheet = `Choose an aisle seat (rows 3–${Math.max(4, layout.rows - 1)}) for balanced shade throughout the trip.`;
  } else {
    const winnerLabel = recommendedSide === 'right' ? 'Right' : 'Left';
    const loserLabel = recommendedSide === 'right' ? 'Left' : 'Right';
    const winnerScore = recommendedSide === 'right' ? rightOverallExposure : leftOverallExposure;
    const loserScore = recommendedSide === 'right' ? leftOverallExposure : rightOverallExposure;
    if (isWarmthMode) {
      explanation = `Travelling generally ${avgBearing}, the ${winnerLabel} side catches more direct sunlight (${winnerScore}% vs ${loserScore}% on the ${loserLabel}), ideal for your warmth preference.`;
      bookingCheatSheet = `Choose ${winnerLabel} side window seats (rows 2–${Math.max(4, layout.rows - 1)}) for maximum sunlight.`;
    } else {
      explanation = `As your bus heads generally ${avgBearing}, the sun illuminates the ${loserLabel} side more directly (${loserScore}% exposure vs ${winnerScore}% on the ${winnerLabel}). Sitting on the ${winnerLabel} side minimizes glare and window heat.`;
      bookingCheatSheet = `Choose ${winnerLabel} side, rows 2 to ${Math.max(4, layout.rows - 1)} (window or aisle) — e.g. ${topRecommendedSeatIds.slice(0, 4).join(', ')}.`;
    }
  }

  return {
    recommendedSide,
    leftOverallExposure,
    rightOverallExposure,
    leftRawExposure,
    rightRawExposure,
    confidence,
    confidenceReason,
    explanation,
    bookingCheatSheet,
    isNightJourney,
    daylightMinutes,
    totalDurationMin,
    distanceKm: Math.round(totalDistKm),
    timezoneOffsetMinutes: tzOffsetMin,
    timezoneLabel: formatTimezoneLabel(tzOffsetMin),
    hasWeatherAdjustment,
    averageCloudCoverPct,
    samples,
    intervals,
    seatResults,
    topRecommendedSeatIds,
  };
}

function shiftWallDateTime(
  dateStr: string,
  timeStr: string,
  deltaMin: number,
  tzOffsetMin: number
): { date: string; time: string } {
  const utcMs = parseLocalDateTimeToUtcMs(dateStr, timeStr, tzOffsetMin) + deltaMin * 60 * 1000;
  const shifted = new Date(utcMs + tzOffsetMin * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return { date: `${y}-${m}-${d}`, time: `${hh}:${mm}` };
}

function format12hShort(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h24 = Number(hStr) || 0;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mStr} ${period}`;
}

/**
 * Evaluates ±2 hour departure slots around the user's chosen departure time
 * using the already-fetched route geometry & weather data.
 */
export function optimizeDepartureSlots(input: JourneyInput): DepartureOptimizationResult {
  const tzOffsetMin =
    input.timezoneOffsetMinutes ?? inferTimezoneOffsetMinutes(input.from.lat, input.from.lng);
  const baseDurationMin = resolveDurationMinutes(
    input.departureDate,
    input.departureTime,
    input.expectedArrivalDate,
    input.expectedArrivalTime,
    input.estimatedDurationMin,
    tzOffsetMin
  );
  const hasExplicitArrival = Boolean(input.expectedArrivalTime && input.expectedArrivalTime.includes(':'));
  const offsets = [-120, -60, 0, 60, 120];
  const isWarmth = input.preference === 'warmth';

  const rawSlots = offsets.map((offsetMin) => {
    const dep = shiftWallDateTime(input.departureDate, input.departureTime, offsetMin, tzOffsetMin);
    const arr = hasExplicitArrival
      ? shiftWallDateTime(dep.date, dep.time, baseDurationMin, tzOffsetMin)
      : undefined;

    const analysis = analyzeJourney({
      ...input,
      departureDate: dep.date,
      departureTime: dep.time,
      expectedArrivalDate: arr?.date,
      expectedArrivalTime: arr?.time,
      estimatedDurationMin: baseDurationMin,
    });

    const bestSideExposure = isWarmth
      ? Math.max(analysis.leftOverallExposure, analysis.rightOverallExposure)
      : Math.min(analysis.leftOverallExposure, analysis.rightOverallExposure);

    const topSeatComfortScore =
      analysis.seatResults.reduce((best, cur) => Math.max(best, cur.comfortScore), 0) || 100;

    return {
      offsetMin,
      departureDate: dep.date,
      departureTime: dep.time,
      expectedArrivalDate: arr?.date,
      expectedArrivalTime: arr?.time,
      recommendedSide: analysis.recommendedSide,
      leftOverallExposure: analysis.leftOverallExposure,
      rightOverallExposure: analysis.rightOverallExposure,
      bestSideExposure,
      topSeatComfortScore,
      isNightJourney: analysis.isNightJourney,
      isSelected: offsetMin === 0,
      isBestSlot: false,
    } satisfies DepartureSlotOption;
  });

  // Choose best slot: highest topSeatComfortScore (tie-break: lowest bestSideExposure for shade, or closest to 0 offset)
  let bestSlot = rawSlots.find((s) => s.isSelected) ?? rawSlots[0];
  for (const slot of rawSlots) {
    const better = isWarmth
      ? slot.bestSideExposure > bestSlot.bestSideExposure ||
        (slot.bestSideExposure === bestSlot.bestSideExposure &&
          slot.topSeatComfortScore > bestSlot.topSeatComfortScore)
      : slot.bestSideExposure < bestSlot.bestSideExposure ||
        (slot.bestSideExposure === bestSlot.bestSideExposure &&
          slot.topSeatComfortScore > bestSlot.topSeatComfortScore);
    if (better) {
      bestSlot = slot;
    }
  }

  const selectedSlot = rawSlots.find((s) => s.isSelected) ?? rawSlots[2];
  // Only crown a non-selected slot as "Best" if it meaningfully beats selected (>= 3 pts)
  const effectiveBest =
    Math.abs(bestSlot.bestSideExposure - selectedSlot.bestSideExposure) >= 3 ? bestSlot : selectedSlot;

  const slots = rawSlots.map((s) => ({
    ...s,
    isBestSlot: s.offsetMin === effectiveBest.offsetMin,
  }));

  const diffPts = isWarmth
    ? effectiveBest.bestSideExposure - selectedSlot.bestSideExposure
    : selectedSlot.bestSideExposure - effectiveBest.bestSideExposure;

  const savingsPct =
    selectedSlot.bestSideExposure > 0 && diffPts > 0
      ? Math.round((diffPts / selectedSlot.bestSideExposure) * 100)
      : Math.max(0, diffPts);

  let insight = '';
  if (effectiveBest.offsetMin === 0) {
    insight = selectedSlot.isNightJourney
      ? `Your ${format12hShort(selectedSlot.departureTime)} departure is already shaded night travel.`
      : `Your chosen ${format12hShort(selectedSlot.departureTime)} slot is already the coolest option within ±2 hours.`;
  } else {
    const dir = effectiveBest.offsetMin < 0 ? 'earlier' : 'later';
    const hrs = Math.abs(effectiveBest.offsetMin) / 60;
    const hrLabel = hrs === 1 ? '1 hour' : `${hrs} hours`;
    if (effectiveBest.isNightJourney) {
      insight = `Leaving ${hrLabel} ${dir} (${format12hShort(effectiveBest.departureTime)}) shifts into night travel with zero direct sun.`;
    } else if (isWarmth) {
      insight = `Leaving ${hrLabel} ${dir} (${format12hShort(effectiveBest.departureTime)}) increases sun warmth on your preferred side from ${selectedSlot.bestSideExposure}% to ${effectiveBest.bestSideExposure}%.`;
    } else {
      insight = `Leaving ${hrLabel} ${dir} (${format12hShort(effectiveBest.departureTime)}) cuts sun on your best side from ${selectedSlot.bestSideExposure}% to ${effectiveBest.bestSideExposure}% (${savingsPct}% less glare).`;
    }
  }

  return {
    slots,
    bestSlot: slots.find((s) => s.isBestSlot) ?? effectiveBest,
    selectedSlot,
    savingsPct,
    insight,
  };
}
