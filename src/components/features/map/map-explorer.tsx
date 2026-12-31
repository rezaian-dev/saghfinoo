"use client";

// Map search: pins for the visible area, a result list, buy/rent filter, and night mode.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type * as Leaflet from "leaflet";
import "leaflet/dist/leaflet.css";
import { shortPrice } from "@/lib/listing/price";
import { PROPERTY_LABELS, imageSrc } from "@/lib/listing/labels";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { listingPath } from "@/lib/seo/paths";
import { notifyError } from "@/lib/toast";

type Pin = {
  id: number; labelCity: string; shortLocation: string; propertyType: string; transactionType?: "buy" | "rent";
  price?: number; rent?: number; size: number; bedrooms?: number; lat: number; lng: number;
  images: { img: string; alt: string }[];
};
type Filter = "" | "buy" | "rent";

const TEHRAN: [number, number] = [35.7219, 51.3347];
const FILTERS: { value: Filter; label: string }[] = [{ value: "", label: "همه" }, { value: "buy", label: "فروش" }, { value: "rent", label: "اجاره" }];

const pinIcon = (L: typeof Leaflet, price: string) =>
  L.divIcon({
    className: "",
    html: `<span class="map-pin">${price}</span>`,
    iconSize: [0, 0],
  });

export type MapExplorerProps = {
  transactionType?: "buy" | "rent"; // fixed when the map sits on a buy or rent page
  center?: [number, number]; // city centre; default is Tehran
  zoom?: number;
  compact?: boolean; // map only, no result list (the page already lists the results)
};

export default function MapExplorer({ transactionType, center, zoom, compact = false }: MapExplorerProps = {}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const instance = useRef<Leaflet.Map | null>(null);
  const layer = useRef<Leaflet.LayerGroup | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const [items, setItems] = useState<Pin[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "too-wide">("idle");
  const [filter, setFilter] = useState<Filter>(transactionType ?? "");
  const [night, setNight] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [version, setVersion] = useState(0); // bumps on every map move; drives the fetch effect
  const [zoomTick, setZoomTick] = useState(0); // bumps on zoom; regroups the pins on screen
  const initialView = useRef({ center, zoom }); // the map is created once; later prop changes do not rebuild it

  // Create the map once, when it is near the viewport.
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    let cancelled = false;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      void import("leaflet").then((L) => {
        if (cancelled || !mapRef.current) return;
        leafletRef.current = L;
        const map = L.map(mapRef.current, { zoomControl: true }).setView(initialView.current.center ?? TEHRAN, initialView.current.zoom ?? (initialView.current.center ? 13 : 12));
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
        layer.current = L.layerGroup().addTo(map);
        map.on("moveend", () => setVersion((v) => v + 1));
        map.on("zoomend", () => setZoomTick((t) => t + 1));
        instance.current = map;
        setVersion((v) => v + 1);
      });
    }, { rootMargin: "200px" });
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      instance.current?.remove();
      instance.current = null;
    };
  }, []);

  // Fetch the listings for the visible area (debounced, cancelled when the view changes again).
  useEffect(() => {
    const map = instance.current;
    if (!map) return;
    const b = map.getBounds();
    const params = new URLSearchParams({
      south: String(b.getSouth()), west: String(b.getWest()), north: String(b.getNorth()), east: String(b.getEast()),
    });
    if (filter) params.set("transactionType", filter);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(`/api/listings/map?${params}`, { signal: controller.signal });
        if (res.status === 400) {
          setItems([]);
          setStatus("too-wide");
          return;
        }
        if (!res.ok) throw new Error("bad response");
        const data = (await res.json()) as { items: Pin[] };
        setItems(data.items);
        setStatus("idle");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [version, filter]);

  // Redraw pins whenever the results or the zoom change. Pins that would overlap on screen are grouped into one count bubble.
  useEffect(() => {
    const L = leafletRef.current;
    const group = layer.current;
    const map = instance.current;
    if (!L || !group || !map) return;
    group.clearLayers();
    // Group pins whose on-screen boxes would overlap. A price pin is as wide as its label; a count bubble is a 44px square.
    type Box = { x: number; y: number; pins: Pin[]; w: number; h: number };
    const labelOf = (pin: Pin) => shortPrice((pin.transactionType === "rent" ? pin.rent : pin.price) ?? 0) || "—";
    const boxFor = (c: { pins: Pin[] }) =>
      c.pins.length > 1 ? { w: 44, h: 44 } : { w: Math.min(140, 24 + labelOf(c.pins[0]).length * 9), h: 30 };
    const overlaps = (a: Box, b: Box) =>
      Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
    const clusters: Box[] = [];
    for (const pin of items) {
      const pt = map.latLngToContainerPoint([pin.lat, pin.lng]);
      const single = { x: pt.x, y: pt.y, pins: [pin], w: 0, h: 0 };
      Object.assign(single, boxFor(single));
      const near = clusters.find((c) => overlaps(c, single));
      if (near) {
        near.pins.push(pin);
        near.x = (near.x * (near.pins.length - 1) + pt.x) / near.pins.length;
        near.y = (near.y * (near.pins.length - 1) + pt.y) / near.pins.length;
        Object.assign(near, boxFor(near));
      } else {
        clusters.push(single);
      }
    }
    // Merging can move a cluster onto a neighbour, so repeat until nothing overlaps (bounded passes).
    for (let pass = 0; pass < 8; pass++) {
      let merged = false;
      for (let i = 0; i < clusters.length && !merged; i++) {
        for (let j = i + 1; j < clusters.length && !merged; j++) {
          if (!overlaps(clusters[i], clusters[j])) continue;
          const a = clusters[i];
          const b = clusters[j];
          const pins = [...a.pins, ...b.pins];
          const next = { x: (a.x * a.pins.length + b.x * b.pins.length) / pins.length, y: (a.y * a.pins.length + b.y * b.pins.length) / pins.length, pins, w: 0, h: 0 };
          Object.assign(next, boxFor(next));
          clusters.splice(j, 1);
          clusters[i] = next;
          merged = true;
        }
      }
      if (!merged) break;
    }
    for (const c of clusters) {
      if (c.pins.length === 1) {
        const pin = c.pins[0];
        const price = pin.transactionType === "rent" ? pin.rent : pin.price;
        const marker = L.marker([pin.lat, pin.lng], { icon: pinIcon(L, shortPrice(price ?? 0) || "—") });
        marker.on("click", () => setSelected(pin.id));
        marker.addTo(group);
        continue;
      }
      const center = map.containerPointToLatLng([c.x, c.y]);
      const icon = L.divIcon({
        className: "",
        html: `<span class="map-cluster" aria-label="${c.pins.length} آگهی">${toPersianDigits(c.pins.length)}</span>`,
        iconSize: [0, 0],
      });
      L.marker(center, { icon, keyboard: true, title: `${c.pins.length} آگهی` })
        .on("click", () => map.fitBounds(L.latLngBounds(c.pins.map((p) => [p.lat, p.lng] as [number, number])).pad(0.2), { maxZoom: 17 }))
        .addTo(group);
    }
  }, [items, zoomTick]);

  // Re-measure the map when the layout changes size (e.g. night mode toggle, rotation).
  useEffect(() => {
    instance.current?.invalidateSize();
  }, [night]);

  // Centre the map on the visitor. Every failure gets a message, so the button never looks dead.
  const locate = () => {
    if (!navigator.geolocation) {
      notifyError("مرورگر شما امکان تعیین موقعیت را ندارد.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => instance.current?.setView([pos.coords.latitude, pos.coords.longitude], 15),
      () => notifyError("دسترسی به موقعیت شما داده نشد. لطفاً اجازه‌ی مکان‌یابی را در مرورگر فعال کنید."),
      { timeout: 10000 },
    );
  };

  const chosen = items.find((i) => i.id === selected) ?? null;

  return (
    <section className="flex flex-col gap-4 lg:flex-row">
      <div className={`relative isolate min-w-0 flex-1 overflow-hidden rounded-xl shadow-border ${night ? "map-night" : ""}`}>
        <div ref={mapRef} role="region" aria-label="نقشه املاک" className={`w-full min-h-96 ${compact ? "h-112 md:h-130" : "h-150"}`} />
        <div className="absolute start-3 top-3 z-10 flex flex-wrap gap-2">
          {!transactionType && (
          <div role="group" aria-label="نوع معامله" className="flex rounded-lg bg-white p-1 shadow-border">
            {FILTERS.map((f) => (
              <button key={f.value || "all"} type="button" aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`h-8 rounded-md px-3 text-xs ${filter === f.value ? "bg-primary text-white" : "text-gray-12"}`}>{f.label}</button>
            ))}
          </div>
          )}
          <button type="button" onClick={() => setNight((n) => !n)} aria-pressed={night}
            className="h-10 rounded-lg bg-white px-3 text-xs text-gray-12 shadow-border">{night ? "حالت روز" : "حالت شب"}</button>
          <button type="button" onClick={locate} className="h-10 rounded-lg bg-white px-3 text-xs text-gray-12 shadow-border">موقعیت من</button>
        </div>
        <p role="status" aria-live="polite" className="absolute bottom-3 start-3 z-10 rounded-md bg-white px-3 py-1 text-xs text-gray-12 shadow-border">
          {status === "loading" && "در حال بارگذاری…"}
          {status === "error" && "بارگذاری آگهی‌ها ناموفق بود"}
          {status === "too-wide" && "برای نمایش آگهی‌ها روی نقشه بزرگ‌نمایی کنید"}
          {status === "idle" && `${toPersianDigits(items.length)} آگهی در این محدوده`}
        </p>
      </div>

      {!compact && <aside aria-label="فهرست آگهی‌های محدوده" className="flex flex-col gap-3 lg:h-150 lg:w-96 lg:shrink-0 lg:overflow-y-auto">
        {chosen && (
          <div className="rounded-xl border border-primary bg-white p-4 shadow-border">
            <p className="text-xs text-gray-8">{PROPERTY_LABELS[chosen.propertyType] ?? "ملک"} · {chosen.labelCity}</p>
            <p className="mt-1 text-sm font-bold text-gray-12">{toPersianDigits(chosen.size)} متر، {chosen.shortLocation}</p>
            <p className="mt-1 text-sm text-gray-12">{formatPrice((chosen.transactionType === "rent" ? chosen.rent : chosen.price) ?? 0)}</p>
            <Link href={listingPath(chosen)} className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs text-white">مشاهده آگهی</Link>
          </div>
        )}
        {items.map((pin) => (
          <button key={pin.id} type="button" onClick={() => setSelected(pin.id)} aria-pressed={pin.id === selected}
            className={`flex gap-3 rounded-xl border bg-white p-3 text-start shadow-border ${pin.id === selected ? "border-primary" : "border-gray-4"}`}>
            {pin.images[0] && <Image src={imageSrc(pin.images[0].img)} alt="" width={72} height={72} className="size-18 shrink-0 rounded-lg object-cover" />}
            <span className="grid gap-1 text-xs text-gray-8">
              <span className="text-sm font-bold text-gray-12">{shortPrice((pin.transactionType === "rent" ? pin.rent : pin.price) ?? 0) || "—"}</span>
              <span>{toPersianDigits(pin.size)} متر · {PROPERTY_LABELS[pin.propertyType] ?? ""}</span>
              <span className="line-clamp-1">{pin.shortLocation}</span>
            </span>
          </button>
        ))}
      </aside>}
    </section>
  );
}
