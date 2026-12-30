// Map viewport bounds. Pure, shared by the map API route and the map client.
export type Bbox = { south: number; west: number; north: number; east: number };

// Largest span (degrees) the API serves, so one request cannot scan the whole country.
export const MAX_BBOX_SPAN = 3;

// Inside Iran's bounding box: user-entered coordinates must fall here.
export const isIranCoordinate = (lat: number, lng: number) => lat >= 25 && lat <= 40 && lng >= 44 && lng <= 64;

// Parses and validates the viewport from query params. Returns null for anything invalid or too large.
export function parseBbox(params: { south?: string | null; west?: string | null; north?: string | null; east?: string | null }): Bbox | null {
  const nums = [params.south, params.west, params.north, params.east].map((v) => (v === null || v === undefined || v === "" ? NaN : Number(v)));
  if (nums.some((n) => !Number.isFinite(n))) return null;
  const [south, west, north, east] = nums;
  if (south < -90 || north > 90 || west < -180 || east > 180) return null;
  if (south >= north || west >= east) return null;
  if (north - south > MAX_BBOX_SPAN || east - west > MAX_BBOX_SPAN) return null;
  return { south, west, north, east };
}
