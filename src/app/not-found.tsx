import Link from "next/link";
export default function NotFound(){return <main className="container section text-center"><p className="kicker">404 / PAGE NOT FOUND</p><h1 className="title mt-4">هذه الصفحة غير موجودة</h1><p className="mt-4 text-[var(--muted)]">ربما تغير الرابط أو لم تعد الصفحة متاحة.</p><Link href="/" className="btn btn-dark mt-7">العودة للرئيسية</Link></main>}
