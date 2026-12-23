CREATE TABLE IF NOT EXISTS public.amazon_earnings_imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL CHECK (source IN ('kdp','associates_books','associates_products')),
  currency char(3) NOT NULL,
  earned numeric(14,2) NOT NULL DEFAULT 0,
  paid numeric(14,2) NOT NULL DEFAULT 0,
  pending numeric(14,2) NOT NULL DEFAULT 0,
  report_label text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  content_hash char(64) NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source, content_hash)
);
CREATE INDEX IF NOT EXISTS amazon_earnings_imports_source_date_idx
  ON public.amazon_earnings_imports (source, imported_at DESC);
