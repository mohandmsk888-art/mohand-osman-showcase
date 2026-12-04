-- Initial schema for Mohand Osman Showcase. Safe to apply repeatedly.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL CHECK (slug IN ('teeloom','mohand-osman')),
  display_name text NOT NULL,
  description text NOT NULL DEFAULT '',
  theme jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  brand_id uuid NOT NULL REFERENCES brands(id),
  product_type text NOT NULL CHECK (product_type IN ('tshirt','book')),
  title text NOT NULL,
  short_description text NOT NULL DEFAULT '',
  full_description text NOT NULL DEFAULT '',
  image_urls jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(image_urls)='array'),
  amazon_url text,
  amazon_market text CHECK (amazon_market IS NULL OR amazon_market IN ('amazon.eg','amazon.sa','amazon.ae','amazon.com','amazon.co.uk')),
  category text NOT NULL DEFAULT '',
  keywords text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  featured boolean NOT NULL DEFAULT false,
  tshirt_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  book_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((product_type='tshirt' AND (brand_id IN (SELECT id FROM brands WHERE slug='teeloom'))) OR product_type='book')
);

CREATE INDEX IF NOT EXISTS products_brand_status_idx ON products(brand_id,status);
CREATE INDEX IF NOT EXISTS products_featured_idx ON products(featured) WHERE status='published';
CREATE INDEX IF NOT EXISTS products_keywords_idx ON products USING gin(keywords);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  consent_at timestamptz NOT NULL,
  consent_source text NOT NULL DEFAULT 'website',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','unsubscribed')),
  confirmation_token_hash text,
  unsubscribe_token_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_email_lower_unique ON newsletter_subscribers (lower(email));

INSERT INTO brands (slug,display_name,description,theme) VALUES
('teeloom','TeeLoom','تصاميم تيشيرتات عصرية مستقلة', '{"primary":"#202020","accent":"#F28B32"}'),
('mohand-osman','Mohand Osman','كتب وأعمال أدبية', '{"primary":"#1C3451","accent":"#EEE2CE"}')
ON CONFLICT (slug) DO NOTHING;
