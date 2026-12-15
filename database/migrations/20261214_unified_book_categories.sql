-- Unified book taxonomy. Own books and affiliate books keep separate product tables.
CREATE TABLE IF NOT EXISTS public.book_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text,
  description_en text,
  parent_id uuid REFERENCES public.book_categories(id) ON DELETE RESTRICT,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT book_categories_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
CREATE INDEX IF NOT EXISTS book_categories_parent_sort_idx ON public.book_categories(parent_id, sort_order, name_en);

CREATE TABLE IF NOT EXISTS public.book_product_categories (
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.book_categories(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (product_id, category_id)
);
CREATE INDEX IF NOT EXISTS book_product_categories_category_idx ON public.book_product_categories(category_id, product_id);

CREATE TABLE IF NOT EXISTS public.affiliate_book_categories (
  affiliate_product_id uuid NOT NULL REFERENCES public.affiliate_products(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.book_categories(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (affiliate_product_id, category_id)
);
CREATE INDEX IF NOT EXISTS affiliate_book_categories_category_idx ON public.affiliate_book_categories(category_id, affiliate_product_id);

INSERT INTO public.book_categories (slug, name_en, sort_order)
VALUES
  ('fiction-literature', 'Fiction & Literature', 10),
  ('childrens-books', 'Children''s Books', 20),
  ('education-learning', 'Education & Learning', 30),
  ('puzzles-brain-games', 'Puzzles & Brain Games', 40),
  ('art-coloring-creativity', 'Art, Coloring & Creativity', 50),
  ('cooking-food', 'Cooking & Food', 60),
  ('health-wellness', 'Health & Wellness', 70),
  ('journals-personal-growth', 'Journals & Personal Growth', 80),
  ('astrology-spirituality', 'Astrology & Spirituality', 90)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.book_categories (slug, name_en, parent_id, sort_order)
SELECT child.slug, child.name_en, parent.id, child.sort_order
FROM (VALUES
  ('fantasy', 'Fantasy', 'fiction-literature', 10),
  ('romance', 'Romance', 'fiction-literature', 20),
  ('historical-fiction', 'Historical Fiction', 'fiction-literature', 30),
  ('contemporary-fiction', 'Contemporary Fiction', 'fiction-literature', 40),
  ('science-fiction', 'Science Fiction', 'fiction-literature', 50),
  ('picture-books', 'Picture Books', 'childrens-books', 10),
  ('graphic-novels', 'Graphic Novels', 'childrens-books', 20),
  ('middle-grade', 'Middle Grade', 'childrens-books', 30),
  ('childrens-humor', 'Humor', 'childrens-books', 40),
  ('workbooks', 'Workbooks', 'education-learning', 10),
  ('creative-writing', 'Creative Writing', 'education-learning', 20),
  ('sudoku', 'Sudoku', 'puzzles-brain-games', 10),
  ('logic-puzzles', 'Logic Puzzles', 'puzzles-brain-games', 20),
  ('coloring-books', 'Coloring Books', 'art-coloring-creativity', 10),
  ('beauty-makeup', 'Beauty & Makeup', 'art-coloring-creativity', 20),
  ('healthy-cooking', 'Healthy Cooking', 'cooking-food', 10),
  ('cookbooks', 'Cookbooks', 'cooking-food', 20),
  ('health-tracking', 'Health Tracking', 'health-wellness', 10),
  ('mindfulness', 'Mindfulness', 'health-wellness', 20),
  ('journaling', 'Journaling', 'journals-personal-growth', 10),
  ('self-reflection', 'Self-Reflection', 'journals-personal-growth', 20),
  ('personal-development', 'Personal Development', 'journals-personal-growth', 30),
  ('astrology-workbooks', 'Astrology Workbooks', 'astrology-spirituality', 10)
) AS child(slug, name_en, parent_slug, sort_order)
JOIN public.book_categories parent ON parent.slug = child.parent_slug
ON CONFLICT (slug) DO NOTHING;
