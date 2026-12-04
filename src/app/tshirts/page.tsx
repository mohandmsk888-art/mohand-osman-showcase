import Link from "next/link";
import ProductCard from "@/components/product-card";
import {listPublishedProducts} from "@/lib/products";
export const dynamic = "force-dynamic";
export const metadata={title:"تيشيرتات TeeLoom",description:"اكتشف تصاميم TeeLoom العصرية. المنتجات متاحة عبر أمازون."};
export default async function Shirts(){const products=await listPublishedProducts("teeloom");return <main className="container section"><p className="kicker">TEELOOM / STREETWEAR</p><h1 className="title mt-4">ارتدِ أسلوبك</h1><p className="mt-5 max-w-2xl leading-8 text-[var(--muted)]">علامة للتيشيرتات والتصاميم العصرية، تجمع بين البساطة والجرأة والتعبير الشخصي.</p>{products.length?<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map(p=><ProductCard key={p.slug} product={p}/>)}</div>:<div className="mt-10 rounded-2xl bg-[#202020] p-8 text-white"><h2 className="text-2xl font-bold text-[#f28b32]">مجموعة TeeLoom</h2><p className="mt-3 text-white/70">سيتم عرض التصاميم المنشورة والموثقة هنا.</p><p className="mt-4 text-sm">لا توجد منتجات منشورة حاليًا.</p></div>}<Link href="/" className="btn btn-outline mt-8">العودة للرئيسية</Link></main>}
