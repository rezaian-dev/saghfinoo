"use client";

// Interactive map (OpenStreetMap tiles) centred on Tehran, as in the buy page design.
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

const TEHRAN: [number, number] = [35.7219, 51.3347];

export default function BuyMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: { remove: () => void } | undefined;
    let cancelled = false;
    const el = ref.current;
    if (!el) return;
    // Load Leaflet only when the map is about to scroll into view.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        void import("leaflet").then((L) => {
          if (cancelled || !ref.current) return;
          const instance = L.map(ref.current, { zoomControl: true }).setView(TEHRAN, 12);
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          }).addTo(instance);
          const pin = L.divIcon({
            className: "",
            html: '<span style="display:block;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#d32f2f;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>',
            iconSize: [28, 28],
            iconAnchor: [14, 28],
          });
          L.marker(TEHRAN, { icon: pin }).addTo(instance);
          map = instance;
        });
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      map?.remove();
    };
  }, []);

  return <div ref={ref} role="region" aria-label="نقشه املاک" className="h-72 w-full overflow-hidden rounded-xl shadow-border md:h-198.75" />;
}
