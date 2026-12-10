"use client";

import { useEffect, useRef, useState } from "react";
import { getTshirtColor, normalizeTshirtColors } from "@/lib/tshirt-colors";
import { TEELOOM_MODELS, type TeeLoomAudience } from "@/lib/teeloom-models";
import {
  composeDesign,
  hexToRgb,
  prepareModel,
  printBox,
  renderShirt,
  shadeBoxToGray,
  type ChestZone,
  type PreparedModel,
  type PrintBox,
} from "@/lib/teeloom-render";

const MODEL_LABELS = {
  ar: { men: "رجال", women: "نساء", children: "أطفال" },
  en: { men: "Men", women: "Women", children: "Children" },
} as const;

function loadImage(src: string, anonymous: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (anonymous) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image failed to load: ${src}`));
    img.src = src;
  });
}

function readPixels(source: CanvasImageSource, width: number, height: number): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D is not available");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

const preparedModels = new Map<string, Promise<PreparedModel>>();

/** Loads the local photo and mask once per audience and size. Rejects if they do not match. */
function getPreparedModel(audience: TeeLoomAudience, width: number): Promise<PreparedModel> {
  const key = `${audience}:${width}`;
  const cached = preparedModels.get(key);
  if (cached) return cached;
  const asset = TEELOOM_MODELS[audience];
  const height = (width * 5) / 4;
  const promise = (async () => {
    if (!asset.image || !asset.mask) throw new Error("Model assets are not configured");
    const [photo, mask] = await Promise.all([loadImage(asset.image, false), loadImage(asset.mask, false)]);
    const sameSize = photo.naturalWidth === mask.naturalWidth && photo.naturalHeight === mask.naturalHeight;
    if (!sameSize || photo.naturalWidth * 5 !== photo.naturalHeight * 4) {
      throw new Error("Model photo and mask must have the same 4:5 size");
    }
    return prepareModel(readPixels(photo, width, height).data, readPixels(mask, width, height).data, width, height);
  })();
  promise.catch(() => preparedModels.delete(key));
  preparedModels.set(key, promise);
  return promise;
}

type LoadedDesign = { image: HTMLImageElement; readable: boolean };
const designs = new Map<string, Promise<LoadedDesign | null>>();

/** Prefers a CORS-clean load (full print pipeline); falls back to a plain load (flat print). */
function getDesign(url: string): Promise<LoadedDesign | null> {
  const cached = designs.get(url);
  if (cached) return cached;
  const promise = (async (): Promise<LoadedDesign | null> => {
    try {
      return { image: await loadImage(url, true), readable: true };
    } catch {
      try {
        return { image: await loadImage(url, false), readable: false };
      } catch {
        return null;
      }
    }
  })();
  designs.set(url, promise);
  return promise;
}

function fitSize(image: HTMLImageElement, box: PrintBox) {
  const fit = Math.min(box.size / image.naturalWidth, box.size / image.naturalHeight);
  return { width: Math.max(1, Math.round(image.naturalWidth * fit)), height: Math.max(1, Math.round(image.naturalHeight * fit)) };
}

/** Used when the design host does not allow pixel access: no warp, but still shaded by the folds. */
function drawShadedDesign(ctx: CanvasRenderingContext2D, model: PreparedModel, box: PrintBox, image: HTMLImageElement) {
  const { width, height } = fitSize(image, box);
  const offsetX = (box.size - width) / 2;
  const offsetY = (box.size - height) / 2;
  const layer = document.createElement("canvas");
  layer.width = box.size;
  layer.height = box.size;
  const layerCtx = layer.getContext("2d");
  const shade = document.createElement("canvas");
  shade.width = box.size;
  shade.height = box.size;
  const shadeCtx = shade.getContext("2d");
  if (!layerCtx || !shadeCtx) return;
  const grayscale = shadeCtx.createImageData(box.size, box.size);
  grayscale.data.set(shadeBoxToGray(model, box));
  shadeCtx.putImageData(grayscale, 0, 0);
  layerCtx.drawImage(image, offsetX, offsetY, width, height);
  layerCtx.globalCompositeOperation = "multiply";
  layerCtx.drawImage(shade, 0, 0);
  layerCtx.globalCompositeOperation = "destination-in";
  layerCtx.drawImage(image, offsetX, offsetY, width, height);
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.translate(box.x + box.size / 2, box.y + box.size / 2);
  ctx.rotate(box.angle);
  ctx.drawImage(layer, -box.size / 2, -box.size / 2);
  ctx.restore();
}

async function paintModel(
  canvas: HTMLCanvasElement,
  model: PreparedModel,
  colorHex: string,
  designUrl: string | null | undefined,
  chest: ChestZone | null,
  isCurrent: () => boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const frame = ctx.createImageData(model.width, model.height);
  renderShirt(model, hexToRgb(colorHex), frame.data);

  let flatDesign: HTMLImageElement | null = null;
  const box = chest ? printBox(model, chest) : null;
  if (designUrl && box) {
    const design = await getDesign(designUrl);
    if (!isCurrent()) return;
    if (design) {
      if (design.readable) {
        try {
          const size = fitSize(design.image, box);
          const pixels = readPixels(design.image, size.width, size.height);
          composeDesign(model, frame.data, { data: pixels.data, width: size.width, height: size.height }, box);
        } catch {
          flatDesign = design.image;
        }
      } else {
        flatDesign = design.image;
      }
    }
  }

  canvas.width = model.width;
  canvas.height = model.height;
  ctx.putImageData(frame, 0, 0);
  if (flatDesign && box) drawShadedDesign(ctx, model, box, flatDesign);
}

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
  const asset = TEELOOM_MODELS[audience];
  const hasAssets = Boolean(asset.image && asset.mask);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [model, setModel] = useState<PreparedModel | null>(null);
  const [failed, setFailed] = useState(false);

  // Start loading when the preview approaches the viewport.
  useEffect(() => {
    const frame = frameRef.current;
    if (!hasAssets || !frame) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [hasAssets]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!hasAssets || !visible || !frame) return;
    let cancelled = false;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.min(1200, Math.max(480, Math.round((frame.clientWidth * ratio) / 4) * 4));
    getPreparedModel(audience, width)
      .then((prepared) => {
        if (!cancelled) setModel(prepared);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [audience, hasAssets, visible]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!model || !canvas) return;
    let current = true;
    paintModel(canvas, model, colorHex, designUrl, asset.chest, () => current).catch(() => {
      if (current) setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [model, colorHex, designUrl, asset.chest]);

  const label = en ? `Plain T-shirt model: ${MODEL_LABELS.en[audience]}` : `عارض تيشيرت سادة: ${MODEL_LABELS.ar[audience]}`;

  return (
    <div className="flex min-w-0 flex-col items-center">
      <div ref={frameRef} className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#f3f1ed]">
        {hasAssets && !failed ? (
          <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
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
    audience !== "everyone"
      ? [audience]
      : single
        ? [previewAudience ?? "men"]
        : (["men", "women", "children"] as const).filter(
            (item) => Boolean(TEELOOM_MODELS[item].image && TEELOOM_MODELS[item].mask),
          );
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
