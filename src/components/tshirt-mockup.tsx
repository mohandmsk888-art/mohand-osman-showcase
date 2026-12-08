"use client";

import { useState } from "react";
import Image from "next/image";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";
import { TEELOOM_MODELS, type TeeLoomAudience } from "@/lib/teeloom-models";

const MODEL_LABELS = {
  ar: { men: "رجال", women: "نساء", children: "أطفال" },
  en: { men: "Men", women: "Women", children: "Children" },
} as const;

function ModelPreview({
  audience,
  designUrl,
  colorHex,
  en,
}: {
  audience: TeeLoomAudience;
  designUrl?: string | null;
  colorHex: string;
  en: boolean;
}) {
  const model = TEELOOM_MODELS[audience];
  const hasFabricMask = Boolean(model.image && model.mask);

  return (
    <div className="flex min-w-0 flex-col items-center">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#f3f1ed]">
        {model.image ? (
          <>
            <Image
              src={model.image}
              alt={en ? `Plain T-shirt model: ${MODEL_LABELS.en[audience]}` : `عارض تيشيرت سادة: ${MODEL_LABELS.ar[audience]}`}
              fill
              sizes="(max-width: 640px) 100vw, 33vw"
              className="object-cover"
            />
            {hasFabricMask ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundColor: colorHex,
                  opacity: 0.82,
                  mixBlendMode: "multiply",
                  // Masks are grayscale (white = fabric). CSS masks read alpha by default,
                  // which would tint skin and background too, so read luminance instead.
                  maskMode: "luminance",
                  maskImage: `url(${model.mask})`,
                  WebkitMaskImage: `url(${model.mask})`,
                  maskSize: "100% 100%",
                  WebkitMaskSize: "100% 100%",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                }}
              />
            ) : null}
            {designUrl && model.artwork && hasFabricMask ? (
              <img
                src={designUrl}
                alt={en ? "T-shirt design preview" : "معاينة تصميم التيشيرت"}
                loading="lazy"
                className="pointer-events-none absolute object-contain drop-shadow-sm"
                style={{
                  left: model.artwork.left,
                  top: model.artwork.top,
                  width: model.artwork.width,
                  height: model.artwork.height,
                }}
              />
            ) : null}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-5 text-center text-[#77736d]">
            <div className="h-24 w-24 rounded-2xl border border-dashed border-[#b9b4ac] bg-white/60" />
            <p className="text-sm font-semibold">
              {en ? "Realistic model photo is being prepared" : "يجري تجهيز الصورة الفوتوغرافية الواقعية"}
            </p>
            <p className="text-xs leading-5">
              {en ? "This preview will appear after the local photo and fabric mask are ready." : "ستظهر المعاينة بعد تجهيز الصورة المحلية وقناع القماش المطابق."}
            </p>
          </div>
        )}
      </div>
      <p className="mt-2 text-sm font-bold">{MODEL_LABELS[en ? "en" : "ar"][audience]}</p>
    </div>
  );
}

export function TshirtMockup({
  designUrl,
  colors = [],
  locale = "ar",
  showOptions = true,
  audience = "everyone",
  single = false,
  previewAudience,
}: {
  designUrl?: string | null;
  colors?: string[];
  locale?: "ar" | "en";
  showOptions?: boolean;
  audience?: TeeLoomAudience | "everyone";
  /** Catalog cards show one model only; product pages show all three for "everyone". */
  single?: boolean;
  /** Model to show in single mode for an "everyone" product (e.g. the active catalog filter). */
  previewAudience?: TeeLoomAudience;
}) {
  const en = locale === "en";
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState(available[0] || "black");
  const selectedColor = available.includes(selected as (typeof available)[number]) ? selected : available[0] || "black";
  const color = getTshirtColor(selectedColor) || getTshirtColor("black")!;
  const audiences: readonly TeeLoomAudience[] =
    audience !== "everyone" ? [audience] : single ? [previewAudience ?? "men"] : ["men", "women", "children"];
  const canRecolor = audiences.every((item) => Boolean(TEELOOM_MODELS[item].image && TEELOOM_MODELS[item].mask));

  return (
    <div className="w-full">
      <div className={audiences.length === 1 ? "mx-auto max-w-[520px]" : "grid grid-cols-1 gap-4 sm:grid-cols-3"}>
        {audiences.map((item) => (
          <ModelPreview key={item} audience={item} designUrl={designUrl} colorHex={color.hex} en={en} />
        ))}
      </div>
      {showOptions ? (
        <div className="mt-5">
          <p className="mb-3 text-sm font-bold">{en ? "Available colors" : "الألوان المتاحة"}</p>
          {available.length ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                {available.map((id) => {
                  const option = getTshirtColor(id);
                  if (!option) return null;
                  const active = selectedColor === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelected(id)}
                      disabled={!canRecolor}
                      aria-pressed={active}
                      aria-label={en ? option.labelEn : option.label}
                      title={en ? option.labelEn : option.label}
                      className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${active ? "border-[var(--brand)] bg-[var(--surface)] ring-2 ring-[var(--brand)]/20" : "border-[var(--line)] bg-white"}`}
                    >
                      <span className="h-5 w-5 rounded-full border border-black/15" style={{ backgroundColor: option.hex }} />
                      <span>{en ? option.labelEn : option.label}</span>
                    </button>
                  );
                })}
              </div>
              {!canRecolor ? (
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  {en ? "Color switching will be enabled after the matching fabric masks are added." : "سيتم تفعيل تغيير اللون بعد إضافة أقنعة القماش المطابقة للصور."}
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-xs leading-6 text-[var(--muted)]">
              {en ? "No Amazon colors have been selected yet." : "لم يتم تحديد ألوان أمازون لهذا التصميم بعد."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
