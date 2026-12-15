import { cookies } from "next/headers";

export type Locale = "ar" | "en";

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  // English is the default public/indexable language; visitors can still switch to Arabic.
  return jar.get("site_locale")?.value === "ar" ? "ar" : "en";
}
