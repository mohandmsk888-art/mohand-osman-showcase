"use client";

import { useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

const MODEL_PHOTOS = {
  men: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85",
  women: "https://images.unsplash.com/photo-1789110520587-73ddefb5941d?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=85&w=1200",
  children: "https://images.unsplash.com/photo-1552873816-636e43209957?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=85&w=1200",
} as const;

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
  audience: "men" | "women" | "children";
  designUrl?: string | null;
  colorHex: string;
  en: boolean;
}) {
  const isChild = audience === "children";
  const isWoman = audience === "women";

  // Each photo is framed independently so the shirt remains the visual focus.
  const photoPosition = isChild ? "50% 58%" : isWoman ? "50% 62%" : "50% 72%";
  const photoScale = isChild ? "scale(1.36)" : isWoman ? "scale(1.28)" : "scale(1.22)";
  const artwork = isChild
    ? { top: "39%", left: "31%", width: "38%", height: "27%" }
    : isWoman
      ? { top: "38%", left: "29%", width: "42%", height: "29%" }
      : { top: "37%", left: "29%", width: "42%", height: "30%" };

  return (
    <div className="flex min-w-0 flex-col items-center">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#f3f1ed]">
        <img
          src={MODEL_PHOTOS[audience]}
          alt={en ? `Plain T-shirt model: ${MODEL_LABELS.en[audience]}` : `عارض تيشيرت سادة: ${MODEL_LABELS.ar[audience]}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: photoPosition, transform: photoScale, transformOrigin: "center 62%" }}
        />
        {/* A subtle shirt-shaped tint lets the selected Amazon color read on the blank white tee. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
          style={{
            backgroundColor: colorHex,
            clipPath: "polygon(28% 29%, 39% 25%, 44% 29%, 56% 29%, 61% 25%, 72% 29%, 91% 42%, 84% 59%, 74% 54%, 74% 82%, 26% 82%, 26% 54%, 16% 59%, 9% 42%)",
          }}
        />
        {designUrl ? (
          <img
            src={designUrl}
            alt={en ? "T-shirt design preview" : "معاينة تصميم التيشيرت"}
            loading="lazy"
            className="pointer-events-none absolute object-contain"
            style={{ ...artwork, mixBlendMode: "multiply", filter: "drop-shadow(0 1px 1px rgba(0,0,0,.12))" }}
          />
        ) : null}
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
}: {
  designUrl?: string | null;
  colors?: string[];
  locale?: "ar" | "en";
  showOptions?: boolean;
  audience?: "men" | "women" | "children" | "everyone";
}) {
  const en = locale === "en";
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState(available[0] || "black");
  const selectedColor = available.includes(selected as (typeof available)[number]) ? selected : available[0] || "black";
  const color = getTshirtColor(selectedColor) || getTshirtColor("black")!;
  const audiences = audience === "everyone" ? ["men", "women", "children"] as const : [audience] as const;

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
                    aria-pressed={active}
                    aria-label={en ? option.labelEn : option.label}
                    title={en ? option.labelEn : option.label}
                    className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${active ? "border-[var(--brand)] bg-[var(--surface)] ring-2 ring-[var(--brand)]/20" : "border-[var(--line)] bg-white"}`}
                  >
                    <span className="h-5 w-5 rounded-full border border-black/15" style={{ backgroundColor: option.hex }} />
                    <span>{en ? option.labelEn : option.label}</span>
                  </button>
                );
              })}
            </div>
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
