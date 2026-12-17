-- Track the Amazon quality signals used to vet affiliate products.
-- Existing affiliate book records remain unchanged; product metrics are optional on drafts.
ALTER TABLE public.affiliate_products
  ADD COLUMN IF NOT EXISTS amazon_rating numeric(2,1),
  ADD COLUMN IF NOT EXISTS amazon_review_count integer,
  ADD COLUMN IF NOT EXISTS amazon_monthly_bought integer,
  ADD COLUMN IF NOT EXISTS amazon_data_checked_at date;

ALTER TABLE public.affiliate_products
  ADD CONSTRAINT affiliate_products_amazon_rating_range
  CHECK (amazon_rating IS NULL OR (amazon_rating >= 0 AND amazon_rating <= 5));

ALTER TABLE public.affiliate_products
  ADD CONSTRAINT affiliate_products_amazon_review_count_nonnegative
  CHECK (amazon_review_count IS NULL OR amazon_review_count >= 0);

ALTER TABLE public.affiliate_products
  ADD CONSTRAINT affiliate_products_amazon_monthly_bought_nonnegative
  CHECK (amazon_monthly_bought IS NULL OR amazon_monthly_bought >= 0);

CREATE INDEX IF NOT EXISTS affiliate_products_products_category_quality_idx
  ON public.affiliate_products (section, status, category, amazon_rating DESC, amazon_monthly_bought DESC)
  WHERE section = 'products';
