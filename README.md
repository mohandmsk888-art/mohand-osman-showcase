# Mohand Osman Showcase

Arabic-first, RTL showcase website for two independent brands:
- **TeeLoom** — contemporary T-shirt designs
- **Mohand Osman** — books and author catalog

This is a showcase, not a shop. No cart, checkout, on-site payment, product pricing, or inventory.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Neon PostgreSQL, Neon Object Storage.

## Local setup

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Configure the database, admin, and storage variables described below.
5. Run `npm run dev`.

## Environment

- `DATABASE_URL`: Neon PostgreSQL connection string for the intended branch.
- `ADMIN_EMAIL`: single administrator email.
- `ADMIN_PASSWORD_HASH`: bcrypt hash (never store the plain password).
- `ADMIN_SESSION_SECRET`: long random secret used to sign admin sessions.
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`: branch-scoped Neon Object Storage credentials and endpoint.

Never commit `.env.local`, real credentials, password hashes, or production secrets. Set production variables in the hosting provider's encrypted environment settings. Rotate any credential that has been exposed.

## Admin CMS

- Sign in at `/admin/login`; the private dashboard is at `/admin`.
- Create products as drafts, edit their title, short description, Amazon URL, and image URLs, and publish/unpublish them.
- Product image uploads use `/api/admin/upload`, require an authenticated admin session, accept JPEG/PNG/WebP/AVIF up to 5 MB, and write to the `showcase-images` public-read bucket.
- Publishing requires an approved Amazon destination and at least one HTTPS image.
- There is no public registration or customer account system.

## Amazon links and Associates

- Use verified product URLs only. External Amazon links open in a new tab with `rel="nofollow sponsored noopener"`.
- `AMAZON_ASSOCIATES_TAG` is optional and should remain empty until an Amazon Associates account is approved and its marketplace-specific tracking ID is issued.
- When configured, the app adds the tracking tag to validated Amazon product links automatically; existing query parameters are preserved.
- The Amazon disclaimer page switches to the Associates disclosure only when a tag is configured. Review Amazon's current program policies and required wording for the relevant marketplace before enabling it.
- Product images must not be scraped or hotlinked from arbitrary Amazon pages. Use images and product data only through methods permitted by Amazon's current Associates policies and APIs.

## Validation

GitHub Actions runs `npm install`, `npm run lint`, and `npm run build` on pushes. A green workflow confirms code validation only; production readiness also requires configured environment variables and a live deployment smoke test.
