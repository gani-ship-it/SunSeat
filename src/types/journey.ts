export interface GeoPoint {
  lat: number;
  lng: number;
  label: string;
  shortName?: string;
}

export type BusLayoutId = 'normal-bus' | 'sleeper-bus';

export type SeatRole = 'window' | 'middle' | 'aisle';
export type BusSide = 'left' | 'right';
export type SeatDeck = 'lower' | 'upper';
export type SeatCategory = 'recommended' | 'moderate' | 'high' | 'neutral';
export type SunlightPreference = 'shade' | 'warmth';

export interface BusSeatDef {
  id: string;
  row: number;
  colIndex: number;
  side: BusSide;
  role: SeatRole;
  /** Normalized lateral coordinate: -1 (left window) to +1 (right window) */
  lateralNorm: number;
  /** 3D X coordinate inside bus-shell.glb (left is -X, right is +X) */
  x3d: number;
  /** 3D Y coordinate inside bus-shell.glb */
  y3d?: number;
  /** 3D Z coordinate inside bus-shell.glb (front is -Z, rear is +Z) */
  z3d: number;
  isFrontRow?: boolean;
  isSleeper?: boolean;
  deck?: SeatDeck;
}

export interface BusLayoutConfig {
  id: BusLayoutId;
  name: string;
  subtitle: string;
  rows: number;
  seatsPerRowLabel: string;
  seats: BusSeatDef[];
}

export interface JourneyInput {
  from: GeoPoint;
  to: GeoPoint;
  /** Optional intermediate bus stops / detour cities */
  via?: GeoPoint[];
  /** YYYY-MM-DD */
  departureDate: string;
  /** HH:mm (24h wall clock at departure origin) */
  departureTime: string;
  /** Optional YYYY-MM-DD expected arrival date for multi-day journeys */
  expectedArrivalDate?: string;
  /** Optional HH:mm expected arrival (24h). If omitted, estimated from route duration */
  expectedArrivalTime?: string;
  /** Route geometry coordinates [lat, lng] */
  routePoints: Array<[number, number]>;
  /** Estimated route duration in minutes from routing engine */
  estimatedDurationMin: number;
  /** Route distance in km */
  distanceKm: number;
  busLayout: BusLayoutId;
  preference: SunlightPreference;
  hasCurtains?: boolean;
  /** Optional explicit timezone offset in minutes (e.g. 330 for IST +05:30) */
  timezoneOffsetMinutes?: number;
  /** Optional hourly cloud cover (0..100) keyed by ISO hour or array aligned to trip */
  hourlyCloudCover?: Array<{ timestampMs: number; cloudCoverPct: number }>;
}

export interface RouteSegmentSample {
  index: number;
  lat: number;
  lng: number;
  timestampMs: number;
  elapsedMin: number;
  distanceFromStartKm: number;
  bearingDeg: number;
  compassDirection: string;
  sunAzimuthDeg: number;
  sunElevationDeg: number;
  relativeSunAngleDeg: number;
  leftExposure: number; // 0..100
  rightExposure: number; // 0..100
  frontGlare: number; // 0..100
  cloudCoverPct: number | null;
  weatherAdjustedLeft: number; // 0..100
  weatherAdjustedRight: number; // 0..100
  recommendedSide: BusSide | 'neutral';
  isDaylight: boolean;
}

export interface TimelineInterval {
  id: string;
  startElapsedMin: number;
  endElapsedMin: number;
  startTimestampMs: number;
  endTimestampMs: number;
  midLat: number;
  midLng: number;
  approxLocationLabel: string;
  bearingDeg: number;
  compassDirection: string;
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  leftExposure: number;
  rightExposure: number;
  recommendedSide: BusSide | 'neutral';
  isDaylight: boolean;
  cloudCoverPct: number | null;
}

export interface SeatExposureResult {
  seat: BusSeatDef;
  /** Pure solar geometry exposure score 0..100 */
  rawExposureScore: number;
  /** Weather-adjusted exposure score 0..100 */
  adjustedExposureScore: number;
  /** Comfort score 0..100 (higher = better for user's preference) */
  comfortScore: number;
  category: SeatCategory;
  peakExposurePct: number;
  directSunMinutes: number;
  /** Exposure per timeline interval (0..100) */
  intervalExposures: number[];
}

export interface JourneyAnalysis {
  recommendedSide: BusSide | 'neutral';
  leftOverallExposure: number;
  rightOverallExposure: number;
  leftRawExposure: number;
  rightRawExposure: number;
  confidence: 'high' | 'medium' | 'low';
  confidenceReason: string;
  explanation: string;
  bookingCheatSheet: string;
  isNightJourney: boolean;
  daylightMinutes: number;
  totalDurationMin: number;
  distanceKm: number;
  timezoneOffsetMinutes: number;
  timezoneLabel: string;
  hasWeatherAdjustment: boolean;
  averageCloudCoverPct: number | null;
  samples: RouteSegmentSample[];
  intervals: TimelineInterval[];
  seatResults: SeatExposureResult[];
  topRecommendedSeatIds: string[];
}

export interface DepartureSlotOption {
  offsetMin: number;
  departureDate: string;
  departureTime: string;
  expectedArrivalDate?: string;
  expectedArrivalTime?: string;
  recommendedSide: BusSide | 'neutral';
  leftOverallExposure: number;
  rightOverallExposure: number;
  bestSideExposure: number;
  topSeatComfortScore: number;
  isNightJourney: boolean;
  isSelected: boolean;
  isBestSlot: boolean;
}

export interface DepartureOptimizationResult {
  slots: DepartureSlotOption[];
  bestSlot: DepartureSlotOption;
  selectedSlot: DepartureSlotOption;
  savingsPct: number;
  insight: string;
}
