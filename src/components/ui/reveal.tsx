"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate } from "motion/mini";

// Fades a block up 16px the first time it scrolls into view (motion/mini: Web Animations API, about 3 KB).
// The server renders it hidden (opacity-0); with reduced motion it stays visible. Transforms only, so no layout shift.
export default function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        animate(
          el,
          { opacity: [0, 1], transform: ["translateY(16px)", "translateY(0px)"] },
          { duration: 0.5, delay, ease: "easeOut" },
        );
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`opacity-0 ${className ?? ""}`}>
      {children}
    </div>
  );
}
