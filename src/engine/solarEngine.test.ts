import { describe, expect, it } from 'vitest';
import {
  analyzeJourney,
  calculateBearingDeg,
  inferTimezoneOffsetMinutes,
  optimizeDepartureSlots,
  relativeSunAngleDeg,
  resolveDurationMinutes,
} from './solarEngine';
import {
  deserializeJourneyFromSearchParams,
  serializeJourneyToSearchParams,
} from '../services/storage';
import type { JourneyInput } from '../types/journey';

function makeBaseInput(overrides: Partial<JourneyInput>): JourneyInput {
  return {
    from: { lat: 12.9716, lng: 77.5946, label: 'Bengaluru, Karnataka' },
    to: { lat: 17.385, lng: 78.4867, label: 'Hyderabad, Telangana' },
    departureDate: '2026-03-21',
    departureTime: '08:00',
    routePoints: [
      [12.9716, 77.5946],
      [15.17, 77.9],
      [17.385, 78.4867],
    ],
    estimatedDurationMin: 480,
    distanceKm: 570,
    busLayout: 'normal-bus',
    preference: 'shade',
    ...overrides,
  };
}

describe('Solar Geometry & Seat Exposure Engine', () => {
  it('computes accurate compass bearings', () => {
    expect(calculateBearingDeg(12.0, 77.0, 14.0, 77.0)).toBeCloseTo(0, 0);
    expect(calculateBearingDeg(12.0, 77.0, 12.0, 79.0)).toBeCloseTo(90, 0);
    expect(calculateBearingDeg(14.0, 77.0, 12.0, 77.0)).toBeCloseTo(180, 0);
    expect(calculateBearingDeg(12.0, 79.0, 12.0, 77.0)).toBeCloseTo(270, 0);
  });

  it('infers IST (+05:30 = 330m) for Indian coordinates', () => {
    expect(inferTimezoneOffsetMinutes(12.9716, 77.5946)).toBe(330);
    expect(inferTimezoneOffsetMinutes(28.6139, 77.209)).toBe(330);
  });

  it('computes relative sun angle sign correctly', () => {
    expect(relativeSunAngleDeg(90, 0)).toBe(90);
    expect(relativeSunAngleDeg(270, 0)).toBe(-90);
  });

  it('resolves multi-day journey duration accurately from departure and arrival dates', () => {
    const mins = resolveDurationMinutes('2026-12-01', '20:00', '2026-12-03', '08:00', 480, 330);
    expect(mins).toBe(36 * 60);
  });

  it('recommends LEFT side for a morning Northbound journey in India (sun in East = Right side)', () => {
    const result = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '07:30',
        estimatedDurationMin: 180,
        routePoints: [
          [12.9716, 77.5946],
          [14.5, 77.6],
          [16.0, 77.6],
        ],
      })
    );

    expect(result.isNightJourney).toBe(false);
    expect(result.rightOverallExposure).toBeGreaterThan(result.leftOverallExposure);
    expect(result.recommendedSide).toBe('left');
  });

  it('recommends RIGHT side for an afternoon Northbound journey (sun in West = Left side)', () => {
    const result = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '14:30',
        estimatedDurationMin: 180,
        routePoints: [
          [12.9716, 77.5946],
          [14.5, 77.6],
          [16.0, 77.6],
        ],
      })
    );

    expect(result.leftOverallExposure).toBeGreaterThan(result.rightOverallExposure);
    expect(result.recommendedSide).toBe('right');
  });

  it('detects a night journey with zero sunlight exposure', () => {
    const result = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-12-01',
        departureTime: '22:00',
        estimatedDurationMin: 240,
      })
    );

    expect(result.isNightJourney).toBe(true);
    expect(result.leftOverallExposure).toBe(0);
    expect(result.rightOverallExposure).toBe(0);
    expect(result.recommendedSide).toBe('neutral');
  });

  it('gives aisle seats lower exposure than window seats on the sunny side', () => {
    const result = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '08:00',
        estimatedDurationMin: 180,
        routePoints: [
          [12.9716, 77.5946],
          [15.0, 77.6],
        ],
      })
    );

    const rightWindow = result.seatResults.find((s) => s.seat.id === '5D')!;
    const rightAisle = result.seatResults.find((s) => s.seat.id === '5C')!;
    expect(rightWindow.rawExposureScore).toBeGreaterThan(rightAisle.rawExposureScore);
  });

  it('gives lower sleeper berths slightly more shade than upper sleeper berths', () => {
    const result = analyzeJourney(
      makeBaseInput({
        busLayout: 'sleeper-bus',
        departureDate: '2026-03-21',
        departureTime: '08:00',
        estimatedDurationMin: 180,
        routePoints: [
          [12.9716, 77.5946],
          [15.0, 77.6],
        ],
      })
    );

    const lowerRight = result.seatResults.find((s) => s.seat.id === 'L3C')!;
    const upperRight = result.seatResults.find((s) => s.seat.id === 'U3C')!;
    expect(upperRight.rawExposureScore).toBeGreaterThan(lowerRight.rawExposureScore);
  });

  it('flips recommendation when user selects warmth preference', () => {
    const shadeResult = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '08:00',
        estimatedDurationMin: 180,
        routePoints: [
          [12.9716, 77.5946],
          [15.0, 77.6],
        ],
        preference: 'shade',
      })
    );
    const warmthResult = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '08:00',
        estimatedDurationMin: 180,
        routePoints: [
          [12.9716, 77.5946],
          [15.0, 77.6],
        ],
        preference: 'warmth',
      })
    );

    expect(shadeResult.recommendedSide).toBe('left');
    expect(warmthResult.recommendedSide).toBe('right');
  });

  it('applies weather cloud cover without overwriting raw solar exposure', () => {
    const result = analyzeJourney(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '08:00',
        estimatedDurationMin: 120,
        routePoints: [
          [12.9716, 77.5946],
          [14.5, 77.6],
        ],
        hourlyCloudCover: [
          { timestampMs: Date.UTC(2026, 2, 21, 2, 30), cloudCoverPct: 80 },
          { timestampMs: Date.UTC(2026, 2, 21, 3, 30), cloudCoverPct: 80 },
          { timestampMs: Date.UTC(2026, 2, 21, 4, 30), cloudCoverPct: 80 },
        ],
      })
    );

    expect(result.hasWeatherAdjustment).toBe(true);
    expect(result.rightRawExposure).toBeGreaterThan(result.rightOverallExposure);
  });

  it('compares ±2h departure slots and identifies a cooler slot when leaving later into dusk', () => {
    const opt = optimizeDepartureSlots(
      makeBaseInput({
        departureDate: '2026-03-21',
        departureTime: '16:30',
        estimatedDurationMin: 120,
        routePoints: [
          [12.9716, 77.5946],
          [14.5, 77.6],
        ],
      })
    );

    expect(opt.slots).toHaveLength(5);
    expect(opt.selectedSlot.departureTime).toBe('16:30');
    // Leaving 2 hours later (18:30) is after sunset -> night journey / 0% exposure
    const plus2h = opt.slots.find((s) => s.offsetMin === 120)!;
    expect(plus2h.isNightJourney).toBe(true);
    expect(opt.bestSlot.bestSideExposure).toBeLessThanOrEqual(opt.selectedSlot.bestSideExposure);
  });

  it('preserves via-city waypoints and multi-day dates across URL serialization', () => {
    const qs = serializeJourneyToSearchParams({
      from: { lat: 12.9716, lng: 77.5946, label: 'Bengaluru', shortName: 'Bengaluru' },
      to: { lat: 17.385, lng: 78.4867, label: 'Hyderabad', shortName: 'Hyderabad' },
      via: [{ lat: 13.3392, lng: 77.114, label: 'Tumakuru, Karnataka', shortName: 'Tumakuru' }],
      departureDate: '2026-12-02',
      departureTime: '20:30',
      expectedArrivalDate: '2026-12-04',
      expectedArrivalTime: '08:15',
      busLayout: 'sleeper-bus',
      preference: 'shade',
      hasCurtains: false,
      useWeather: true,
    });

    const parsed = deserializeJourneyFromSearchParams(`?${qs}`);
    expect(parsed).not.toBeNull();
    expect(parsed?.via).toHaveLength(1);
    expect(parsed?.via?.[0].shortName).toBe('Tumakuru');
    expect(parsed?.expectedArrivalDate).toBe('2026-12-04');
    expect(parsed?.busLayout).toBe('sleeper-bus');
  });
});
