export type TeeLoomAudience = "men" | "women" | "children";

export type TeeLoomModelAsset = {
  image: string | null;
  mask: string | null;
  /** Calibrated artwork placement, to be filled only after measuring the real asset. */
  artwork: { left: string; top: string; width: string; height: string } | null;
};

/**
 * Local-only model assets. Keep null until the photograph and its matching
 * fabric mask have both been reviewed and added to public/images/teeloom/models.
 * Never substitute remote stock imagery or guessed masks/coordinates.
 */
export const TEELOOM_MODELS: Record<TeeLoomAudience, TeeLoomModelAsset> = {
  men: {
    image: null,
    mask: null,
    artwork: null,
  },
  women: {
    image: null,
    mask: null,
    artwork: null,
  },
  children: {
    image: null,
    mask: null,
    artwork: null,
  },
};
