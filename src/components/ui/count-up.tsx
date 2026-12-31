"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

type CountUpProps = { end: number; duration?: number; className?: string };

// Persian digits with a dot as the thousands separator.
const format = (num: number) => num.toLocaleString("fa-IR").replace(/٬/g, ".");

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Counts from 0 up to `end` once the value scrolls into view (eased, one animation frame at a time).
// The server renders the final value; before paint the client resets the text to 0, so it never flashes at its end.
// The text is written straight to the DOM, so React does not re-render during the count.
export default function CountUp({ end, duration = 2, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (ref.current && !reducedMotion()) ref.current.textContent = format(0);
  }, [end]);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min((now - start) / (duration * 1000), 1);
          const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
          el.textContent = format(Math.round(end * eased));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end, duration]);

  return (
    <span ref={ref} className={className}>
      {format(end)}
    </span>
  );
}
