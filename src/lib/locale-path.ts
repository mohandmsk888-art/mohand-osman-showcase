export type Locale = "ar" | "en";

/** Build a public URL with an explicit language prefix. */
export function localizedPath(path: string, locale: Locale): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `/${locale}`;
  if (normalized === "/ar" || normalized.startsWith("/ar/") || normalized === "/en" || normalized.startsWith("/en/")) return normalized;
  return `/${locale}${normalized}`;
}
