"use client";

import { useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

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
  const color = getTshirtColor(selected) || getTshirtColor("black")!;
  const stroke = selected === "white" || selected === "yellow" || selected === "light-blue" || selected === "pink" ? "#777777" : "#111111";
  const isKids = audience === "children";
  const isWomen = audience === "women";
  const shirtTransform = isKids ? "translate(36 35) scale(.82 .84)" : isWomen ? "translate(14 8) scale(.93 1)" : "";

  return (
    <div className="w-full">
      <div className="mx-auto flex aspect-[4/5] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-2xl bg-[#f3f1ed] p-4 sm:p-6">
        <svg viewBox="0 0 400 440" role="img" aria-label={en ? `${color.labelEn} ${isKids ? "kids" : isWomen ? "women's" : "unisex"} crew-neck T-shirt preview` : `معاينة تيشيرت برقبة دائرية باللون ${color.label}`} className="h-full w-full drop-shadow-xl">
          <defs>
            <linearGradient id="shirtBodyShade" x1="0" y1="0" x2="1" y2=".15"><stop offset="0" stopColor="#000" stopOpacity=".16"/><stop offset=".22" stopColor="#fff" stopOpacity=".13"/><stop offset=".55" stopColor="#fff" stopOpacity=".02"/><stop offset="1" stopColor="#000" stopOpacity=".2"/></linearGradient>
            <linearGradient id="shirtSleeveShade" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#000" stopOpacity=".14"/><stop offset=".5" stopColor="#fff" stopOpacity=".1"/><stop offset="1" stopColor="#000" stopOpacity=".18"/></linearGradient>
            <clipPath id="shirtClip"><path d="M145 42 L111 55 L39 101 Q30 106 35 117 L68 185 Q72 194 82 189 L111 173 L111 389 Q200 411 289 389 L289 173 L318 189 Q328 194 332 185 L365 117 Q370 106 361 101 L289 55 L255 42 Q240 88 200 88 Q160 88 145 42Z"/></clipPath>
          </defs>
          <g transform={shirtTransform}>
            <path d="M145 42 L111 55 L39 101 Q30 106 35 117 L68 185 Q72 194 82 189 L111 173 L111 389 Q200 411 289 389 L289 173 L318 189 Q328 194 332 185 L365 117 Q370 106 361 101 L289 55 L255 42 Q240 88 200 88 Q160 88 145 42Z" fill={color.hex} stroke={stroke} strokeOpacity=".28" strokeWidth="2.5" strokeLinejoin="round"/>
            <g clipPath="url(#shirtClip)">
              <rect x="25" y="35" width="350" height="380" fill="url(#shirtBodyShade)"/>
              <path d="M110 58 Q124 125 116 385 M290 58 Q276 125 284 385" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="5"/>
              <path d="M42 111 L77 180 L112 158 M358 111 L323 180 L288 158" fill="none" stroke="url(#shirtSleeveShade)" strokeWidth="18" opacity=".6"/>
              <path d="M112 174 L112 385 M288 174 L288 385" fill="none" stroke={stroke} strokeOpacity=".18" strokeWidth="1.5" strokeDasharray="2 3"/>
              <path d="M117 386 Q200 403 283 386" fill="none" stroke={stroke} strokeOpacity=".2" strokeWidth="2"/>
              <path d="M43 117 L73 178 M357 117 L327 178" fill="none" stroke={stroke} strokeOpacity=".22" strokeWidth="2"/>
              {designUrl ? <image href={designUrl} x="137" y="133" width="126" height="150" preserveAspectRatio="xMidYMid meet"/> : null}
            </g>
            <path d="M145 43 Q158 92 200 92 Q242 92 255 43" fill="none" stroke={stroke} strokeOpacity=".32" strokeWidth="12"/>
            <path d="M151 46 Q164 84 200 84 Q236 84 249 46" fill="none" stroke={color.hex} strokeWidth="8"/>
            <path d="M153 47 Q166 78 200 78 Q234 78 247 47" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5"/>
            <path d="M114 59 Q126 79 145 87 M286 59 Q274 79 255 87" fill="none" stroke={stroke} strokeOpacity=".18" strokeWidth="1.5"/>
          </g>
        </svg>
      </div>
      {showOptions ? (
        <div className="mt-5">
          <p className="mb-3 text-sm font-bold">{en ? "Available colors" : "الألوان المتاحة"}</p>
          {available.length ? (
            <div className="flex flex-wrap items-center gap-3">
              {available.map((id) => {
                const option = getTshirtColor(id);
                if (!option) return null;
                const active = selected === id;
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
