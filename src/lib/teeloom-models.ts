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
 * Local model assets. The men's photo and matching mask were approved by the repo owner
 * for commercial use and are stored under public/images/teeloom/models/.
 * Never substitute remote stock imagery, guessed masks or guessed coordinates.
 *
 * Men's print zone was calibrated on the reviewed 1600x2000 photo and mask:
 * collar bottom y=148, torso width 876 at the chest, axis tilt -1.1 degrees.
 * The approved print size is 425 px (about 48% of torso width), centred at x=803.5,
 * y=542.5. Re-measure if the photo or mask is replaced.
 */
export const TEELOOM_MODELS: Record<TeeLoomAudience, TeeLoomModelAsset> = {
  men: {
    image: "/images/teeloom/models/men.jpg",
    mask: "/images/teeloom/models/men-mask.png",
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
