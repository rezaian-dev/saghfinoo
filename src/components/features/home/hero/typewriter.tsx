"use client";

import { useEffect, useState } from "react";

type Step = { i: number; n: number; phase: "typing" | "deleting" };

// Types each phrase, holds it, deletes it, then moves to the next (loops forever).
// Starts with the first phrase fully shown so the server HTML already contains the title.
export default function Typewriter({ phrases }: { phrases: string[] }) {
  const [step, setStep] = useState<Step>(() => ({
    i: 0,
    n: Array.from(phrases[0]).length,
    phase: "typing",
  }));

  useEffect(() => {
    const chars = Array.from(phrases[step.i]);
    let delay: number;
    let next: Step;

    if (step.phase === "typing" && step.n < chars.length) {
      delay = 60;
      next = { ...step, n: step.n + 1 };
    } else if (step.phase === "typing") {
      delay = 2000;
      next = { ...step, phase: "deleting" };
    } else if (step.n > 0) {
      delay = 80;
      next = { ...step, n: step.n - 1 };
    } else {
      delay = 0;
      next = { i: (step.i + 1) % phrases.length, n: 0, phase: "typing" };
    }

    const timer = setTimeout(() => setStep(next), delay);
    return () => clearTimeout(timer);
  }, [step, phrases]);

  const shown = Array.from(phrases[step.i]).slice(0, step.n).join("");
  return (
    <span className="inline-block">
      {shown}
      <span aria-hidden="true" className="animate-pulse">|</span>
    </span>
  );
}
