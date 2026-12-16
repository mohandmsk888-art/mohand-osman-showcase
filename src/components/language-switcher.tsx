"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export function LanguageSwitcher({ locale }: { locale: "ar" | "en" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function changeLanguage() {
    const next = locale === "ar" ? "en" : "ar";
    const segments = pathname.split("/");
    if (segments[1] === "ar" || segments[1] === "en") segments[1] = next;
    else segments.splice(1, 0, next);
    const query = searchParams.toString();
    document.cookie = `site_locale=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    startTransition(() => router.push(segments.join("/") + (query ? `?${query}` : "")));
  }

  return (
    <button type="button" onClick={changeLanguage} disabled={pending}
      lang={locale === "ar" ? "en" : "ar"}
      className="rounded-full border border-[var(--line)] px-3 py-2 text-xs font-bold transition hover:border-[var(--orange)] disabled:opacity-50"
      aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
      {locale === "ar" ? "English" : "العربية"}
    </button>
  );
}