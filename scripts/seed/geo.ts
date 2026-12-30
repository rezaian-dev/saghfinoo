// Map coordinates for sample listings. Records with real coordinates keep them; others sit at
// their city centre with a small deterministic offset, so pins spread out instead of stacking.
import { isIranCoordinate } from "../../src/lib/geo/bbox";

const CITY_CENTERS: Record<string, [number, number]> = {
  tehran: [35.6892, 51.389],
  mashhad: [36.2605, 59.6168],
  isfahan: [32.6546, 51.668],
  tabriz: [38.08, 46.2919],
  shiraz: [29.5918, 52.5836],
  ahvaz: [31.3183, 48.6706],
  karaj: [35.84, 50.9391],
  qom: [34.6399, 50.8759],
  urmia: [37.5527, 45.0761],
  yazd: [31.8974, 54.3569],
  shomal: [36.6, 53.0],
};

// Stable offset in [-0.02, 0.02] degrees from the record id.
const jitter = (id: number, salt: number) => (((id * 9301 + salt * 49297) % 233280) / 233280 - 0.5) * 0.04;

export function sampleLatLng(record: { id: number; city?: string; locationOnMap?: { coordinates?: [number, number] }[] }) {
  const given = record.locationOnMap?.[0]?.coordinates;
  if (given && given[0] !== null && given[1] !== null && isIranCoordinate(given[0], given[1])) {
    return { lat: given[0], lng: given[1] };
  }
  const [lat, lng] = CITY_CENTERS[record.city ?? "tehran"] ?? CITY_CENTERS.tehran;
  return { lat: lat + jitter(record.id, 1), lng: lng + jitter(record.id, 2) };
}
