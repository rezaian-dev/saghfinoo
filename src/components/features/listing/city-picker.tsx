"use client";

// Searchable picker over the full city list (/api/cities). Choosing a city navigates to its page and keeps the filters.
import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cityPath } from "@/lib/seo/paths";

type City = { name: string; slug: string; province: string };

export default function CityPicker({ basePath, cityName, query }: { basePath: "/buy" | "/rent"; cityName: string; query: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounced search. Aborts stale requests so the list always matches the latest input.
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/cities?q=${encodeURIComponent(q)}&limit=60`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: { items: City[] }) => setItems(d.items))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, q ? 180 : 0);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 gap-2 rounded-lg bg-white px-4 text-sm font-normal">
          <MapPin className="size-4 text-primary" aria-hidden />
          {cityName}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md gap-4 rounded-2xl p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="text-lg">انتخاب شهر</DialogTitle>
          <DialogDescription>نام شهر یا استان را جست‌وجو کنید؛ فیلترهای فعلی حفظ می‌شوند.</DialogDescription>
        </DialogHeader>
        <div className="px-6">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-8" aria-hidden />
            <Input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="مثلاً مشهد یا خراسان"
              aria-label="جست‌وجوی شهر"
              className="h-11 rounded-lg ps-9"
            />
          </div>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto px-3 pb-4" aria-busy={loading}>
          {items.length === 0 && !loading && <li className="px-3 py-8 text-center text-sm text-gray-8">شهری با این نام پیدا نشد.</li>}
          {items.map((c) => (
            <li key={c.slug}>
              <DialogClose asChild>
                <Link
                  href={`${cityPath(basePath, c.slug)}${query ? `?${query}` : ""}`}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-gray-12 hover:bg-gray-2"
                >
                  <span className="font-bold">{c.name}</span>
                  <span className="text-xs text-gray-8">{c.province}</span>
                </Link>
              </DialogClose>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
