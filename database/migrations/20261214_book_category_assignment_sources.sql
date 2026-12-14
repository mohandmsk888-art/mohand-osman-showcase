CREATE TABLE IF NOT EXISTS public.book_category_assignment_sources (
  source_type text NOT NULL CHECK (source_type IN ('own','affiliate')),
  source_id uuid NOT NULL,
  category_id uuid NOT NULL REFERENCES public.book_categories(id) ON DELETE CASCADE,
  source text NOT NULL CHECK (source IN ('amazon','description','both')),
  amazon_categories text[] NOT NULL DEFAULT '{}',
  confidence numeric(4,3) NOT NULL DEFAULT 0.800 CHECK (confidence >= 0 AND confidence <= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_type, source_id, category_id)
);
CREATE INDEX IF NOT EXISTS book_category_assignment_sources_category_idx
  ON public.book_category_assignment_sources(category_id);
