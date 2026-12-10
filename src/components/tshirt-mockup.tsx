"use client";

import { useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

// Real, front-facing blank T-shirt photograph from Unsplash.
// Photo: https://unsplash.com/photos/a-white-t-shirt-hanging-on-a-white-wall-fiA7sq2PdnQ
// The Unsplash page identifies this image as free to use under the Unsplash License.
const SHIRT_PHOTO =
  "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=1200&q=85";

// The color layer follows the garment silhouette rather than tinting the whole photo.
const SHIRT_MASK =
  "polygon(37% 35%, 43% 38%, 47% 40%, 53% 40%, 57% 38%, 63% 35%, 71% 42%, 77% 57%, 69% 63%, 65% 59%, 65% 90%, 35% 90%, 35% 59%, 31% 63%, 23% 57%, 29% 42%)";

export function TshirtMockup({
  designUrl,
  colors = [],
  locale = "ar",
  showOptions = true,
}: {
  designUrl?: string | null;
  colors?: string[];
  locale?: "ar" | "en";
  showOptions?: boolean;
  // Kept for compatibility with existing product records and callers.
  audience?: "men" | "women" | "children" | "everyone";
}) {
  const en = locale === "en";
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState<string | null>(available[0] ?? null);
  const selectedColor = available.includes(selected as (typeof available)[number])
    ? selected
    : available[0] ?? null;
  const color = selectedColor ? getTshirtColor(selectedColor) : null;

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[520px]">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#dededb]">
          <img
            src={SHIRT_PHOTO}
            alt={en ? "Plain front-view T-shirt product photo" : "صورة تيشيرت سادة من الأمام"}
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-contain"
          />

          {color ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: color.hex,
                opacity: 0.94,
                mixBlendMode: "multiply",
                clipPath: SHIRT_MASK,
              }}
            />
          ) : null}

          {designUrl ? (
            <img
              src={designUrl}
              alt={en ? "T-shirt artwork preview" : "معاينة تصميم التيشيرت"}
              loading="lazy"
              className="pointer-events-none absolute object-contain"
              style={{
                top: "48%",
                left: "36%",
                width: "28%",
                height: "31%",
                mixBlendMode: "multiply",
                filter: "drop-shadow(0 1px 1px rgba(0,0,0,.14))",
              }}
            />
          ) : null}
        </div>
      </div>

      {showOptions ? (
        <div className="mx-auto mt-5 max-w-[520px]">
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
                    <span
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: option.hex }}
                    />
                    <span>{en ? option.labelEn : option.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs leading-6 text-[var(--muted)]">
              {en
                ? "No Amazon colors have been selected for this design yet."
                : "لم يتم تحديد ألوان أمازون لهذا التصميم بعد."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
