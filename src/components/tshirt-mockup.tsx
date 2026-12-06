"use client";

import { useId, useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

export function TshirtMockup({
  designUrl,
  colors = [],
  locale = "ar",
  showOptions = true,
  audience = "everyone",
  photoUrl,
}: {
  designUrl?: string | null;
  colors?: string[];
  locale?: "ar" | "en";
  showOptions?: boolean;
  audience?: "men" | "women" | "children" | "everyone";
  photoUrl?: string;
}) {
  const en = locale === "en";
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState(available[0] || "black");
  const selectedColor = available.includes(selected as (typeof available)[number]) ? selected : available[0] || "black";
  const color = getTshirtColor(selectedColor) || getTshirtColor("black")!;
  const stroke = ["white", "yellow", "light-blue", "pink"].includes(selectedColor) ? "#777777" : "#111111";
  const isKids = audience === "children";
  const isWomen = audience === "women";
  const rawId = useId().replace(/:/g, "");
  const clipId = `shirtClip-${rawId}`;
  const bodyShadeId = `shirtBodyShade-${rawId}`;
  const sleeveShadeId = `shirtSleeveShade-${rawId}`;

  // Distinct garment silhouettes: regular adult fit, gently shaped women's fit,
  // and a genuinely smaller children's cut (not merely a changed label).
  const shirtPath = isKids
    ? "M155 78 L132 86 L83 119 Q75 125 80 136 L99 184 Q103 193 112 188 L130 174 L130 350 Q200 369 270 350 L270 174 L288 188 Q297 193 301 184 L320 136 Q325 125 317 119 L268 86 L245 78 Q235 111 200 111 Q165 111 155 78Z"
    : isWomen
      ? "M151 48 L125 60 L57 101 Q47 107 52 119 L78 181 Q82 192 93 186 L119 169 L119 386 Q200 407 281 386 L281 169 L307 186 Q318 192 322 181 L348 119 Q353 107 343 101 L275 60 L249 48 Q238 91 200 91 Q162 91 151 48Z"
      : "M145 43 L111 55 L39 101 Q30 107 35 118 L68 185 Q73 195 83 189 L111 173 L111 389 Q200 410 289 389 L289 173 L317 189 Q327 195 332 185 L365 118 Q370 107 361 101 L289 55 L255 43 Q242 91 200 91 Q158 91 145 43Z";

  const collarOuter = isKids
    ? "M155 79 Q166 111 200 111 Q234 111 245 79"
    : isWomen
      ? "M151 49 Q164 94 200 94 Q236 94 249 49"
      : "M145 44 Q158 95 200 95 Q242 95 255 44";
  const collarInner = isKids
    ? "M161 82 Q173 104 200 104 Q227 104 239 82"
    : isWomen
      ? "M158 52 Q170 86 200 86 Q230 86 242 52"
      : "M152 48 Q165 87 200 87 Q235 87 248 48";
  const artwork = isKids
    ? { x: 164, y: 157, width: 72, height: 96 }
    : isWomen
      ? { x: 145, y: 139, width: 110, height: 135 }
      : { x: 143, y: 137, width: 114, height: 140 };

  return (
    <div className="w-full">
      <div className="mx-auto flex aspect-[4/5] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-2xl bg-[#f3f1ed] p-4 sm:p-6">
        {photoUrl ? (
          <div className="relative flex h-full w-full items-center justify-center">
            <img src={photoUrl} alt={en ? "TeeLoom T-shirt worn by a model" : "تيشيرت TeeLoom على شخص يرتديه"} className="h-full w-full object-contain" />
            {designUrl ? <img src={designUrl} alt={en ? "T-shirt artwork preview" : "معاينة تصميم التيشيرت"} className="pointer-events-none absolute left-1/2 top-[37%] h-[25%] w-[24%] -translate-x-1/2 object-contain" /> : null}
          </div>
        ) : (
        <svg viewBox="0 0 400 440" role="img" aria-label={en ? "T-shirt mockup" : "معاينة التيشيرت"} className="h-full w-full drop-shadow-xl">
          <defs>
            <linearGradient id={bodyShadeId} x1="0" y1="0" x2="1" y2=".12">
              <stop offset="0" stopColor="#000" stopOpacity=".19" />
              <stop offset=".2" stopColor="#fff" stopOpacity=".15" />
              <stop offset=".48" stopColor="#fff" stopOpacity=".035" />
              <stop offset=".78" stopColor="#000" stopOpacity=".025" />
              <stop offset="1" stopColor="#000" stopOpacity=".2" />
            </linearGradient>
            <linearGradient id={sleeveShadeId} x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#000" stopOpacity=".18" />
              <stop offset=".48" stopColor="#fff" stopOpacity=".12" />
              <stop offset="1" stopColor="#000" stopOpacity=".2" />
            </linearGradient>
            <clipPath id={clipId}><path d={shirtPath} /></clipPath>
          </defs>

          <path d={shirtPath} fill={color.hex} stroke={stroke} strokeOpacity=".3" strokeWidth="2.2" strokeLinejoin="round" />
          <g clipPath={`url(#${clipId})`}>
            <rect x="25" y="35" width="350" height="380" fill={`url(#${bodyShadeId})`} />
            <path d={isKids ? "M130 91 Q141 160 137 350 M270 91 Q259 160 263 350" : isWomen ? "M119 65 Q132 160 125 385 M281 65 Q268 160 275 385" : "M111 58 Q126 155 116 389 M289 58 Q274 155 284 389"} fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="5" />
            <path d={isKids ? "M84 126 L106 183 L130 165 M316 126 L294 183 L270 165" : isWomen ? "M55 111 L86 181 L119 158 M345 111 L314 181 L281 158" : "M39 111 L76 183 L111 158 M361 111 L324 183 L289 158"} fill="none" stroke={`url(#${sleeveShadeId})`} strokeWidth="17" opacity=".7" />
            <path d={isKids ? "M131 175 L131 349 M269 175 L269 349" : isWomen ? "M120 171 L120 382 M280 171 L280 382" : "M112 174 L112 385 M288 174 L288 385"} fill="none" stroke={stroke} strokeOpacity=".17" strokeWidth="1.5" />
            <path d={isKids ? "M133 350 Q200 365 267 350" : isWomen ? "M120 384 Q200 401 280 384" : "M112 387 Q200 404 288 387"} fill="none" stroke={stroke} strokeOpacity=".28" strokeWidth="2.2" />
            <path d={isKids ? "M85 136 L104 181 M315 136 L296 181" : isWomen ? "M54 119 L81 180 M346 119 L319 180" : "M39 118 L71 180 M361 118 L329 180"} fill="none" stroke={stroke} strokeOpacity=".25" strokeWidth="2" />
            <path d={isKids ? "M133 177 L133 346 M267 177 L267 346" : isWomen ? "M122 174 L122 379 M278 174 L278 379" : "M114 177 L114 382 M286 177 L286 382"} fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth="1" />
            {designUrl ? <image href={designUrl} {...artwork} preserveAspectRatio="xMidYMid meet" /> : null}
          </g>

          <path d={collarOuter} fill="none" stroke={stroke} strokeOpacity=".35" strokeWidth={isKids ? "10" : "12"} strokeLinecap="round" />
          <path d={collarInner} fill="none" stroke={color.hex} strokeWidth={isKids ? "7" : "8"} strokeLinecap="round" />
          <path d={collarInner} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="1.4" />
          <path d={isKids ? "M132 87 Q143 103 155 108 M268 87 Q257 103 245 108" : isWomen ? "M126 63 Q137 81 151 88 M274 63 Q263 81 249 88" : "M114 59 Q127 80 145 88 M286 59 Q273 80 255 88"} fill="none" stroke={stroke} strokeOpacity=".2" strokeWidth="1.6" />
          <path d={isKids ? "M133 344 Q200 359 267 344" : isWomen ? "M121 378 Q200 395 279 378" : "M113 381 Q200 398 287 381"} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="1.2" />
        </svg>
        )}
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
                  <button key={id} type="button" onClick={() => setSelected(id)} aria-pressed={active} aria-label={en ? option.labelEn : option.label} title={en ? option.labelEn : option.label} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${active ? "border-[var(--brand)] bg-[var(--surface)] ring-2 ring-[var(--brand)]/20" : "border-[var(--line)] bg-white"}`}>
                    <span className="h-5 w-5 rounded-full border border-black/15" style={{ backgroundColor: option.hex }} />
                    <span>{en ? option.labelEn : option.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs leading-6 text-[var(--muted)]">{en ? "No Amazon colors have been selected yet." : "لم يتم تحديد ألوان أمازون لهذا التصميم بعد."}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
