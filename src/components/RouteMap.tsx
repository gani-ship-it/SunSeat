import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { GeoPoint, RouteSegmentSample } from '../types/journey';

interface RouteMapProps {
  from: GeoPoint;
  to: GeoPoint;
  via?: GeoPoint[];
  routePoints: Array<[number, number]>;
  samples: RouteSegmentSample[];
  activeSampleIndex: number;
  onSelectSampleIndex?: (index: number) => void;
}

export function RouteMap({
  from,
  to,
  via = [],
  routePoints,
  samples,
  activeSampleIndex,
  onSelectSampleIndex,
}: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const busMarkerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const coords: L.LatLngExpression[] =
      routePoints.length >= 2
        ? routePoints
        : [
            [from.lat, from.lng],
            [to.lat, to.lng],
          ];

    const routeLine = L.polyline(coords, {
      color: '#831843',
      weight: 5,
      opacity: 0.2,
    }).addTo(map);

    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i];
      const b = samples[i + 1];
      const maxExp = Math.max(a.weatherAdjustedLeft, a.weatherAdjustedRight);
      const segColor = !a.isDaylight
        ? '#64748B'
        : maxExp > 55
          ? '#E11D48'
          : maxExp > 25
            ? '#F59E0B'
            : '#10B981';

      const seg = L.polyline(
        [
          [a.lat, a.lng],
          [b.lat, b.lng],
        ],
        {
          color: segColor,
          weight: 5,
          opacity: 0.9,
        }
      ).addTo(map);

      if (onSelectSampleIndex) {
        seg.on('click', () => onSelectSampleIndex(i));
      }
    }

    L.circleMarker([from.lat, from.lng], {
      radius: 8,
      color: '#FFFFFF',
      weight: 2.5,
      fillColor: '#DB2777',
      fillOpacity: 1,
    })
      .bindPopup(`<strong>Start:</strong> ${from.label}`)
      .addTo(map);

    L.circleMarker([to.lat, to.lng], {
      radius: 8,
      color: '#FFFFFF',
      weight: 2.5,
      fillColor: '#BE185D',
      fillOpacity: 1,
    })
      .bindPopup(`<strong>Destination:</strong> ${to.label}`)
      .addTo(map);

    via.forEach((v, idx) => {
      L.circleMarker([v.lat, v.lng], {
        radius: 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#EC4899',
        fillOpacity: 1,
      })
        .bindPopup(`<strong>Via Stop ${idx + 1}:</strong> ${v.label}`)
        .addTo(map);
    });

    const activeSample = samples[activeSampleIndex] ?? samples[0];
    if (activeSample) {
      busMarkerRef.current = L.circleMarker([activeSample.lat, activeSample.lng], {
        radius: 9,
        color: '#831843',
        weight: 3,
        fillColor: '#FDE047',
        fillOpacity: 1,
      }).addTo(map);
    }

    map.fitBounds(routeLine.getBounds(), { padding: [32, 32] });
    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      busMarkerRef.current = null;
    };
  }, [from, to, via, routePoints, samples]);

  useEffect(() => {
    const activeSample = samples[activeSampleIndex];
    if (activeSample && busMarkerRef.current) {
      busMarkerRef.current.setLatLng([activeSample.lat, activeSample.lng]);
    }
  }, [activeSampleIndex, samples]);

  return (
    <div className="overflow-hidden rounded-3xl border border-pink-200/80 bg-white shadow-sm dark:border-pink-900/50 dark:bg-[#211224]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 px-4 py-3 dark:border-pink-900/50">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Journey Route & Solar Segments
          </h3>
          <p className="text-xs text-slate-500 dark:text-pink-200/70">
            Tap any route segment or use the timeline to track the bus.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-pink-100">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low sun
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Moderate
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> High glare
          </span>
        </div>
      </div>
      <div ref={containerRef} className="h-[280px] w-full sm:h-[360px]" />
    </div>
  );
}
