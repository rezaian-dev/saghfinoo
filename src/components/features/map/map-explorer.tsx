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

export default function MapExplorer() {
  const mapRef = useRef<HTMLDivElement>(null);
  const instance = useRef<Leaflet.Map | null>(null);
  const layer = useRef<Leaflet.LayerGroup | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const [items, setItems] = useState<Pin[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "too-wide">("idle");
  const [filter, setFilter] = useState<Filter>("");
  const [night, setNight] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [version, setVersion] = useState(0); // bumps on every map move; drives the fetch effect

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
        const map = L.map(mapRef.current, { zoomControl: true }).setView(TEHRAN, 12);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
        layer.current = L.layerGroup().addTo(map);
        map.on("moveend", () => setVersion((v) => v + 1));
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

  // Redraw pins whenever the results change.
  useEffect(() => {
    const L = leafletRef.current;
    const group = layer.current;
    if (!L || !group) return;
    group.clearLayers();
    for (const pin of items) {
      const price = pin.transactionType === "rent" ? pin.rent : pin.price;
      const marker = L.marker([pin.lat, pin.lng], { icon: pinIcon(L, shortPrice(price ?? 0) || "—") });
      marker.on("click", () => setSelected(pin.id));
      marker.addTo(group);
    }
  }, [items]);

  // Re-measure the map when the layout changes size (e.g. night mode toggle, rotation).
  useEffect(() => {
    instance.current?.invalidateSize();
  }, [night]);

  const locate = () => {
    navigator.geolocation?.getCurrentPosition((pos) => {
      instance.current?.setView([pos.coords.latitude, pos.coords.longitude], 15);
    });
  };

  const chosen = items.find((i) => i.id === selected) ?? null;

  return (
    <section className="flex flex-col gap-4 lg:flex-row">
      <div className={`relative isolate min-w-0 flex-1 overflow-hidden rounded-xl shadow-border ${night ? "map-night" : ""}`}>
        <div ref={mapRef} role="region" aria-label="نقشه املاک" className="h-150 w-full min-h-96" />
        <div className="absolute start-3 top-3 z-10 flex flex-wrap gap-2">
          <div role="group" aria-label="نوع معامله" className="flex rounded-lg bg-white p-1 shadow-border">
            {FILTERS.map((f) => (
              <button key={f.value || "all"} type="button" aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`h-8 rounded-md px-3 text-xs ${filter === f.value ? "bg-primary text-white" : "text-gray-12"}`}>{f.label}</button>
            ))}
          </div>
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

      <aside aria-label="فهرست آگهی‌های محدوده" className="flex flex-col gap-3 lg:h-150 lg:w-96 lg:shrink-0 lg:overflow-y-auto">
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
      </aside>
    </section>
  );
}
