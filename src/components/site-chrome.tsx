"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { localizedPath } from "@/lib/locale-path";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const locale = pathname.split("/")[1] === "ar" ? "ar" : "en";
  const en = locale === "en";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = en ? "ltr" : "rtl";
  }, [locale, en]);

  return <>
    <header className="border-b border-[var(--line)] bg-white/80 backdrop-blur">
      <div className="container flex min-h-[76px] flex-wrap items-center justify-between gap-4 md:flex-nowrap">
        <div className="flex shrink-0 items-center gap-3"><Link href={localizedPath("/", locale)} className="shrink-0 text-lg font-black tracking-tight">MOHAND <span className="text-[var(--orange)]">OSMAN</span></Link></div>
        <nav aria-label={en ? "Main navigation" : "التنقل الرئيسي"} className="hidden items-center gap-7 md:flex">
          <Link className="nav-link" href={localizedPath("/", locale)}>{en ? "Home" : "الرئيسية"}</Link><Link className="nav-link" href={localizedPath("/tshirts", locale)}>TeeLoom</Link><Link className="nav-link" href={localizedPath("/books", locale)}>{en ? "Books" : "الكتب"}</Link><Link className="nav-link" href={localizedPath("/about", locale)}>{en ? "About" : "عنّي"}</Link><Link className="nav-link" href={localizedPath("/contact", locale)}>{en ? "Contact" : "تواصل"}</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2"><LanguageSwitcher locale={locale}/><Link href={localizedPath("/newsletter", locale)} className="btn btn-dark !px-3 !py-2.5">{en ? "Newsletter" : "النشرة البريدية"}</Link></div>
      </div>
      <nav aria-label={en ? "Mobile navigation" : "التنقل عبر الهاتف"} className="container flex flex-wrap justify-center gap-x-5 gap-y-3 pb-4 text-xs md:hidden"><Link className="nav-link" href={localizedPath("/", locale)}>{en ? "Home" : "الرئيسية"}</Link><Link className="nav-link" href={localizedPath("/tshirts", locale)}>TeeLoom</Link><Link className="nav-link" href={localizedPath("/books", locale)}>{en ? "Books" : "الكتب"}</Link><Link className="nav-link" href={localizedPath("/about", locale)}>{en ? "About" : "عنّي"}</Link><Link className="nav-link" href={localizedPath("/contact", locale)}>{en ? "Contact" : "تواصل"}</Link></nav>
    </header>
    {children}
    <footer className="mt-12 border-t border-[var(--line)] bg-white">
      <div className="container grid gap-8 py-10 md:grid-cols-3">
        <div><div className="font-black">MOHAND OSMAN</div><p className="mt-2 text-sm leading-7 text-[var(--muted)]">{en ? "Two independent brands, one creative journey." : "علامتان مستقلتان، تجمعهما رحلة الإبداع."}</p></div>
        <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm"><Link href={localizedPath("/tshirts", locale)}>TeeLoom</Link><Link href={localizedPath("/books", locale)}>{en ? "Books" : "الكتب"}</Link><Link href={localizedPath("/amazon-books", locale)}>Amazon Books</Link><Link href={localizedPath("/amazon-products", locale)}>Amazon Products</Link><Link href={localizedPath("/about", locale)}>{en ? "About" : "عنّي"}</Link><Link href={localizedPath("/contact", locale)}>{en ? "Contact" : "تواصل"}</Link></div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--muted)]"><Link href={localizedPath("/legal/privacy", locale)}>{en ? "Privacy" : "الخصوصية"}</Link><Link href={localizedPath("/legal/terms", locale)}>{en ? "Terms" : "الشروط"}</Link><Link href={localizedPath("/legal/amazon-disclaimer", locale)}>{en ? "Amazon Disclaimer" : "إخلاء مسؤولية أمازون"}</Link></div>
      </div>
      <div className="container border-t border-[var(--line)] py-5"><p className="text-xs text-[var(--muted)]">{en ? "Both brands are owned and operated by Mohand Osman. This independent website is not affiliated with or endorsed by Amazon." : "العلامتان مملوكتان وإدارتهما بواسطة Mohand Osman. الموقع مستقل ولا يتبع أمازون أو يمثله."}</p></div>
    </footer>
  </>;
}
