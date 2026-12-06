"use client";

import { useId, useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";

function ModelPreview({ audience, designUrl, colorHex, stroke, en }: {
  audience: "men" | "women" | "children";
  designUrl?: string | null;
  colorHex: string;
  stroke: string;
  en: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `shirtClip-${uid}`;
  const shadeId = `shirtShade-${uid}`;
  const kids = audience === "children";
  const women = audience === "women";
  const shirtPath = kids
    ? "M155 165 L132 173 L83 206 Q75 212 80 223 L99 271 Q103 280 112 275 L130 261 L130 435 Q200 454 270 435 L270 261 L288 275 Q297 280 301 271 L320 223 Q325 212 317 206 L268 173 L245 165 Q235 198 200 198 Q165 198 155 165Z"
    : women
      ? "M151 145 L125 157 L57 198 Q47 204 52 216 L78 278 Q82 289 93 283 L119 266 L119 471 Q200 492 281 471 L281 266 L307 283 Q318 289 322 278 L348 216 Q353 204 343 198 L275 157 L249 145 Q238 188 200 188 Q162 188 151 145Z"
      : "M145 140 L111 152 L39 198 Q30 204 35 215 L68 282 Q73 292 83 286 L111 270 L111 474 Q200 495 289 474 L289 270 L317 286 Q327 292 332 282 L365 215 Q370 204 361 198 L289 152 L255 140 Q242 188 200 188 Q158 188 145 140Z";
  const artwork = kids ? { x: 164, y: 244, width: 72, height: 96 } : women ? { x: 145, y: 237, width: 110, height: 135 } : { x: 143, y: 235, width: 114, height: 140 };
  const skin = "#c98f70";
  const hair = kids ? "#49352d" : women ? "#30251f" : "#352820";
  const pants = kids ? "#66809a" : "#34465a";
  return (
    <div className="flex min-w-0 flex-col items-center">
      <div className="w-full overflow-hidden rounded-2xl bg-[#f3f1ed] p-2 sm:p-3">
        <svg viewBox="0 0 400 560" role="img" aria-label={en ? `${audience} model wearing TeeLoom shirt` : `نموذج ${audience === "men" ? "رجالي" : audience === "women" ? "نسائي" : "أطفال"} يرتدي تيشيرت TeeLoom`} className="h-auto w-full drop-shadow-sm">
          <defs>
            <clipPath id={clipId}><path d={shirtPath}/></clipPath>
            <linearGradient id={shadeId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#000" stopOpacity=".16"/>
              <stop offset=".28" stopColor="#fff" stopOpacity=".12"/>
              <stop offset=".7" stopColor="#fff" stopOpacity=".02"/>
              <stop offset="1" stopColor="#000" stopOpacity=".16"/>
            </linearGradient>
          </defs>
          {/* Model body, behind the shirt */}
          <path d={kids ? "M155 444 L245 444 L260 548 L218 548 L200 485 L182 548 L140 548Z" : "M125 475 L275 475 L292 558 L224 558 L200 505 L176 558 L108 558Z"} fill={pants}/>
          <path d={kids ? "M145 548 L184 548 L181 558 L132 558Z M216 548 L255 548 L268 558 L219 558Z" : "M108 552 L178 552 L176 560 L100 560Z M222 552 L292 552 L300 560 L224 560Z"} fill="#252a31"/>
          <path d="M88 205 Q62 224 72 285 L93 345 Q100 359 113 349 L128 329 L123 270 L112 220Z M312 205 Q338 224 328 285 L307 345 Q300 359 287 349 L272 329 L277 270 L288 220Z" fill={skin}/>
          <path d="M164 105 L236 105 L238 169 Q200 190 162 169Z" fill={skin}/>
          <ellipse cx="200" cy={kids ? "77" : "72"} rx={kids ? "48" : "53"} ry={kids ? "60" : "66"} fill={skin}/>
          <path d={kids ? "M153 76 Q151 19 202 20 Q250 22 248 76 L239 58 Q222 39 198 42 Q173 43 158 63Z" : women ? "M147 93 Q128 16 197 10 Q271 10 255 108 L246 151 L229 126 L239 68 Q205 34 166 63 L163 137 L149 151Z" : "M148 66 Q147 8 201 8 Q257 8 252 68 L238 49 Q207 31 164 51Z"} fill={hair}/>
          {women ? <path d="M151 75 Q133 115 150 185 L168 193 L164 115 M249 75 Q267 115 250 185 L232 193 L236 115" fill={hair}/> : null}
          <path d="M184 83 Q190 87 196 83 M204 83 Q210 87 216 83" fill="none" stroke="#49352d" strokeWidth="3" strokeLinecap="round"/>
          <path d="M190 111 Q200 118 210 111" fill="none" stroke="#8d5548" strokeWidth="3" strokeLinecap="round"/>
          <path d="M177 98 Q200 104 223 98" fill="none" stroke="#b87962" strokeWidth="1.5" opacity=".5"/>
          {/* Shirt with the uploaded artwork composited on its chest */}
          <path d={shirtPath} fill={colorHex} stroke={stroke} strokeOpacity=".35" strokeWidth="2.5" strokeLinejoin="round"/>
          <g clipPath={`url(#${clipId})`}>
            <rect x="25" y="135" width="350" height="370" fill={`url(#${shadeId})`}/>
            <path d={kids ? "M130 180 Q141 250 137 435 M270 180 Q259 250 263 435" : women ? "M119 160 Q132 260 125 470 M281 160 Q268 260 275 470" : "M111 155 Q126 255 116 474 M289 155 Q274 255 284 474"} fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="5"/>
            {designUrl ? <image href={designUrl} {...artwork} preserveAspectRatio="xMidYMid meet"/> : null}
          </g>
          <path d={kids ? "M155 166 Q166 198 200 198 Q234 198 245 166" : women ? "M151 146 Q164 191 200 191 Q236 191 249 146" : "M145 141 Q158 192 200 192 Q242 192 255 141"} fill="none" stroke={stroke} strokeOpacity=".35" strokeWidth="12" strokeLinecap="round"/>
          <path d={kids ? "M161 169 Q173 191 200 191 Q227 191 239 169" : women ? "M158 149 Q170 183 200 183 Q230 183 242 149" : "M152 145 Q165 184 200 184 Q235 184 248 145"} fill="none" stroke={colorHex} strokeWidth="8" strokeLinecap="round"/>
        </svg>
      </div>
      <p className="mt-2 text-sm font-bold">{en ? (kids ? "Children" : women ? "Women" : "Men") : (kids ? "أطفال" : women ? "نساء" : "رجال")}</p>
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
  const stroke = ["white", "yellow", "light-blue", "pink"].includes(selectedColor) ? "#777777" : "#111111";
  const audiences = audience === "everyone" ? ["men", "women", "children"] as const : [audience] as const;
  return (
    <div className="w-full">
      <div className={audiences.length === 1 ? "mx-auto max-w-[520px]" : "grid grid-cols-1 gap-4 sm:grid-cols-3"}>
        {audiences.map((item) => <ModelPreview key={item} audience={item} designUrl={designUrl} colorHex={color.hex} stroke={stroke} en={en}/>)}
      </div>
      {showOptions ? <div className="mt-5">
        <p className="mb-3 text-sm font-bold">{en ? "Available colors" : "الألوان المتاحة"}</p>
        {available.length ? <div className="flex flex-wrap items-center gap-3">
          {available.map((id) => {
            const option = getTshirtColor(id);
            if (!option) return null;
            const active = selectedColor === id;
            return <button key={id} type="button" onClick={() => setSelected(id)} aria-pressed={active} aria-label={en ? option.labelEn : option.label} title={en ? option.labelEn : option.label} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${active ? "border-[var(--brand)] bg-[var(--surface)] ring-2 ring-[var(--brand)]/20" : "border-[var(--line)] bg-white"}`}>
              <span className="h-5 w-5 rounded-full border border-black/15" style={{ backgroundColor: option.hex }}/>
              <span>{en ? option.labelEn : option.label}</span>
            </button>;
          })}
        </div> : <p className="text-xs leading-6 text-[var(--muted)]">{en ? "No Amazon colors have been selected yet." : "لم يتم تحديد ألوان أمازون لهذا التصميم بعد."}</p>}
      </div> : null}
    </div>
  );
}
