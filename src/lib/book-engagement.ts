import { Pool } from "pg";

export type BookHighlightItem = {
  id: string;
  slug: string;
  source: "own" | "affiliate";
  title: string;
  description: string;
  image_url: string | null;
  featured: boolean;
  featured_order: number;
  views: number;
  clicks: number;
};

let pool: Pool | undefined;
function db() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}

export async function getHomepageBookCollections(): Promise<{ featured: BookHighlightItem[]; mostViewed: BookHighlightItem[]; mostClicked: BookHighlightItem[] }> {
  const client = db();
  if (!client) return { featured: [], mostViewed: [], mostClicked: [] };
  try {
    const result = await client.query(
      `WITH books AS (
        SELECT p.id::text AS id,p.slug,'own'::text AS source,
               COALESCE(NULLIF(p.title_en,''),p.title) AS title,
               COALESCE(NULLIF(p.short_description_en,''),p.short_description) AS description,
               p.image_urls->>0 AS image_url,p.featured,p.featured_order,p.created_at
          FROM public.products p JOIN public.brands b ON b.id=p.brand_id
         WHERE p.status='published' AND p.product_type='book' AND b.slug='mohand-osman'
        UNION ALL
        SELECT p.id::text AS id,p.slug,'affiliate'::text AS source,
               COALESCE(NULLIF(p.title_en,''),p.title) AS title,
               COALESCE(NULLIF(p.description_en,''),p.description) AS description,
               p.image_url,p.featured,p.featured_order,p.created_at
          FROM public.affiliate_products p
         WHERE p.status='published' AND p.section='books'
      ), stats AS (
        SELECT source_type,source_slug,
               COUNT(*) FILTER (WHERE event_type='book_view')::int AS views,
               COUNT(*) FILTER (WHERE event_type='amazon_click')::int AS clicks
          FROM public.book_engagement_events
         GROUP BY source_type,source_slug
      )
      SELECT books.*,COALESCE(stats.views,0)::int AS views,COALESCE(stats.clicks,0)::int AS clicks
        FROM books LEFT JOIN stats ON stats.source_type=books.source AND stats.source_slug=books.slug
       ORDER BY books.featured DESC,books.featured_order ASC,books.created_at DESC`
    );
    const items = result.rows as BookHighlightItem[];
    return {
      featured: items.filter(item => item.featured).slice(0, 5),
      mostViewed: [...items].filter(item => item.views > 0).sort((a,b) => b.views-a.views || b.clicks-a.clicks).slice(0, 5),
      mostClicked: [...items].filter(item => item.clicks > 0).sort((a,b) => b.clicks-a.clicks || b.views-a.views).slice(0, 5),
    };
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "42P01" || code === "42703") return { featured: [], mostViewed: [], mostClicked: [] };
    throw error;
  }
}

export async function listAdminBookHighlights(): Promise<BookHighlightItem[]> {
  const client = db();
  if (!client) return [];
  const result = await client.query(
    `SELECT p.id::text AS id,p.slug,'own'::text AS source,
            COALESCE(NULLIF(p.title_en,''),p.title) AS title,
            COALESCE(NULLIF(p.short_description_en,''),p.short_description) AS description,
            p.image_urls->>0 AS image_url,p.featured,p.featured_order,0::int AS views,0::int AS clicks
       FROM public.products p JOIN public.brands b ON b.id=p.brand_id
      WHERE p.product_type='book' AND b.slug='mohand-osman'
      UNION ALL
     SELECT p.id::text AS id,p.slug,'affiliate'::text AS source,
            COALESCE(NULLIF(p.title_en,''),p.title) AS title,
            COALESCE(NULLIF(p.description_en,''),p.description) AS description,
            p.image_url,p.featured,p.featured_order,0::int,0::int
       FROM public.affiliate_products p WHERE p.section='books'
      ORDER BY featured DESC,featured_order ASC,title ASC`
  );
  return result.rows as BookHighlightItem[];
}
