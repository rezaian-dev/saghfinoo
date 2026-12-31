// Escapes user text for a case-insensitive MongoDB regex, so typed characters are matched literally.
export function searchPattern(q: string): RegExp | null {
  const value = q.trim().slice(0, 100);
  return value ? new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
}

// Page number from the URL; anything invalid becomes 1.
export const pageNumber = (raw: string | undefined) => Math.max(1, Math.floor(Number(raw)) || 1);
