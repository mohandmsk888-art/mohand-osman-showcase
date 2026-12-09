import type { ChestZone } from "@/lib/teeloom-render";

export type TeeLoomAudience = "men" | "women" | "children";

export type TeeLoomModelAsset = {
  /** Studio photo, 1600x2000, shirt from the neck down. Local file under /public only. */
  image: string | null;
  /** Fabric mask, same size as the photo (grayscale: white = fabric, black = everything else). */
  mask: string | null;
  /** Print zone measured on the real photo and mask, in 1600x2000 pixels. */
  chest: ChestZone | null;
};

/**
 * Local-only model assets. Keep `image` and `mask` null until the photograph and its
 * matching mask have been reviewed, their source and commercial licence documented in
 * public/images/teeloom/models/LICENSES.md, and the files added to that folder.
 * Never substitute remote stock imagery, guessed masks or guessed coordinates.
 *
 * `chest` is calibrated per asset. The men's values were measured on the reviewed
 * candidate (collar bottom y=148, torso width 876 at the chest, axis tilt -1.1 degrees):
 * size = 425 px (about 48% of the torso width, 10% under the first 473 px trial, approved
 * after a side-by-side comparison), centred on the same chest point as the trial
 * (centre x=803.5, y=542.5).
 * Re-measure them if the photo or mask is ever replaced.
 */
export const TEELOOM_MODELS: Record<TeeLoomAudience, TeeLoomModelAsset> = {
  men: {
    image: null,
    mask: null,
    chest: { x: 591, y: 330, size: 425, slope: -0.0195 },
  },
  women: {
    image: null,
    mask: null,
    chest: null,
  },
  children: {
    image: null,
    mask: null,
    chest: null,
  },
};
