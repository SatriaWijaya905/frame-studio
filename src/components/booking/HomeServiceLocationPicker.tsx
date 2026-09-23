'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MapPin, Loader2, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { STUDIO_COORDINATES } from '@/utils/distance';

type HomeServiceLocationPickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialLat?: number | null;
  initialLon?: number | null;
  onConfirm: (lat: number, lon: number) => void;
};

function HomeServicePickMap({
  draftLat,
  draftLon,
  onDraftChange,
}: {
  draftLat: number | null;
  draftLon: number | null;
  onDraftChange: (lat: number, lon: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);
  const markerRef = useRef<import('leaflet').Marker | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      if (cancelled || !containerRef.current || mapRef.current) return;

      const centerLat = draftLat ?? STUDIO_COORDINATES.lat;
      const centerLon = draftLon ?? STUDIO_COORDINATES.lon;

      const map = L.map(containerRef.current, {
        center: [centerLat, centerLon],
        zoom: draftLat != null ? 16 : 14,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      const defaultIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      });

      const placeMarker = (lat: number, lon: number) => {
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lon]);
        } else {
          markerRef.current = L.marker([lat, lon], { icon: defaultIcon }).addTo(map);
        }
      };

      if (draftLat != null && draftLon != null) {
        placeMarker(draftLat, draftLon);
      }

      map.on('click', (e) => {
        placeMarker(e.latlng.lat, e.latlng.lng);
        onDraftChange(e.latlng.lat, e.latlng.lng);
      });

      L.circle([STUDIO_COORDINATES.lat, STUDIO_COORDINATES.lon], {
        radius: 5000,
        color: '#C9A227',
        fillColor: '#C9A227',
        fillOpacity: 0.08,
        weight: 2,
      }).addTo(map);

      L.marker([STUDIO_COORDINATES.lat, STUDIO_COORDINATES.lon], {
        icon: L.divIcon({
          className: '',
          html: '<div style="background:#111827;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;">Studio</div>',
          iconAnchor: [30, 28],
        }),
      }).addTo(map);

      mapRef.current = map;
      setTimeout(() => map.invalidateSize(), 100);
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- map init once per dialog open
  }, []);

  useEffect(() => {
    if (draftLat == null || draftLon == null || !mapRef.current) return;
    const map = mapRef.current;
    if (markerRef.current) {
      markerRef.current.setLatLng([draftLat, draftLon]);
    }
    map.panTo([draftLat, draftLon]);
  }, [draftLat, draftLon]);

  return (
    <div
      ref={containerRef}
      className="h-[min(55vh,360px)] w-full rounded-xl border border-[#E5E7EB] z-0"
    />
  );
}

export default function HomeServiceLocationPicker({
  open,
  onOpenChange,
  initialLat,
  initialLon,
  onConfirm,
}: HomeServiceLocationPickerProps) {
  const [draftLat, setDraftLat] = useState<number | null>(initialLat ?? null);
  const [draftLon, setDraftLon] = useState<number | null>(initialLon ?? null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (open) {
      setDraftLat(initialLat ?? null);
      setDraftLon(initialLon ?? null);
      setGeoError(null);
    }
  }, [open, initialLat, initialLon]);

  const handleDraftChange = useCallback((lat: number, lon: number) => {
    setDraftLat(lat);
    setDraftLon(lon);
    setGeoError(null);
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Browser Anda tidak mendukung deteksi lokasi. Silakan ketuk peta untuk memilih titik.');
      return;
    }
    setIsLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleDraftChange(pos.coords.latitude, pos.coords.longitude);
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setGeoError(
          'Lokasi perangkat tidak dapat diakses. Izinkan akses lokasi atau ketuk peta untuk memilih titik rumah Anda.'
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleConfirm = () => {
    if (draftLat == null || draftLon == null) {
      setGeoError('Silakan ketuk peta untuk menandai lokasi rumah Anda.');
      return;
    }
    onConfirm(draftLat, draftLon);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-[#111827]">Pilih Titik Lokasi Rumah</DialogTitle>
          <DialogDescription className="text-xs text-[#6B7280]">
            Ketuk peta di lokasi rumah Anda. Lingkaran emas menunjukkan radius gratis 5 km dari studio Frame Studio.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <HomeServicePickMap
            draftLat={draftLat}
            draftLon={draftLon}
            onDraftChange={handleDraftChange}
          />
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseMyLocation}
            disabled={isLocating}
            className="text-xs font-semibold"
          >
            {isLocating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Mendeteksi lokasi...
              </>
            ) : (
              <>
                <LocateFixed className="h-3.5 w-3.5 mr-1.5" />
                Gunakan Lokasi Saya
              </>
            )}
          </Button>
        </div>

        {geoError && (
          <p className="text-xs font-medium text-red-600">{geoError}</p>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="text-xs">
            Batal
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            className="text-xs bg-[#111827] hover:bg-[#1f2937]"
          >
            <MapPin className="h-3.5 w-3.5 mr-1.5" />
            Simpan Titik Lokasi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
