import Link from "next/link";
import ProductCard from "@/components/product-card";
import {listPublishedProducts} from "@/lib/products";
export const dynamic = "force-dynamic";
export const metadata={title:"كتب Mohand Osman",description:"تعرّف على كتب وأعمال Mohand Osman المتاحة عبر أمازون."};
export default async function Books(){const products=await listPublishedProducts("mohand-osman");return <main className="container section"><p className="kicker">MOHAND OSMAN / BOOKS</p><h1 className="title mt-4">كتب وأفكار من رحلتي</h1><p className="mt-5 max-w-2xl leading-8 text-[var(--muted)]">أشارك هنا أعمالي المنشورة، مع نبذة عن كل كتاب ومعلومات تساعدك على اكتشافه.</p>{products.length?<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map(p=><ProductCard key={p.slug} product={p}/>)}</div>:<div className="mt-10 rounded-2xl bg-[#eee2ce] p-8 text-[#1c3451]"><h2 className="text-2xl font-bold">مكتبة Mohand Osman</h2><p className="mt-3">ستظهر الكتب بعد إدخال بياناتها وأغلفتها وروابط أمازون الصحيحة.</p><p className="mt-4 text-sm">لا توجد كتب منشورة حاليًا.</p></div>}<Link href="/" className="btn btn-outline mt-8">العودة للرئيسية</Link></main>}
