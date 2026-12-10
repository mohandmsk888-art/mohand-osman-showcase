"use client";

import { useId, useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

function shade(hex: string, amount: number) {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16));
  return "#" + channels.map((channel) => {
    const target = amount < 0 ? 0 : 255;
    const result = Math.round(channel + (target - channel) * Math.abs(amount));
    return result.toString(16).padStart(2, "0");
  }).join("");
}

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
  const filterId = useId().replace(/:/g, "");
  const clipId = useId().replace(/:/g, "");
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState<string | null>(available[0] ?? null);
  const selectedColor = available.includes(selected as (typeof available)[number])
    ? selected
    : available[0] ?? null;
  const color = selectedColor ? getTshirtColor(selectedColor) : null;
  const fabric = color?.hex ?? "#f4f2ed";
  const dark = shade(fabric, -0.42);
  const light = shade(fabric, 0.34);

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[560px]">
        <div className="relative isolate overflow-hidden rounded-[28px] border border-black/[0.04] bg-[radial-gradient(ellipse_at_50%_35%,#ffffff_0%,#f1f0ed_64%,#e8e6e1_100%)] px-2 py-4 sm:px-5">
          <svg
            viewBox="0 0 600 620"
            role="img"
            aria-label={en ? "Three-dimensional front view of a T-shirt with the selected artwork" : "معاينة ثلاثية الأبعاد لتيشيرت من الأمام مع التصميم المختار"}
            className="relative z-[1] mx-auto block h-auto w-full max-w-[520px] drop-shadow-[0_22px_22px_rgba(26,29,34,0.16)]"
          >
            <defs>
              <linearGradient id={`${filterId}-fabric`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor={dark} />
                <stop offset="0.12" stopColor={fabric} />
                <stop offset="0.42" stopColor={light} />
                <stop offset="0.62" stopColor={fabric} />
                <stop offset="0.88" stopColor={dark} />
                <stop offset="1" stopColor={shade(fabric, -0.55)} />
              </linearGradient>
              <linearGradient id={`${filterId}-vertical`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity=".42" />
                <stop offset=".28" stopColor="#ffffff" stopOpacity=".04" />
                <stop offset=".72" stopColor="#000000" stopOpacity=".025" />
                <stop offset="1" stopColor="#000000" stopOpacity=".18" />
              </linearGradient>
              <linearGradient id={`${filterId}-sleeve`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={light} />
                <stop offset=".52" stopColor={fabric} />
                <stop offset="1" stopColor={dark} />
              </linearGradient>
              <radialGradient id={`${filterId}-collar`} cx=".5" cy=".4" r=".7">
                <stop offset="0" stopColor="#101010" stopOpacity=".48" />
                <stop offset=".72" stopColor="#000000" stopOpacity=".12" />
                <stop offset="1" stopColor="#ffffff" stopOpacity=".18" />
              </radialGradient>
              <filter id={`${filterId}-print`} x="-12%" y="-12%" width="124%" height="124%">
                <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="fabricNoise" />
                <feDisplacementMap in="SourceGraphic" in2="fabricNoise" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <filter id={`${filterId}-soft`} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="10" />
              </filter>
              <clipPath id={clipId}>
                <path d={GARMENT} />
              </clipPath>
            </defs>

            <ellipse cx="300" cy="555" rx="190" ry="22" fill="#343434" opacity=".14" filter={`url(#${filterId}-soft)`} />
            <path d={GARMENT} fill={`url(#${filterId}-fabric)`} stroke={dark} strokeOpacity=".35" strokeWidth="2" />
            <path d={GARMENT} fill={`url(#${filterId}-vertical)`} />
            <g clipPath={`url(#${clipId})`} fill="none" strokeLinecap="round">
              <path d="M177 265 C205 280 235 289 300 290 C365 289 395 280 423 265" stroke="#fff" strokeOpacity=".22" strokeWidth="5" />
              <path d="M178 266 L178 505 Q178 531 207 531 H393 Q422 531 422 505 L422 266" stroke={dark} strokeOpacity=".22" strokeWidth="3" />
              <path d="M191 151 C203 177 207 204 207 240 M409 151 C397 177 393 204 393 240" stroke="#fff" strokeOpacity=".22" strokeWidth="7" />
              <path d="M113 220 L143 270 L174 250 M487 220 L457 270 L426 250" stroke={dark} strokeOpacity=".2" strokeWidth="4" />
              <path d="M218 298 C229 337 228 373 214 412 M382 298 C371 337 372 373 386 412" stroke={dark} strokeOpacity=".16" strokeWidth="10" />
              <path d="M247 464 C270 476 329 476 353 464 M224 505 C264 514 336 514 376 505" stroke="#fff" strokeOpacity=".2" strokeWidth="4" />
              <path d="M188 315 C201 342 202 365 193 391 M412 315 C399 342 398 365 407 391" stroke="#fff" strokeOpacity=".13" strokeWidth="5" />
              <path d="M230 94 C245 124 263 139 300 139 C337 139 355 124 370 94" stroke={dark} strokeOpacity=".58" strokeWidth="12" />
              <path d="M235 96 C250 120 269 132 300 132 C331 132 350 120 365 96" stroke="#fff" strokeOpacity=".38" strokeWidth="4" />
              {designUrl ? (
                <image
                  href={designUrl}
                  x="218"
                  y="214"
                  width="164"
                  height="184"
                  preserveAspectRatio="xMidYMid meet"
                  filter={`url(#${filterId}-print)`}
                  style={{ mixBlendMode: "multiply" }}
                />
              ) : null}
              <path d="M202 286 C220 298 244 304 260 305 M398 286 C380 298 356 304 340 305" stroke="#000" strokeOpacity=".08" strokeWidth="3" />
              <path d="M286 153 C280 177 280 194 285 210 M314 153 C320 177 320 194 315 210" stroke="#000" strokeOpacity=".055" strokeWidth="5" />
            </g>
            <path d="M230 94 C245 121 263 136 300 136 C337 136 355 121 370 94" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
            <path d="M282 145 Q300 157 318 145" fill="none" stroke={dark} strokeOpacity=".24" strokeWidth="2" />
            <path d="M178 501 Q300 517 422 501" fill="none" stroke={dark} strokeOpacity=".28" strokeWidth="3" />
            <path d="M183 506 Q300 522 417 506" fill="none" stroke="#fff" strokeOpacity=".24" strokeWidth="2" />
            <g fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.4">
              <path d="M185 276 L185 497" />
              <path d="M415 276 L415 497" />
              <path d="M101 207 Q112 240 132 268" />
              <path d="M499 207 Q488 240 468 268" />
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
