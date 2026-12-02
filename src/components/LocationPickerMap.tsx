import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Check, Loader2, MapPin, X } from 'lucide-react';
import type { GeoPoint } from '../types/journey';
import { reverseGeocode } from '../services/geoService';

interface LocationPickerMapProps {
  title: string;
  initialPoint?: GeoPoint | null;
  onConfirm: (point: GeoPoint) => void;
  onClose: () => void;
}

const DEFAULT_CENTER: [number, number] = [15.3647, 75.124];

export function LocationPickerMap({
  title,
  initialPoint,
  onConfirm,
  onClose,
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  const [selected, setSelected] = useState<GeoPoint | null>(initialPoint ?? null);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const startLat = initialPoint?.lat ?? DEFAULT_CENTER[0];
    const startLng = initialPoint?.lng ?? DEFAULT_CENTER[1];
    const startZoom = initialPoint ? 12 : 5;

    const map = L.map(containerRef.current, {
      center: [startLat, startLng],
      zoom: startZoom,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const placeMarker = (lat: number, lng: number) => {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.circleMarker([lat, lng], {
          radius: 10,
          color: '#FFFFFF',
          weight: 2.5,
          fillColor: '#DB2777',
          fillOpacity: 0.95,
        }).addTo(map);
      }
    };

    if (initialPoint) {
      placeMarker(initialPoint.lat, initialPoint.lng);
    }

    map.on('click', async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      placeMarker(lat, lng);
      setResolving(true);
      try {
        const resolved = await reverseGeocode(lat, lng);
        setSelected(resolved);
      } finally {
        setResolving(false);
      }
    });

    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [initialPoint]);

  return (
    /* Bottom sheet on mobile, centered modal on desktop */
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-pink-200 bg-white shadow-2xl sm:rounded-3xl dark:border-pink-900/60 dark:bg-[#211224]">
        <div className="flex items-center justify-between border-b border-pink-100 px-4 py-3.5 dark:border-pink-900/50">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-pink-200/70">
              Tap anywhere on the map to drop your location pin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-pink-50 hover:text-pink-700 dark:hover:bg-pink-950 dark:hover:text-pink-200"
            aria-label="Close map picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={containerRef} className="h-[52dvh] w-full sm:h-[420px]" />

        <div className="flex flex-col gap-3 border-t border-pink-100 bg-pink-50/50 px-4 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between dark:border-pink-900/50 dark:bg-[#190E1C]">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-600/12 text-pink-600 dark:text-pink-400">
              {resolving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              {resolving ? (
                <p className="text-xs font-medium text-slate-600 dark:text-pink-200">
                  Identifying place name...
                </p>
              ) : selected ? (
                <>
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {selected.label}
                  </p>
                  <p className="font-mono-tech text-[11px] text-slate-500 dark:text-pink-200/70">
                    {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}
                  </p>
                </>
              ) : (
                <p className="text-xs text-slate-500 dark:text-pink-200/70">
                  No pin dropped yet. Tap a city, bus stand, or landmark.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-pink-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-pink-50 dark:border-pink-800 dark:bg-[#211224] dark:text-pink-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selected || resolving}
              onClick={() => selected && onConfirm(selected)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-4 w-4" />
              Confirm Pin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
