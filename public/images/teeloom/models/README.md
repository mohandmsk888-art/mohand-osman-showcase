# TeeLoom model assets

Place the reviewed local model files in this directory:

- `men.webp` — approved men's T-shirt photograph, 1600×2000.
- `men-mask.png` — matching grayscale fabric mask, 1600×2000 (white = fabric, black = protected areas).

The matching asset bundle is prepared separately. Do not add remote stock photos, approximated SVG silhouettes, or unverified masks.

Women's and children's assets will be added in their own phase after review.

## `chest` calibration

Each model entry in `src/lib/teeloom-models.ts` has a `chest` zone `{ x, y, size, slope }`, measured in the pixels of the 1600×2000 photo, that decides where and how large the uploaded design is printed: `x` and `y` are the top-left corner of the square print area, `size` is its side length (the design is fitted inside it and centred), and `slope` is the tilt of the shirt's vertical axis so the print follows the body. Measure it from the real photo and mask (collar bottom, torso width, axis), never guess it, and re-measure whenever the photo or mask changes. While `chest` is `null` no design is drawn on that model.
