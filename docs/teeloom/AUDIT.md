# TeeLoom rebuild audit

Status: initial source audit completed on 2026-12-10.
Branch: `teeloom/rebuild-clean`.
No production files, database rows, uploaded objects, or deployments were changed.

## Existing data contract

- Products share the `products` table and are distinguished by `product_type` (`tshirt` / `book`).
- TeeLoom-specific attributes are stored in `products.tshirt_details` JSONB: `colors`, `audience`, and `photos`.
- Book-specific data is stored separately in `book_details`.
- Artwork and book cover URLs are stored in `image_urls`; the upload route writes files to the existing `showcase-images` object-storage bucket.
- Published shirt validation currently requires an approved Amazon URL, at least one HTTPS image, and at least one configured shirt colour.

## Confirmed implementation issues

1. **Audience assets are incomplete.** `src/lib/teeloom-models.ts` has a calibrated men's photo/mask/chest zone only. Women and children have null assets. The UI currently falls back to a placeholder message for those audiences.
2. **Current preview is tightly coupled to a canvas pixel renderer.** `tshirt-mockup.tsx` loads image/mask pairs, reads pixels, recolours the masked garment, and composites artwork. A CORS failure takes a separate flat-print fallback path. This makes preview output dependent on remote image-host CORS behavior.
3. **The admin photo-assets field is not connected to the admin page.** `TshirtPhotoAssetsField` exists, but the admin forms do not render it. The current form instead asks for artwork upload and audience/colour fields.
4. **Editing a shirt could clear saved photo assets.** Fixed on this branch: `updateProductAction` now loads and preserves the existing normalized photo URLs before updating. The admin form still does not expose editing these optional assets, but it no longer erases them.
5. **Audience filtering needed a distinct Unisex category.** Fixed on this branch: the catalog now has an explicit Unisex filter, and Unisex products no longer appear under Men, Women, or Children filters. Existing stored value `everyone` is retained for backward compatibility.
6. **Image-upload route accepts PNG without transforming its bytes.** The server validates the PNG signature and stores the original byte buffer. This is compatible with preserving source alpha; client-side preview and image component behavior still need a separate verification pass.
7. **Colour options are a fixed internal list.** The product-specific selection is respected by the preview, but the available swatch list itself is not fetched/verified from Amazon. Admin instructions currently rely on the owner selecting only colours actually shown on the Amazon listing.

## Protected boundaries

- Do not change schema, production data, object-storage contents, admin authentication, book workflows, SEO, analytics, or shared product behavior merely to simplify TeeLoom.
- Do not delete the existing men's approved photo/mask. Keep them as a reviewed reference and retain the measured chest zone if that asset remains in use.
- Do not invent women/children photos, masks, or print coordinates. Those audience previews must remain explicitly unavailable until real matching assets are approved.
- Do not remove existing `tshirt_details` keys or migrate persisted product records as part of the UI rebuild.
- No Claude/Anthropic or other paid AI calls without explicit cost approval.

## Next implementation sequence

1. Map the complete admin create/edit form and image upload component, including PNG alpha handling and all shared product dependencies.
2. Define a small, explicit TeeLoom data contract and isolate shirt-only form controls from books.
3. Replace the fragile preview fallback/CORS branches with a deterministic rendering path that uses the stored artwork bytes or a same-origin asset route where feasible; preserve transparent PNG.
4. Rebuild catalogue, detail, and admin surfaces against the existing persisted fields, with explicit audience semantics and configured-colour selection.
5. Keep missing women/children assets visibly unavailable rather than substituting guessed imagery.
6. Run lint, TypeScript/build checks and add review screenshots. Open/update a Draft PR only; never merge or deploy without approval.

## Verification status

This is a source-level audit only. No TypeScript, lint, build, browser, database, or deployment test has been run in this audit step.
