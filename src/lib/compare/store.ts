"use client";

// Listings picked for comparison, kept in localStorage (up to MAX_COMPARE). Built on useSyncExternalStore, no state library.
import { useSyncExternalStore } from "react";
import { MAX_COMPARE } from "@/lib/compare/limits";

export type ToggleResult = "added" | "removed" | "full";

const KEY = "saghfinoo-compare";
const EMPTY: number[] = [];
const listeners = new Set<() => void>();
let cache: number[] | null = null; // null = not read from storage yet

function read(): number[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter((x): x is number => typeof x === "number").slice(0, MAX_COMPARE);
  } catch {
    return EMPTY;
  }
}

function snapshot(): number[] {
  if (cache === null) cache = read();
  return cache;
}

function write(next: number[]) {
  cache = next.length ? next : EMPTY;
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = read();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCompareIds() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

export function useIsCompared(id: number) {
  return useSyncExternalStore(
    subscribe,
    () => snapshot().includes(id),
    () => false,
  );
}

export function toggleCompare(id: number): ToggleResult {
  const current = snapshot();
  if (current.includes(id)) {
    write(current.filter((x) => x !== id));
    return "removed";
  }
  if (current.length >= MAX_COMPARE) return "full";
  write([...current, id]);
  return "added";
}

export function clearCompare() {
  write([]);
}
