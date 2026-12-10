# TeeLoom implementation and project safety record — 2026-12-11

Working branch: `teeloom/clean-restart`
Production branch: `main`

## Data protection
- Existing book records, covers, descriptions, SEO, admin access, and non-TeeLoom storage are outside the scope of this change.
- The previously approved four obsolete TeeLoom test product rows and their two linked test design objects were cleaned up earlier; the eight book records were verified as preserved.
- New products remain drafts until an administrator deliberately publishes them.
- No paid service, recurring subscription, new external image provider, or new third-party model asset is required by the replacement preview.

## TeeLoom preview replacement
- Removed the old remote Unsplash/person-photo mockup and its broad CSS color overlay.
- Replaced it with a self-contained SVG garment rendering: isolated front-facing shirt, dimensional fabric gradients, collar/sleeve/hem seams, fold shading, and a subtle cloth-displacement treatment for uploaded artwork.
- The uploaded artwork is rendered directly within the shirt's chest area; it is not placed over a person or a stock photo.
- Shirt color is selected from the product's saved Amazon color IDs and affects the shirt rendering only.
- Only colors selected for that product are displayed.
- The first release remains men's-only.
- The preview uses no remote model photography and introduces no image licensing or model-release dependency.

## Validation status
- Earlier commit `3c48dcf06b15f1e7559ad69b0102a74394d272e7` passed GitHub Actions install, lint, and production build.
- The replacement rendering commit is newer and must pass a fresh CI/build.
- A READY Vercel preview and visual browser verification are still required before release.
- Admin login and authenticated CRUD, image upload, color switching, books catalog/detail, storage metrics, visitor metrics, and Arabic/English smoke tests remain required.
- A build passing does not prove visual quality or live database behavior.

## Scope and release
- Do not change books, credentials, production environment variables, or unrelated storage objects.
- Do not enable women/children until the men's preview is accepted.
- No search engine ranking or first-page placement is guaranteed.
- Production release must use the tested commit and preserve a rollback path.
