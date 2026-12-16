import { cookies, headers } from "next/headers";

export type Locale = "ar" | "en";

export async function getLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  const routeLocale = requestHeaders.get("x-site-locale");
  if (routeLocale === "ar" || routeLocale === "en") return routeLocale;

  const jar = await cookies();
  return jar.get("site_locale")?.value === "ar" ? "ar" : "en";
}