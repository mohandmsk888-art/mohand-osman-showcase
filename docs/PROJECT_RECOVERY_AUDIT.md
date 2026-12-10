# Project Recovery Audit — 2026-12-11

Working branch: `teeloom/clean-restart`
Production branch: `main` (read-only during this recovery)

## Safety boundary
- Do not merge or deploy this branch until the checks below pass and the owner reviews the result.
- Do not modify book rows, book covers, admin credentials, production secrets, or unrelated storage objects during TeeLoom work.
- TeeLoom's four old product rows and their two explicitly linked design objects were removed with owner approval. Eight book rows were verified as preserved.
- The existing experimental PR remains reference-only.

## Confirmed code findings

### P0 — TeeLoom visual output is not production quality yet
- `src/components/tshirt-mockup.tsx` uses three hard-coded remote Unsplash image URLs.
- Shirt color is currently simulated by a broad CSS clip-path tint layer, not a fabric-aware recolor. This can tint skin/background and cannot preserve realistic seams, shadows, and folds.
- Artwork is rendered as a flat rectangle with fixed per-audience percentages. It is not perspective/cloth warped and does not use a displacement/shading map.
- The source, model releases, and commercial-use provenance of the current remote model assets are not documented in the repository.
- The current component must remain a prototype; do not publish a real TeeLoom product using it until assets and rendering pass visual review.

### P1 — Product editing can erase stored shirt photo metadata
- `src/app/admin/actions.ts` passes `normalizeTshirtPhotos(null)` for every product create/update.
- `updateProductDetails` writes the resulting empty `photos` object into `tshirt_details` for shirt rows. This silently clears any existing photo metadata on an edit.
- The intended workflow is artwork-only upload; the data layer should not overwrite unrelated shirt photo fields unless the admin explicitly changes them.

### P1 — SEO and indexing need validation
- `src/app/sitemap.ts` assigns `lastModified: new Date()` to every static and product URL on every sitemap request. This makes unchanged pages appear freshly modified.
- The site supports Arabic/English through a locale setting, but the root metadata currently exposes one locale-dependent page version without explicit language alternates. Confirm how locale URLs/cookies work before adding hreflang or canonical rules.
- SEO generation is triggered during product creation/update; failures are caught and shown as warnings, which is good, but the generated metadata and actual rendered HTML still need checks.

### P1 — Validation coverage is not demonstrated
- The repository README describes CI validation, but the expected workflow file was not found at `.github/workflows/ci.yml` on this branch. Inspect the actual workflow tree before relying on CI.
- No automated test script or test suite was found in `package.json`; scripts currently include dev, build, start, and lint.
- Run lint/build and authenticated/public route smoke tests before considering a release.

## Agreed implementation order

1. TeeLoom rendering foundation: source/license-verified torso-only male model asset; consistent crop; garment mask; fabric shading/displacement; artwork placement with 425 px reference size; shirt-only color recolor.
2. Admin data safety: preserve unrelated shirt metadata during edits; keep artwork-only upload flow; keep all new products draft by default.
3. Reviewable male preview: upload review evidence to GitHub and link it in a draft PR. No women/children rollout until male preview is accepted.
4. Regression checks: books catalog/detail pages, five-column desktop book grid, admin authentication, product CRUD, storage uploads, SEO, visitor metrics, Arabic/English layouts.
5. SEO/indexing: correct sitemap timestamps, verify metadata/canonical/robots, inspect generated HTML in both locales, and avoid claims of guaranteed search ranking.
6. Production release: only after CI/build/smoke tests, review of the draft PR, and explicit approval to merge/deploy.

## Acceptance criteria for TeeLoom
- Model image shows torso only: no head, face, hair, or beard.
- Model image is genuinely photographic and its commercial-use rights are documented.
- Selected shirt color changes only the garment; skin, artwork, and background remain unchanged.
- Artwork follows fabric shape and lighting, with believable folds and shadows.
- Artwork upload remains separate from the model photo; owner uploads artwork only.
- Only selected Amazon colors appear.
- Default artwork size follows the previously approved 425 px reference.
- Male view is reviewed before enabling women and children.
- Product remains a draft until the owner publishes it.
