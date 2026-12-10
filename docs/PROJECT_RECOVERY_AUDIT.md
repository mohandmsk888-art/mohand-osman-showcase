# Project Recovery Audit — 2026-12-11

Working branch: `teeloom/clean-restart`
Production branch: `main` (read-only during this recovery)

## Safety boundary
- Do not merge or deploy this branch until the checks below pass and the owner reviews the result.
- Do not modify book rows, book covers, admin credentials, production secrets, or unrelated storage objects during TeeLoom work.
- TeeLoom's four old product rows and their two explicitly linked design objects were removed with owner approval. Eight book rows were verified as preserved.
- The existing experimental PR remains a draft for review.

## Completed on the development branch
- Product edits now preserve existing `tshirt_details.photos` metadata instead of replacing it with an empty object.
- Sitemap entries no longer claim every page was modified at the current time on every request.
- The product update input type was aligned with the server action after removing the unused photo overwrite.
- GitHub Actions on the latest verified commit completed successfully: install, lint, and production build.
- Vercel created a READY preview deployment for the development branch. Public route smoke tests and authenticated admin tests have not yet been completed.

## Confirmed remaining findings

### P0 — TeeLoom visual output is not production quality yet
- `src/components/tshirt-mockup.tsx` still uses three hard-coded remote Unsplash image URLs.
- Shirt color is currently simulated by a broad CSS clip-path tint layer, not a fabric-aware recolor. This can tint skin/background and cannot preserve realistic seams, shadows, and folds.
- Artwork is rendered as a flat rectangle with fixed per-audience percentages. It is not perspective/cloth warped and does not use a displacement/shading map.
- The repository does not document the source, model-release status, or intended commercial-use provenance for the three existing model assets.
- Unsplash's general copyright license permits commercial use of images, but its terms exclude rights to recognizable people and depicted third-party works/brands. A free-use license alone is not proof that a recognizable model's likeness is cleared for this particular commercial product-preview use.
- Keep the current component labeled as a prototype; do not publish a real TeeLoom product using it until the replacement asset and rendering pass visual and rights review.

### P1 — Preview and regression coverage
- No automated test suite is currently defined in `package.json`; scripts include dev, build, start, and lint.
- Latest GitHub Actions install/lint/build checks pass, but this does not replace browser smoke tests.
- Admin authentication, create/edit/delete, uploads, color selection, book listing/detail pages, storage gauge, visitor metrics, and both language layouts still require runtime regression checks.

### P1 — SEO/indexing validation
- The sitemap no longer assigns a fresh `lastModified` value to every page on every request.
- The site supports Arabic/English through a locale setting, but the root metadata currently exposes a locale-dependent page version without explicit language alternates. Confirm how locale URLs/cookies work before adding hreflang or canonical rules.
- SEO generation is triggered during product creation/update; failures are caught and shown as warnings. Generated metadata and rendered HTML still need checks in both locales.
- No search ranking or first-page placement can be guaranteed.

## Agreed implementation order

1. TeeLoom rendering foundation: source/license-verified torso-only male model asset; consistent crop; garment mask; fabric shading/displacement; artwork placement with 425 px reference size; shirt-only color recolor.
2. Admin data safety: preserve unrelated shirt metadata during edits; keep artwork-only upload flow; keep all new products draft by default.
3. Reviewable male preview: add preview evidence to GitHub and link it in a draft PR. No women/children rollout until male preview is accepted.
4. Regression checks: books catalog/detail pages, five-column desktop book grid, admin authentication, product CRUD, storage uploads, SEO, visitor metrics, Arabic/English layouts.
5. SEO/indexing: verify metadata/canonical/robots, inspect generated HTML in both locales, and avoid claims of guaranteed search ranking.
6. Production release: only after CI/build/smoke tests, review of the draft PR, and explicit approval to merge/deploy.

## Acceptance criteria for TeeLoom
- Model image shows torso only: no head, face, hair, or beard.
- Model image is genuinely photographic and its commercial-use rights, including any necessary model release, are documented.
- Selected shirt color changes only the garment; skin, artwork, and background remain unchanged.
- Artwork follows fabric shape and lighting, with believable folds and shadows.
- Artwork upload remains separate from the model photo; owner uploads artwork only.
- Only selected Amazon colors appear.
- Default artwork size follows the previously approved 425 px reference.
- Male view is reviewed before enabling women and children.
- Product remains a draft until the owner publishes it.
