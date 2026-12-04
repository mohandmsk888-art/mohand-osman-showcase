"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function LanguageSwitcher({ locale }: { locale: "ar" | "en" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  function changeLanguage() {
    const next = locale === "ar" ? "en" : "ar";
    document.cookie = `site_locale=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    startTransition(() => router.refresh());
  }
  return <button type="button" onClick={changeLanguage} disabled={pending} lang={locale === "ar" ? "en" : "ar"} className="rounded-full border border-[var(--line)] px-3 py-2 text-xs font-bold transition hover:border-[var(--orange)] disabled:opacity-50" aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
    {locale === "ar" ? "English" : "العربية"}
  </button>;
}
