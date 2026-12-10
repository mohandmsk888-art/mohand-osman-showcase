# TeeLoom rebuild plan

Status: approved by the repository owner on 2026-12-10.
Working branch: `teeloom/rebuild-clean`.
Baseline: the existing unmerged draft PR branch `teeloom/realistic-mens-preview`.
The existing PR #1 remains Draft and is not to be merged as part of this rebuild.

## Safety boundaries

- Keep all work isolated to this branch until review and explicit owner approval.
- Do not change the production branch or deploy to production.
- Preserve the books experience, book product fields, SEO, authentication, admin access, database connection, object storage, visitor tracking, and shared layout.
- Do not delete existing product records, uploaded artwork, or storage objects.
- Keep the approved men's source photo and matching mask as reference assets unless a separately approved replacement is supplied.
- No unapproved model photos, guessed masks, or invented garment geometry.

## Rebuild scope

Replace the TeeLoom-specific implementation as one coherent feature:
- Public T-shirt catalogue and category filtering (men, women, children, unisex/everyone).
- Product detail preview and realistic model presentation.
- Admin-only T-shirt fields and validation, while book products do not show shirt-only controls.
- Design upload/selection and preview pipeline.
- Colour selection limited to colours actually configured for the product.
- Arabic RTL and English LTR layouts, responsive on desktop and mobile.

## Design-file requirements

- Treat uploaded artwork as transparent PNG artwork, not as a photograph with a white background.
- Preserve the source alpha channel, dimensions/aspect ratio, and colours.
- Never flatten transparent artwork onto white during upload, optimization, preview, or persistence.
- Compose artwork over a realistic garment image; do not draw a generic SVG shirt or use placeholder silhouettes as the final model preview.
- Keep the face/head outside the crop; the approved visual direction is a realistic torso-only view.
- Use a separate, measurable preview configuration per audience. Do not reuse men's mask coordinates for women or children.
- A front-only flat garment preview may be a secondary fallback, not the primary model presentation.

## Implementation sequence

1. Audit every TeeLoom route, component, server action, schema field, and admin form dependency.
2. Document the data contract and isolate book/shared code from shirt-only behavior.
3. Build a clean preview pipeline with transparent PNG handling and deterministic rendering.
4. Rebuild catalogue cards, detail page, and admin form on the same data contract.
5. Add audience-specific model assets only when the corresponding image and mask are approved and validated.
6. Run TypeScript, lint, production build, and manual responsive/RTL checks.
7. Open or update a Draft PR with screenshots and a clear test report. Do not merge or deploy without owner approval.

## Acceptance checks

- Transparent PNG artwork retains real transparency and has no white rectangle/halo.
- Artwork placement is consistent across the product card and detail page.
- Colour selection changes only the garment fabric and preserves folds, artwork, and the non-garment background.
- Only configured product colours are selectable.
- Audience filters and product audiences behave correctly.
- Books and all shared site/admin features remain unchanged.
- No production data or storage objects are modified by preview rendering.
