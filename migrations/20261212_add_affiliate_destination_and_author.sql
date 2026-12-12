ALTER TABLE public.affiliate_products
  ADD COLUMN IF NOT EXISTS affiliate_url text,
  ADD COLUMN IF NOT EXISTS author text NOT NULL DEFAULT '';
