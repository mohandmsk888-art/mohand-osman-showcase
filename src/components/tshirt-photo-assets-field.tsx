"use client";
import { ImageUploadField } from "@/components/image-upload-field";
import type { TshirtPhotoAssets } from "@/lib/products";
export function TshirtPhotoAssetsField({ initial, locale = "ar" }: { initial?: TshirtPhotoAssets; locale?: "ar" | "en" }) {
 const en = locale === "en";
 const groups = [{ key: "men", label: en ? "Men" : "رجالي" }, { key: "women", label: en ? "Women" : "نسائي" }, { key: "children", label: en ? "Children" : "أطفال" }] as const;
 return <section className="space-y-4 rounded-xl border border-[var(--line)] p-4"><div><h3 className="font-bold">{en ? "TeeLoom real-photo mockups" : "صور عرض TeeLoom الواقعية"}</h3><p className="mt-1 text-xs leading-6 text-[var(--muted)]">{en ? "Optional: add a front-only shirt photo and a model wearing it for each audience." : "اختياري: أضف صورة أمامية منفردة وصورة لشخص يرتدي التيشيرت لكل فئة."}</p></div>
 {groups.map(group => <div key={group.key} className="rounded-lg bg-[var(--surface)] p-3"><h4 className="mb-3 font-bold">{group.label}</h4><div className="grid gap-4 md:grid-cols-2"><div><p className="mb-1 text-xs font-bold">{en ? "Front-only shirt photo" : "صورة التيشيرت الأمامية المنفردة"}</p><ImageUploadField name={`shirt_${group.key}_front`} initialUrls={initial?.[group.key]?.front || []} locale={locale} multiple={false} hint={en ? "Plain shirt, light background, front view." : "تيشيرت سادة، خلفية فاتحة، منظر أمامي."}/></div><div><p className="mb-1 text-xs font-bold">{en ? "Worn by a model" : "صورة شخص يرتدي التيشيرت"}</p><ImageUploadField name={`shirt_${group.key}_model`} initialUrls={initial?.[group.key]?.model || []} locale={locale} multiple={false} hint={en ? "Front-facing pose with a clear chest area." : "وضعية أمامية مع وضوح مساحة الصدر."}/></div></div></div>)}
 </section>;
}
