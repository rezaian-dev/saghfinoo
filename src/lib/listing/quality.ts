// Listing quality score: how complete an ad is. Pure, used by the ad form (live) and the server.
export type QualityInput = {
  address?: string;
  size?: number;
  bedrooms?: number;
  amount?: number;
  description?: string;
  lat?: number | null;
  lng?: number | null;
};

export type QualityCheck = { id: string; label: string; points: number; ok: boolean };
export type Quality = { score: number; checks: QualityCheck[] };

// Points add up to 100. Each check says what is missing when it fails.
export function scoreListing(input: QualityInput): Quality {
  const hasPin = typeof input.lat === "number" && typeof input.lng === "number";
  const checks: QualityCheck[] = [
    { id: "address", label: "نشانی کامل", points: 15, ok: (input.address?.trim().length ?? 0) >= 10 },
    { id: "pin", label: "پین دقیق روی نقشه", points: 25, ok: hasPin },
    { id: "size", label: "متراژ واقعی (از ۲۰ متر)", points: 10, ok: (input.size ?? 0) >= 20 },
    { id: "rooms", label: "تعداد اتاق", points: 10, ok: input.bedrooms !== undefined && input.bedrooms !== null && input.bedrooms >= 0 },
    { id: "price", label: "قیمت مشخص", points: 20, ok: (input.amount ?? 0) > 0 },
    { id: "description", label: "توضیحات (حداقل ۴۰ نویسه)", points: 20, ok: (input.description?.trim().length ?? 0) >= 40 },
  ];
  const score = checks.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0);
  return { score, checks };
}
