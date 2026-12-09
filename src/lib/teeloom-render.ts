/**
 * TeeLoom model renderer: DOM-free pixel math.
 *
 * A model is a studio photo of a person in a plain light T-shirt plus a grayscale
 * fabric mask (white = fabric, black = everything else) of exactly the same size.
 *
 * - Shading: the photo's own luminance (folds, shadows, weave) is divided by a
 *   reference white and used as a neutral shading map.
 * - Recolor: new colour is applied in linear light as `colour * shade` plus a small
 *   sheen term, so dark colours keep their folds. Only mask pixels change.
 * - Edges: mixed edge pixels are replaced by the nearest clean backdrop colour, so
 *   no bright halo remains around dark shirts.
 * - Print: the design is warped with the chest curvature and the local fold
 *   gradient, then multiplied by the shade and the weave so it looks printed.
 *
 * All tuning constants are expressed for a 1600x2000 model and are scaled to the
 * working resolution.
 */

export type Rgb = readonly [number, number, number];

/** Measured placement of the print on the model, in 1600x2000 model pixels. */
export type ChestZone = { x: number; y: number; size: number; slope: number };

export type PreparedModel = {
  width: number;
  height: number;
  /** Working resolution relative to the 1600px-wide reference. */
  scale: number;
  /** Fabric mask, 0..1. */
  alpha: Float32Array;
  /** Neutral shading ratio (1 = reference white), edge-cleaned. */
  shade: Float32Array;
  /** Backdrop colours (RGB, 3 values per pixel) with edge contamination removed. */
  bg: Uint8ClampedArray;
  /** Fine weave contrast around 1. */
  texture: Float32Array;
  /** Heavily smoothed shade, used to derive fold direction for the print. */
  smoothShade: Float32Array;
};

export const REFERENCE_WIDTH = 1600;

const SHEEN = 0.04;
const SHEEN_POWER = 3;
const DARK_FOLD_BOOST = 0.5;
const WRAP_ANGLE = 0.3;
const FOLD_AMPLITUDE = 140;
const INK_OPACITY = 1;

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const v = i / 255;
  SRGB_TO_LINEAR[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
const LINEAR_STEPS = 4096;
const LINEAR_TO_SRGB = new Uint8ClampedArray(LINEAR_STEPS + 1);
for (let i = 0; i <= LINEAR_STEPS; i++) {
  const v = i / LINEAR_STEPS;
  LINEAR_TO_SRGB[i] = Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255);
}

function toSrgb8(linear: number): number {
  const v = linear <= 0 ? 0 : linear >= 1 ? 1 : linear;
  return LINEAR_TO_SRGB[Math.round(v * LINEAR_STEPS)];
}

export function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Separable box blur with edge clamping. `radius` is in pixels. */
function boxBlur(src: Float32Array, width: number, height: number, radius: number): Float32Array {
  if (radius < 1) return src.slice();
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const span = radius * 2 + 1;
  for (let y = 0; y < height; y++) {
    const row = y * width;
    let acc = 0;
    for (let k = -radius; k <= radius; k++) acc += src[row + Math.min(width - 1, Math.max(0, k))];
    for (let x = 0; x < width; x++) {
      tmp[row + x] = acc / span;
      acc += src[row + Math.min(width - 1, x + radius + 1)] - src[row + Math.max(0, x - radius)];
    }
  }
  for (let x = 0; x < width; x++) {
    let acc = 0;
    for (let k = -radius; k <= radius; k++) acc += tmp[Math.min(height - 1, Math.max(0, k)) * width + x];
    for (let y = 0; y < height; y++) {
      out[y * width + x] = acc / span;
      acc += tmp[Math.min(height - 1, y + radius + 1) * width + x] - tmp[Math.max(0, y - radius) * width + x];
    }
  }
  return out;
}

/** Approximate gaussian: three box passes. */
function smooth(src: Float32Array, width: number, height: number, sigma: number): Float32Array {
  const radius = Math.max(1, Math.round(sigma));
  let current = boxBlur(src, width, height, radius);
  current = boxBlur(current, width, height, radius);
  return boxBlur(current, width, height, radius);
}

/** Binary erosion with a square window (separable). Input/output are 0/1. */
function erode(src: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  if (radius < 1) return src.slice();
  const tmp = new Uint8Array(src.length);
  const out = new Uint8Array(src.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let keep = 1;
      for (let k = -radius; k <= radius && keep; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= width || !src[y * width + xx]) keep = 0;
      }
      tmp[y * width + x] = keep;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let keep = 1;
      for (let k = -radius; k <= radius && keep; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= height || !tmp[yy * width + x]) keep = 0;
      }
      out[y * width + x] = keep;
    }
  }
  return out;
}

/**
 * Build the shading, backdrop and texture maps from a photo and its mask.
 * `photo` and `mask` are RGBA pixel arrays of identical size (mask uses the red channel).
 */
export function prepareModel(photo: Uint8ClampedArray, mask: Uint8ClampedArray, width: number, height: number): PreparedModel {
  const count = width * height;
  const scale = width / REFERENCE_WIDTH;
  const alpha = new Float32Array(count);
  const luminance = new Float32Array(count);
  const solid = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const a = mask[i * 4] / 255;
    alpha[i] = a;
    solid[i] = a > 0.5 ? 1 : 0;
    luminance[i] =
      0.2126 * SRGB_TO_LINEAR[photo[i * 4]] + 0.7152 * SRGB_TO_LINEAR[photo[i * 4 + 1]] + 0.0722 * SRGB_TO_LINEAR[photo[i * 4 + 2]];
  }

  // Reference white = 90th percentile of fabric luminance (away from the edges).
  const core = erode(solid, width, height, Math.max(1, Math.round(3 * scale)));
  const BINS = 2048;
  const histogram = new Uint32Array(BINS);
  let total = 0;
  for (let i = 0; i < count; i++) {
    if (!core[i]) continue;
    histogram[Math.min(BINS - 1, Math.floor(luminance[i] * BINS))]++;
    total++;
  }
  let reference = 1;
  if (total > 0) {
    let seen = 0;
    const target = total * 0.9;
    for (let b = 0; b < BINS; b++) {
      seen += histogram[b];
      if (seen >= target) {
        reference = Math.max((b + 1) / BINS, 1 / BINS);
        break;
      }
    }
  }

  const shade0 = new Float32Array(count);
  for (let i = 0; i < count; i++) shade0[i] = Math.min(1.4, luminance[i] / reference);

  // Edge band: take the shading from a few pixels inside, not from the bright edge pixels.
  const inner = erode(solid, width, height, Math.max(1, Math.round(4 * scale)));
  const blurRadius = Math.max(1, Math.round(6 * scale));
  const innerWeight = new Float32Array(count);
  const innerShade = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (inner[i]) {
      innerWeight[i] = 1;
      innerShade[i] = shade0[i];
    }
  }
  const innerWeightBlur = boxBlur(innerWeight, width, height, blurRadius);
  const innerShadeBlur = boxBlur(innerShade, width, height, blurRadius);
  const shade = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (solid[i] && !inner[i] && innerWeightBlur[i] > 1e-4) shade[i] = innerShadeBlur[i] / innerWeightBlur[i];
    else shade[i] = shade0[i];
  }

  // Backdrop with the mixed edge pixels replaced by the nearest clean colour (normalised blur).
  const cleanWeight = new Float32Array(count);
  const cleanR = new Float32Array(count);
  const cleanG = new Float32Array(count);
  const cleanB = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (alpha[i] < 0.01) {
      cleanWeight[i] = 1;
      cleanR[i] = photo[i * 4];
      cleanG[i] = photo[i * 4 + 1];
      cleanB[i] = photo[i * 4 + 2];
    }
  }
  const wBlur = boxBlur(cleanWeight, width, height, blurRadius);
  const rBlur = boxBlur(cleanR, width, height, blurRadius);
  const gBlur = boxBlur(cleanG, width, height, blurRadius);
  const bBlur = boxBlur(cleanB, width, height, blurRadius);
  const bg = new Uint8ClampedArray(count * 3);
  for (let i = 0; i < count; i++) {
    if (alpha[i] < 0.01 || wBlur[i] < 1e-4) {
      bg[i * 3] = photo[i * 4];
      bg[i * 3 + 1] = photo[i * 4 + 1];
      bg[i * 3 + 2] = photo[i * 4 + 2];
    } else {
      bg[i * 3] = rBlur[i] / wBlur[i];
      bg[i * 3 + 1] = gBlur[i] / wBlur[i];
      bg[i * 3 + 2] = bBlur[i] / wBlur[i];
    }
  }

  // Fine weave texture (luminance relative to its local mean) and the fold map.
  const local = smooth(luminance, width, height, Math.max(1, 2.5 * scale));
  const texture = new Float32Array(count);
  for (let i = 0; i < count; i++) texture[i] = Math.min(1.5, Math.max(0.5, luminance[i] / (local[i] + 1e-6)));
  const smoothShade = smooth(shade, width, height, Math.max(2, 14 * scale));

  return { width, height, scale, alpha, shade, bg, texture, smoothShade };
}

/** Paint the shirt in `rgb` into `out` (RGBA, same size as the model). */
export function renderShirt(model: PreparedModel, rgb: Rgb, out: Uint8ClampedArray): void {
  const { width, height, alpha, shade, bg } = model;
  const count = width * height;
  const cr = SRGB_TO_LINEAR[rgb[0]];
  const cg = SRGB_TO_LINEAR[rgb[1]];
  const cb = SRGB_TO_LINEAR[rgb[2]];
  const colourLuminance = 0.2126 * cr + 0.7152 * cg + 0.0722 * cb;
  const sheen = SHEEN * (1 - colourLuminance);
  // Dark fabrics hide their folds: deepen the shadows a little so they stay readable.
  const darkGamma = 1 + DARK_FOLD_BOOST * Math.pow(1 - colourLuminance, 8);
  for (let i = 0; i < count; i++) {
    const a = alpha[i];
    const o = i * 4;
    if (a < 0.004) {
      out[o] = bg[i * 3];
      out[o + 1] = bg[i * 3 + 1];
      out[o + 2] = bg[i * 3 + 2];
      out[o + 3] = 255;
      continue;
    }
    const s = darkGamma === 1 ? shade[i] : Math.pow(shade[i], darkGamma);
    const lift = sheen * Math.pow(s, SHEEN_POWER);
    const r = toSrgb8(cr * s + lift);
    const g = toSrgb8(cg * s + lift);
    const b = toSrgb8(cb * s + lift);
    out[o] = bg[i * 3] * (1 - a) + r * a;
    out[o + 1] = bg[i * 3 + 1] * (1 - a) + g * a;
    out[o + 2] = bg[i * 3 + 2] * (1 - a) + b * a;
    out[o + 3] = 255;
  }
}

export type PrintBox = { x: number; y: number; size: number; angle: number };

/** Print box in working pixels from a chest zone measured in 1600x2000 pixels. */
export function printBox(model: PreparedModel, chest: ChestZone): PrintBox {
  return {
    x: Math.round(chest.x * model.scale),
    y: Math.round(chest.y * model.scale),
    size: Math.max(2, Math.round(chest.size * model.scale)),
    angle: Math.atan(chest.slope),
  };
}

/**
 * Print `design` (RGBA, already scaled to fit inside the print box) onto `out`,
 * which must hold the recoloured shirt. The design is centred in the box.
 */
export function composeDesign(
  model: PreparedModel,
  out: Uint8ClampedArray,
  design: { data: Uint8ClampedArray; width: number; height: number },
  box: PrintBox,
): void {
  const { width, height, scale, shade, texture, smoothShade } = model;
  const size = box.size;
  const offsetX = (size - design.width) / 2;
  const offsetY = (size - design.height) / 2;
  const amplitude = FOLD_AMPLITUDE * scale * scale;
  const cosA = Math.cos(box.angle);
  const sinA = Math.sin(box.angle);
  const wrapNorm = Math.sin(WRAP_ANGLE);
  const half = size / 2;

  for (let gy = 0; gy < size; gy++) {
    const py = box.y + gy;
    if (py < 1 || py >= height - 1) continue;
    for (let gx = 0; gx < size; gx++) {
      const px = box.x + gx;
      if (px < 1 || px >= width - 1) continue;
      const idx = py * width + px;

      // Chest curvature: the print compresses towards the sides.
      const u = (gx - half) / half;
      const clamped = u < -1 ? -1 : u > 1 ? 1 : u;
      let mx = half + (half * Math.sin(clamped * WRAP_ANGLE)) / wrapNorm;
      let my = gy;
      // Local folds: displace along the gradient of the smoothed shading.
      const gradX = (smoothShade[idx + 1] - smoothShade[idx - 1]) / 2;
      const gradY = (smoothShade[idx + width] - smoothShade[idx - width]) / 2;
      mx -= gradX * amplitude;
      my -= gradY * amplitude;
      // Follow the tilt of the shirt axis.
      const dx = mx - half;
      const dy = my - half;
      mx = half + dx * cosA - dy * sinA;
      my = half + dx * sinA + dy * cosA;

      const sx = mx - offsetX;
      const sy = my - offsetY;
      if (sx < 0 || sy < 0 || sx > design.width - 1 || sy > design.height - 1) continue;

      // Bilinear sample with premultiplied alpha.
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(design.width - 1, x0 + 1);
      const y1 = Math.min(design.height - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;
      const i00 = (y0 * design.width + x0) * 4;
      const i10 = (y0 * design.width + x1) * 4;
      const i01 = (y1 * design.width + x0) * 4;
      const i11 = (y1 * design.width + x1) * 4;
      const a00 = design.data[i00 + 3] / 255;
      const a10 = design.data[i10 + 3] / 255;
      const a01 = design.data[i01 + 3] / 255;
      const a11 = design.data[i11 + 3] / 255;
      const a = a00 * w00 + a10 * w10 + a01 * w01 + a11 * w11;
      if (a < 0.002) continue;
      const premult = (c: number) =>
        (SRGB_TO_LINEAR[design.data[i00 + c]] * a00 * w00 +
          SRGB_TO_LINEAR[design.data[i10 + c]] * a10 * w10 +
          SRGB_TO_LINEAR[design.data[i01 + c]] * a01 * w01 +
          SRGB_TO_LINEAR[design.data[i11 + c]] * a11 * w11) /
        a;

      // The ink sits in the weave: it receives the same folds and fabric texture.
      const lighting = Math.pow(shade[idx], 1.05) * (1 + (texture[idx] - 1) * 0.9);
      const ink = INK_OPACITY * a;
      const o = idx * 4;
      for (let c = 0; c < 3; c++) {
        const base = SRGB_TO_LINEAR[out[o + c]];
        out[o + c] = toSrgb8(base * (1 - ink) + premult(c) * lighting * ink);
      }
    }
  }
}

/** Grayscale shading (white = no shadow) for a box, used by the no-pixel-access fallback. */
export function shadeBoxToGray(model: PreparedModel, box: PrintBox): Uint8ClampedArray {
  const out = new Uint8ClampedArray(box.size * box.size * 4);
  for (let gy = 0; gy < box.size; gy++) {
    for (let gx = 0; gx < box.size; gx++) {
      const px = Math.min(model.width - 1, Math.max(0, box.x + gx));
      const py = Math.min(model.height - 1, Math.max(0, box.y + gy));
      const s = Math.min(1, Math.pow(model.shade[py * model.width + px], 1.05));
      const o = (gy * box.size + gx) * 4;
      const g = Math.round(s * 255);
      out[o] = g;
      out[o + 1] = g;
      out[o + 2] = g;
      out[o + 3] = 255;
    }
  }
  return out;
}
