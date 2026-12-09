# TeeLoom men's model: review images

**Review material only.** These files are here so the owner and ChatGPT can look at the work directly from GitHub. They are **not** site assets, are not referenced by the site, and must **not** be moved into `public/`.

## Licence and source status (read first)
- **Candidate model photo:** supplied by the repo owner (prepared by ChatGPT). **Its original source and commercial licence are NOT verified.** Whether it is AI-generated or stock is **not known**. No commercial-use licence is assumed. Everything below that shows the photo (files 01-14) is derived from it and carries the same unverified status.
- **Mask:** the owner's mask, refined by Claude (GrabCut and geometric fixes) to follow the fabric edge. It is derived from the unverified photo.
- **Test design** (yellow disc, "TEST DESIGN / PRINT PREVIEW"): made by Claude for these tests only. It is not a TeeLoom product design.
- **Screenshots and renders:** produced by Claude from local copies of the photo and mask, in Chromium and with the renderer in `src/lib/teeloom-render.ts`.
- This repo is public. The full-resolution photo (`men.webp`) is deliberately **not** included, only downscaled review previews, until the source and licence are documented.

## Preview images (renders and screenshots, not final assets)
| File | What it shows |
|---|---|
| `01_photo_after_crop_fix.jpg` | The candidate photo after the technical fix (JPEG preview of the 1600x2000 image) |
| `02_mask_overlay.jpg` | The mask drawn over the photo to check the fabric edge |
| `03_colors_white_blue_black.jpg` | Shirt recoloured white, royal blue `#2455a4`, black `#171717` |
| `04_design_white_blue_black.jpg` | Test design printed on the chest in the three colours |
| `05_chest_print_closeup_1to1.jpg` | Chest print at 1:1 (folds, shadows, fabric texture) |
| `06_edges_black_zoom_2x.jpg` | Mask edge on the black shirt at 2x zoom (known 1-3 px noise) |
| `07_top_edge_1to1.jpg` | Top edge of the photo at 1:1 (no chin or stubble) |
| `08_top_edge_before_after.jpg` | Before / after of the crop that removed the chin and stubble |
| `09_black_folds_before_after.jpg` | Black shirt folds before (left) and after (right) the dark-fold boost |
| `10_design_size_473_425_402.jpg` | Design size comparison; **425 px was approved** |
| `11_component_page_and_card_colors.jpg` | The real component: product page in three colours and a catalog card |
| `12_catalog_filters_all_vs_women.jpg` | Real catalog with local sample products: filter All and filter Women |
| `13_fallback_without_assets.jpg` | The branch's real config without assets: clean fallback cards |
| `14_everyone_page_one_model_two_fallbacks.jpg` | "Everyone" page: men model, plus fallback cards for women and children |

The catalog and "everyone" screenshots were taken without the site's Tailwind CSS, so the fallback card styling there is not what the site shows.

## Asset-grade file (needed by the code, kept here for the mask only)
| File | What it is |
|---|---|
| `15_mask_men-mask_after_fix.png` | The refined fabric mask (1600x2000, grayscale, white = fabric). Derived from the unverified photo. |

## Not available
- No screenshots of the site **before** the earlier code changes exist: the Vercel preview was not reachable from the author's environment, so no "old site" shots were taken. The only before / after pair is the photo crop (file 08).
- Women and children: not started.

New review images for later steps will be added to this folder and linked in the PR comment.
