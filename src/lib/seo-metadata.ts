/**
 * Keep search-result metadata concise and consistently English without
 * changing the full titles or descriptions displayed to visitors.
 */
export function seoTitle(value: string, maxLength = 60): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  const candidate = normalized.slice(0, maxLength + 1);
  const boundary = candidate.lastIndexOf(" ");
  const shortened = boundary >= Math.floor(maxLength * 0.65)
    ? candidate.slice(0, boundary)
    : normalized.slice(0, maxLength);

  return shortened.replace(/[|,:;–—-]+$/g, "").trim();
}

export function seoDescription(
  value: string,
  supplement: string,
  maxLength = 160,
  minLength = 70,
): string {
  let normalized = value.replace(/\s+/g, " ").trim();
  if (!normalized) normalized = supplement.trim();
  else if (normalized.length < minLength && supplement.trim()) {
    normalized = `${normalized}${normalized.endsWith(".") ? "" : "."} ${supplement.trim()}`.trim();
  }
  if (normalized.length <= maxLength) return normalized;

  const candidate = normalized.slice(0, maxLength + 1);
  const boundary = candidate.lastIndexOf(" ");
  const shortened = boundary >= Math.floor(maxLength * 0.75)
    ? candidate.slice(0, boundary)
    : normalized.slice(0, maxLength);

  return shortened.replace(/[\s,;:–—-]+$/g, "").trim();
}
