# TeeLoom men's model: review images

**Review archive.** The owner approved the men's model image for commercial use on 2026-12-10. The production copies now live under `public/images/teeloom/models/`; this folder remains a record of the review process.

## Licence and source status (read first)
- **Candidate model photo:** approved by the repository owner for commercial use on 2026-12-10. The original creation/source details have not been independently verified. Production uses the 1600x2000 JPEG preview as `public/images/teeloom/models/men.jpg`; see `public/images/teeloom/models/LICENSES.md`.
- **Mask:** the owner's mask, refined by Claude (GrabCut and geometric fixes) to follow the fabric edge. The matching production copy is `public/images/teeloom/models/men-mask.png`.
- **Test design** (yellow disc, "TEST DESIGN / PRINT PREVIEW"): made by Claude for these tests only. It is not a TeeLoom product design.
- **Screenshots and renders:** produced by Claude from local copies of the photo and mask, in Chromium and with the renderer in `src/lib/teeloom-render.ts`.
- The production JPEG is 1600x2000 and is paired with the matching 1600x2000 mask. The owner-approved asset is documented in `public/images/teeloom/models/LICENSES.md`.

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

## Source files retained for review
| File | What it is |
|---|---|
| `15_mask_men-mask_after_fix.png` | The refined fabric mask (1600x2000, grayscale, white = fabric). Derived from the owner-approved photo. |

## Not available
- No screenshots of the site **before** the earlier code changes exist: the Vercel preview was not reachable from the author's environment, so no "old site" shots were taken. The only before / after pair is the photo crop (file 08).
- Women and children: not started.

New review images for later steps will be added to this folder and linked in the PR comment.
