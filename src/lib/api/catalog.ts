"use client";

// 🌐 Read-only catalog client. Sample cards and content are served by the Saghfinoo API (Express).
//    In dev/preview, Vite proxies `/api` to the API server, so the browser never sees the API port.
import { useEffect, useState } from "react";

const resolved = new Map<string, unknown[]>();
const pending = new Map<string, Promise<unknown[]>>();
const EMPTY: never[] = [];

function load(path: string): Promise<unknown[]> {
  const cached = resolved.get(path);
  if (cached) return Promise.resolve(cached);
  let request = pending.get(path);
  if (!request) {
    request = fetch(`/api/${path}`, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        if (!res.ok) throw new Error(`GET /api/${path} responded ${res.status}`);
        const body = (await res.json()) as { items: unknown[] };
        resolved.set(path, body.items);
        return body.items;
      })
      .finally(() => pending.delete(path)); // failed requests are retried on the next mount
    pending.set(path, request);
  }
  return request;
}

// 🚦 Loads every listed catalog before the app mounts, so list containers never grow after first paint (CLS).
export function preloadCatalog(paths: string[]): Promise<void> {
  return Promise.all(paths.map((p) => load(p))).then(() => undefined);
}

// 📦 Returns the list for `path` (e.g. "listings?limit=100"). Served synchronously when preloaded.
export function useCatalog<T = unknown>(path: string): T[] {
  const [items, setItems] = useState<T[]>(() => (resolved.get(path) as T[] | undefined) ?? (EMPTY as T[]));
  useEffect(() => {
    let alive = true;
    load(path)
      .then((list) => {
        if (alive) setItems(list as T[]);
      })
      .catch((err) => console.error("[catalog]", err));
    return () => {
      alive = false;
    };
  }, [path]);
  return items;
}
