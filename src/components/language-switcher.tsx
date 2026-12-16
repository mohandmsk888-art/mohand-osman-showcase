"use client";

import { useEffect, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function LanguageSwitcher({ locale }: { locale: "ar" | "en" }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const nextLocale = locale === "ar" ? "en" : "ar";
  const segments = pathname.split("/");
  if (segments[1] === "ar" || segments[1] === "en") segments[1] = nextLocale;
  else segments.splice(1, 0, nextLocale);

  const query = searchParams.toString();
  const targetHref = segments.join("/") + (query ? `?${query}` : "");

  // Warm the equivalent page in the other language before the visitor switches.
  useEffect(() => {
    router.prefetch(targetHref);
  }, [router, targetHref]);

  function changeLanguage() {
    document.cookie = `site_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    startTransition(() => router.push(targetHref));
  }

  return (
    <button type="button" onClick={changeLanguage} disabled={pending}
      lang={nextLocale}
      className="rounded-full border border-[var(--line)] px-3 py-2 text-xs font-bold transition hover:border-[var(--orange)] disabled:opacity-50"
      aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
      {locale === "ar" ? "English" : "العربية"}
    </button>
  );
}
