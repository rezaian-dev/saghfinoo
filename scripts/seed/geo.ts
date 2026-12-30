// Map coordinates for sample listings. Records with real coordinates keep them; others sit at
// their city centre with a small deterministic offset, so pins spread out instead of stacking.
import { isIranCoordinate } from "../../src/lib/geo/bbox";

const CITY_CENTERS: Record<string, [number, number]> = {
  "tehran": [35.6892, 51.389],
  "mashhad": [36.2605, 59.6168],
  "isfahan": [32.6546, 51.668],
  "tabriz": [38.08, 46.2919],
  "shiraz": [29.5918, 52.5836],
  "ahvaz": [31.3183, 48.6706],
  "karaj": [35.84, 50.9391],
  "qom": [34.6399, 50.8759],
  "urmia": [37.5527, 45.0761],
  "yazd": [31.8974, 54.3569],
  "رشت": [37.2808, 49.5832],
  "ساری": [36.5633, 53.0601],
  "کرمان": [30.2839, 57.0834],
  "زاهدان": [29.4963, 60.8629],
  "همدان": [34.7989, 48.5146],
  "کاشان": [33.985, 51.41],
  "اراک": [34.0917, 49.6892],
  "قزوین": [36.2797, 50.0041],
  "گرگان": [36.8427, 54.4349],
  "بوشهر": [28.9684, 50.8385],
  "ایلام": [33.6374, 46.4227],
  "بیرجند": [32.8663, 59.2211],
  "سنندج": [35.3145, 46.9986],
  "اردبیل": [38.2498, 48.2933],
  "زنجان": [36.6736, 48.4787],
  "خرم آباد لرستان": [33.4878, 48.3558],
  "یاسوج": [30.6682, 51.5878],
  "ملایر": [34.2974, 48.82],
  "نجف آباد": [32.63, 51.3667],
  "بابل": [36.55, 52.6833],
  "آمل": [36.4697, 52.3567],
  "تنکابن": [36.8111, 50.8639],
  "بندر عباس": [27.1865, 56.2808],
  "کرمانشاه": [34.3142, 47.065],
  "سمنان": [35.5769, 53.3921],
  "شهرکرد": [32.3256, 50.8644],
  "بجنورد": [37.47, 57.33],
  "کیش": [26.5286, 53.9851],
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
