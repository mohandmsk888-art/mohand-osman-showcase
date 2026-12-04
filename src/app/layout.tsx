import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
export const metadata: Metadata = {
  title: { default: "Mohand Osman | عالم من التصاميم والكلمات", template: "%s | Mohand Osman" },
  description: "اكتشف تصاميم TeeLoom وكتب Mohand Osman. واجهة عرض مستقلة توجهك إلى صفحات المنتجات على أمازون.",
  metadataBase: new URL("https://example.com"),
  openGraph: { type: "website", locale: "ar_AR", title: "Mohand Osman", description: "عالم من التصاميم والكلمات" },
  robots: { index: true, follow: true }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="ar" dir="rtl"><body>
  <header className="border-b border-[var(--line)] bg-white/80 backdrop-blur">
   <div className="container flex min-h-[76px] items-center justify-between gap-5">
    <Link href="/" className="text-lg font-black tracking-tight">MOHAND <span className="text-[var(--orange)]">OSMAN</span></Link>
    <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-7 md:flex">
     <Link className="nav-link" href="/">الرئيسية</Link><Link className="nav-link" href="/tshirts">TeeLoom</Link><Link className="nav-link" href="/books">الكتب</Link><Link className="nav-link" href="/about">عنّي</Link><Link className="nav-link" href="/contact">تواصل</Link>
    </nav>
    <Link href="/newsletter" className="btn btn-dark !px-4 !py-2.5">النشرة البريدية</Link>
   </div>
  </header>
  {children}
  <footer className="mt-12 border-t border-[var(--line)] bg-white">
   <div className="container grid gap-8 py-10 md:grid-cols-3">
    <div><div className="font-black">MOHAND OSMAN</div><p className="mt-2 text-sm leading-7 text-[var(--muted)]">علامتان مستقلتان، تجمعهما رحلة الإبداع.</p></div>
    <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm"><Link href="/tshirts">TeeLoom</Link><Link href="/books">الكتب</Link><Link href="/about">عنّي</Link><Link href="/contact">تواصل</Link></div>
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--muted)]"><Link href="/legal/privacy">الخصوصية</Link><Link href="/legal/terms">الشروط</Link><Link href="/legal/amazon-disclaimer">إخلاء مسؤولية أمازون</Link></div>
   </div>
   <div className="container border-t border-[var(--line)] py-5 text-xs text-[var(--muted)]">العلامتان مملوكتان وإدارتهما بواسطة Mohand Osman. الموقع مستقل ولا يتبع أمازون أو يمثله.</div>
  </footer>
 </body></html>
}
