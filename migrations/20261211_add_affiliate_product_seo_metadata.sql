-- Store bilingual SEO metadata for Amazon affiliate catalogue items.
ALTER TABLE public.affiliate_products
  ADD COLUMN IF NOT EXISTS seo_metadata jsonb;
