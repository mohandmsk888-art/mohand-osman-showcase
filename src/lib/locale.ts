import { cookies, headers } from "next/headers";

export type Locale = "ar" | "en";

/** Build a public URL with an explicit language prefix. */
export function localizedPath(path: string, locale: Locale): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `/${locale}`;
  if (normalized === "/ar" || normalized.startsWith("/ar/") || normalized === "/en" || normalized.startsWith("/en/")) return normalized;
  return `/${locale}${normalized}`;
}

export async function getLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  const routeLocale = requestHeaders.get("x-site-locale");
  if (routeLocale === "ar" || routeLocale === "en") return routeLocale;

  const jar = await cookies();
  return jar.get("site_locale")?.value === "ar" ? "ar" : "en";
}