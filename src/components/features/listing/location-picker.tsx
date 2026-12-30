"use client";

// Click the map (or drag the pin) to set an ad's location. Leaflet loads only when the picker is visible.
import { useEffect, useRef } from "react";
import type * as Leaflet from "leaflet";
import "leaflet/dist/leaflet.css";

const TEHRAN: [number, number] = [35.7219, 51.3347];

export default function LocationPicker({ value, onChange }: { value: { lat: number; lng: number } | null; onChange: (p: { lat: number; lng: number }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const marker = useRef<Leaflet.Marker | null>(null);
  const L = useRef<typeof Leaflet | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      void import("leaflet").then((lib) => {
        if (cancelled || !ref.current) return;
        L.current = lib;
        const instance = lib.map(ref.current, { zoomControl: true }).setView(TEHRAN, 12);
        lib.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(instance);
        instance.on("click", (e: Leaflet.LeafletMouseEvent) => onChangeRef.current({ lat: e.latlng.lat, lng: e.latlng.lng }));
        map.current = instance;
        if (value) placeMarker(value);
      });
    }, { rootMargin: "200px" });
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // The map is created once; later value changes move the marker through placeMarker below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Move (or create) the marker whenever the chosen point changes from outside.
  function placeMarker(p: { lat: number; lng: number }) {
    const lib = L.current;
    const instance = map.current;
    if (!lib || !instance) return;
    if (!marker.current) {
      marker.current = lib.marker([p.lat, p.lng], { draggable: true }).addTo(instance);
      marker.current.on("dragend", () => {
        const pos = marker.current!.getLatLng();
        onChangeRef.current({ lat: pos.lat, lng: pos.lng });
      });
    } else {
      marker.current.setLatLng([p.lat, p.lng]);
    }
  }

  useEffect(() => {
    if (value) placeMarker(value);
    // placeMarker reads refs only, so depending on value is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lng]);

  return (
    <div className="flex flex-col gap-2">
      <div ref={ref} role="region" aria-label="انتخاب موقعیت روی نقشه" className="h-80 w-full overflow-hidden rounded-xl shadow-border" />
      <p className="text-xs text-gray-8">روی نقشه کلیک کنید یا پین را بکشید تا موقعیت دقیق ملک ثبت شود.</p>
    </div>
  );
}
