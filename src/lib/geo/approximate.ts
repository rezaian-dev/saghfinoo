// Privacy: the map never shows the exact spot of a listing. Each listing gets a stable random offset of
// roughly 300–600 m (same offset on every request), so the pin marks the neighbourhood, not the door.
import { createHash } from "node:crypto";

export function approximateLocation(id: number, lat: number, lng: number): { lat: number; lng: number } {
  const digest = createHash("sha256").update(`pin-${id}`).digest();
  const angle = (digest.readUInt32BE(0) / 0xffffffff) * Math.PI * 2;
  const distanceM = 300 + (digest.readUInt32BE(4) / 0xffffffff) * 300;
  const dLat = (distanceM * Math.cos(angle)) / 111_320;
  const dLng = (distanceM * Math.sin(angle)) / (111_320 * Math.cos((lat * Math.PI) / 180));
  return { lat: lat + dLat, lng: lng + dLng };
}
