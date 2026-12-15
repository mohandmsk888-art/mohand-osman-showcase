-- Add the remaining approved child categories before assigning products.
INSERT INTO public.book_categories (slug, name_en, parent_id, sort_order)
SELECT child.slug, child.name_en, parent.id, child.sort_order
FROM (VALUES
  ('lit-rpg', 'LitRPG', 'fiction-literature', 60),
  ('womens-fiction', 'Women''s Fiction', 'fiction-literature', 70),
  ('literary-fiction', 'Literary Fiction', 'fiction-literature', 80),
  ('history-mythology', 'History & Mythology', 'fiction-literature', 90),
  ('emotional-learning', 'Emotional Learning', 'childrens-books', 50),
  ('christmas-holiday', 'Christmas & Holiday', 'childrens-books', 60),
  ('celebrity-cookbooks', 'Celebrity Cookbooks', 'cooking-food', 30),
  ('childrens-cooking', 'Children''s Cooking', 'cooking-food', 40),
  ('creativity', 'Creativity', 'art-coloring-creativity', 30),
  ('self-care-journals', 'Self-Care Journals', 'journals-personal-growth', 40)
) AS child(slug, name_en, parent_slug, sort_order)
JOIN public.book_categories parent ON parent.slug = child.parent_slug
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.book_categories (slug, name_en, parent_id, sort_order)
SELECT 'world-war-ii-fiction', 'World War II Fiction', parent.id, 50
FROM public.book_categories parent
WHERE parent.slug = 'historical-fiction'
ON CONFLICT (slug) DO NOTHING;

-- Own KDP books: link by stable product slug, never by mutable title.
INSERT INTO public.book_product_categories (product_id, category_id)
SELECT p.id, c.id
FROM (VALUES
  ('astro-chart-workbook','astrology-spirituality'),
  ('astro-chart-workbook','astrology-workbooks'),
  ('astro-chart-workbook','workbooks'),
  ('sudoku-mindquest','puzzles-brain-games'),
  ('sudoku-mindquest','sudoku'),
  ('blood-sugar-log-book','health-wellness'),
  ('blood-sugar-log-book','health-tracking'),
  ('viking-coloring-book','art-coloring-creativity'),
  ('viking-coloring-book','coloring-books'),
  ('viking-coloring-book','history-mythology'),
  ('makeup-face','art-coloring-creativity'),
  ('makeup-face','beauty-makeup'),
  ('calm-mind','journals-personal-growth'),
  ('calm-mind','mindfulness'),
  ('calm-mind','self-care-journals'),
  ('space-release-empty','journals-personal-growth'),
  ('space-release-empty','journaling'),
  ('space-release-empty','self-reflection'),
  ('from-idea-to-story','education-learning'),
  ('from-idea-to-story','creative-writing'),
  ('from-idea-to-story','workbooks')
) AS assignment(product_slug, category_slug)
JOIN public.products p ON p.slug = assignment.product_slug AND p.product_type = 'book'
JOIN public.brands b ON b.id = p.brand_id AND b.slug = 'mohand-osman'
JOIN public.book_categories c ON c.slug = assignment.category_slug
ON CONFLICT DO NOTHING;

-- Amazon affiliate books: use the separate affiliate table and its own join table.
INSERT INTO public.affiliate_book_categories (affiliate_product_id, category_id)
SELECT p.id, c.id
FROM (VALUES
  ('a-court-of-splintered-harmony','fantasy'),
  ('a-court-of-splintered-harmony','romance'),
  ('dog-man-a-sprinkle-in-time','childrens-books'),
  ('dog-man-a-sprinkle-in-time','graphic-novels'),
  ('dog-man-a-sprinkle-in-time','childrens-humor'),
  ('dungeon-crawler-carl','fantasy'),
  ('dungeon-crawler-carl','science-fiction'),
  ('dungeon-crawler-carl','lit-rpg'),
  ('fight-or-flight','childrens-books'),
  ('fight-or-flight','middle-grade'),
  ('fight-or-flight','childrens-humor'),
  ('from-crook-to-cook','cooking-food'),
  ('from-crook-to-cook','celebrity-cookbooks'),
  ('grumpy-monkey','picture-books'),
  ('grumpy-monkey','emotional-learning'),
  ('how-the-grinch-stole-christmas','childrens-books'),
  ('how-the-grinch-stole-christmas','christmas-holiday'),
  ('mandy-s-gourmet-salads','cooking-food'),
  ('mandy-s-gourmet-salads','healthy-cooking'),
  ('mur-doku','puzzles-brain-games'),
  ('mur-doku','logic-puzzles'),
  ('peculiar-stars','romance'),
  ('peculiar-stars','contemporary-fiction'),
  ('the-calamity-club','historical-fiction'),
  ('the-calamity-club','womens-fiction'),
  ('the-complete-cookbook-for-young-chefs','cooking-food'),
  ('the-complete-cookbook-for-young-chefs','childrens-cooking'),
  ('the-complete-cookbook-for-young-chefs','education-learning'),
  ('the-day-the-crayons-quit','picture-books'),
  ('the-day-the-crayons-quit','childrens-humor'),
  ('the-day-the-crayons-quit','creativity'),
  ('the-nightingale','historical-fiction'),
  ('the-nightingale','world-war-ii-fiction'),
  ('theo-of-golden','contemporary-fiction'),
  ('theo-of-golden','literary-fiction')
) AS assignment(product_slug, category_slug)
JOIN public.affiliate_products p ON p.slug = assignment.product_slug AND p.section = 'books'
JOIN public.book_categories c ON c.slug = assignment.category_slug
ON CONFLICT DO NOTHING;
