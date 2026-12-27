"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useEffectEvent, useRef } from "react";
import type { MapPin } from "@/lib/event-input";
import { tileAttribution, tileUrl } from "@/lib/map-provider";

const indonesia: L.LatLngExpression = [-2.5, 118];
const placeZoom = 17;

const pinIcon = L.divIcon({
  className: "",
  iconSize: [36, 44],
  iconAnchor: [18, 43],
  html: '<svg viewBox="0 0 36 44" width="36" height="44" aria-hidden="true"><path d="M18 43C18 43 34 27 34 16.5A16 15.5 0 0 0 2 16.5C2 27 18 43 18 43Z" fill="#991b1b" stroke="#fff" stroke-width="2"/><circle cx="18" cy="16.5" r="5.5" fill="#fff"/></svg>',
});

type Props = {
  pin: MapPin | null;
  /** Berubah setiap kali peta harus menuju pin, misalnya setelah mencari */
  focusKey: number;
  onPick: (pin: MapPin) => void;
};

/** Muat lewat next/dynamic tanpa SSR, karena Leaflet butuh browser. */
export default function LocationMap({ pin, focusKey, onPick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map>(null);
  const markerRef = useRef<L.Marker>(null);

  const pick = useEffectEvent((latLng: L.LatLng) => {
    const { lat, lng } = latLng.wrap();
    onPick({ lat, lng });
  });
  const showPin = useEffectEvent((map: L.Map) => {
    if (pin) map.setView(pin, placeZoom);
    else map.setView(indonesia, 4);
  });

  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current);
    map.attributionControl.setPrefix(false);
    L.tileLayer(tileUrl, { attribution: tileAttribution, maxZoom: 19 }).addTo(
      map,
    );
    map.on("click", ({ latlng }) => pick(latlng));
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current) showPin(mapRef.current);
  }, [focusKey]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!pin) {
      markerRef.current?.remove();
      markerRef.current = null;
    } else if (markerRef.current) {
      markerRef.current.setLatLng(pin);
    } else {
      const marker = L.marker(pin, {
        icon: pinIcon,
        draggable: true,
        alt: "Titik lokasi acara",
      }).addTo(map);
      marker.on("dragend", () => pick(marker.getLatLng()));
      markerRef.current = marker;
    }
  }, [pin]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Peta lokasi"
      // isolate: lapisan peta tidak menutupi bagian halaman lain.
      className="isolate h-80 w-full rounded-xl border border-invits-tepi"
    />
  );
}
