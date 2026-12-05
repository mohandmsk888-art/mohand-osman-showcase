"use client";

import { useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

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
}) {
  const en = locale === "en";
  const available = normalizeTshirtColors(colors);
  const [selected, setSelected] = useState(available[0] || "black");
  const color = getTshirtColor(selected) || getTshirtColor("black")!;
  const stroke = selected === "white" || selected === "yellow" || selected === "light-blue" || selected === "pink" ? "#9b9b9b" : "#111827";

  return (
    <div className="w-full">
      <div className="mx-auto flex aspect-[4/5] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-2xl bg-[#f3f1ed] p-4 sm:p-6">
        <svg viewBox="0 0 400 440" role="img" aria-label={en ? `${color.labelEn} T-shirt mockup` : `قالب تيشيرت باللون ${color.label}`} className="h-full w-full drop-shadow-xl">
          <path d="M145 44 L112 57 L42 105 L78 180 L115 158 L115 390 Q200 416 285 390 L285 158 L322 180 L358 105 L288 57 L255 44 Q238 82 200 82 Q162 82 145 44 Z" fill={color.hex} stroke={stroke} strokeOpacity=".22" strokeWidth="3" strokeLinejoin="round" />
          <path d="M145 44 Q160 89 200 89 Q240 89 255 44" fill="none" stroke={stroke} strokeOpacity=".45" strokeWidth="7" />
          <path d="M115 158 L145 178 M285 158 L255 178" fill="none" stroke={stroke} strokeOpacity=".16" strokeWidth="3" />
          {designUrl ? <image href={designUrl} x="137" y="128" width="126" height="154" preserveAspectRatio="xMidYMid meet" /> : null}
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
