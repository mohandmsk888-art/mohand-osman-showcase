-- Book engagement analytics and manual homepage priority.
-- Additive only: existing book records and category assignments are preserved.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS featured_order integer NOT NULL DEFAULT 1000;

ALTER TABLE public.affiliate_products
  ADD COLUMN IF NOT EXISTS featured_order integer NOT NULL DEFAULT 1000;

CREATE TABLE IF NOT EXISTS public.book_engagement_events (
  id bigserial PRIMARY KEY,
  source_type text NOT NULL CHECK (source_type IN ('own','affiliate')),
  source_slug text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('book_view','amazon_click')),
  visitor_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS book_engagement_events_rank_idx
  ON public.book_engagement_events (source_type, source_slug, event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS book_engagement_events_created_idx
  ON public.book_engagement_events (created_at DESC);
