"use client";

// Loads the map (Leaflet and its listing data) only when it is about to scroll into view.
// The placeholder has the map's height, so the page does not shift when the map appears.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type MapExplorerType from "@/components/features/map/map-explorer";

type Props = NonNullable<Parameters<typeof MapExplorerType>[0]>;

const MapExplorer = dynamic(() => import("@/components/features/map/map-explorer"), { ssr: false });

export default function MapOnView(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={props.compact ? "h-112 w-full md:h-130" : "h-150 w-full"}>
      {visible ? <MapExplorer {...props} /> : <div aria-hidden className="h-full w-full rounded-xl bg-gray-2" />}
    </div>
  );
}
