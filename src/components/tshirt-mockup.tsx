"use client";

import { useId, useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

const GARMENT = "M230 94 C207 95 185 111 163 128 L93 181 C79 191 74 209 83 224 L111 273 C118 286 132 291 145 284 L177 265 L177 505 C177 522 190 534 207 534 H393 C410 534 423 522 423 505 V265 L455 284 C468 291 482 286 489 273 L517 224 C526 209 521 191 507 181 L437 128 C415 111 393 95 370 94 C355 121 337 136 300 136 C263 136 245 121 230 94 Z";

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
  audience?: "men" | "women" | "children" | "everyone";
}) {
  const en = locale === "en";
  const clipId = useId().replace(/:/g, "");
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState<string | null>(available[0] ?? null);
  const selectedColor = available.includes(selected as (typeof available)[number])
    ? selected
    : available[0] ?? null;
  const color = selectedColor ? getTshirtColor(selectedColor) : null;
  const fabric = color?.hex ?? "#f4f2ed";

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[560px]">
        <div className="relative isolate overflow-hidden rounded-[28px] border border-black/[0.04] bg-[radial-gradient(ellipse_at_50%_35%,#ffffff_0%,#f1f0ed_64%,#e8e6e1_100%)] px-2 py-4 sm:px-5">
          <svg
            viewBox="0 0 600 620"
            role="img"
            aria-label={en ? "Plain solid-color front view of a T-shirt with the selected artwork" : "معاينة تيشيرت سادة بلون موحد من الأمام مع التصميم المختار"}
            className="relative z-[1] mx-auto block h-auto w-full max-w-[520px] drop-shadow-[0_22px_22px_rgba(26,29,34,0.16)]"
          >
            <defs>
              <clipPath id={clipId}>
                <path d={GARMENT} />
              </clipPath>
            </defs>

            <ellipse cx="300" cy="555" rx="190" ry="18" fill="#343434" opacity=".10" />
            <path d={GARMENT} fill={fabric} />
            {/* A clean neck opening, without visible ribbing or stitch lines. */}
            <path d="M230 94 C245 121 263 136 300 136 C337 136 355 121 370 94 C354 125 337 145 300 145 C263 145 246 125 230 94 Z" fill="#dedbd5" opacity=".0" />
            <g clipPath={`url(#${clipId})`}>
              {designUrl ? (
                <image
                  href={designUrl}
                  x="218"
                  y="214"
                  width="164"
                  height="184"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ mixBlendMode: "multiply" }}
                />
              ) : null}
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-0 text-center text-[10px] font-semibold tracking-[0.22em] text-black/25">
            TEELOOM · PRODUCT PREVIEW
          </div>
        </div>
      </div>

      {showOptions ? (
        <div className="mx-auto mt-5 max-w-[560px]">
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
              {en ? "No Amazon colors have been selected for this design yet." : "لم يتم تحديد ألوان أمازون لهذا التصميم بعد."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
