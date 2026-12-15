import { Pool } from "pg";

export type BookShowcaseItem = {
  id: string; slug: string; source: "own" | "affiliate"; title: string;
  description: string; image_url: string | null; views: number; clicks: number; created_at: string;
};
export type BookShowcaseCollections = {
  ownFeatured: BookShowcaseItem[]; ownRecent: BookShowcaseItem[]; ownRemaining: BookShowcaseItem[];
  affiliateFeatured: BookShowcaseItem[]; affiliateRecent: BookShowcaseItem[]; affiliateRemaining: BookShowcaseItem[];
};
let pool: Pool | undefined;
function db() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}

// A daily deterministic shuffle keeps zero-engagement books rotating without
// changing their order on every server render. Real engagement always wins.
function dailyShuffleKey(item: BookShowcaseItem, day: string) {
  const input = day + ":" + item.slug;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function splitCollection(items: BookShowcaseItem[]) {
  const day = new Date().toISOString().slice(0, 10);
  const byEngagement = [...items].sort((a,b) =>
    (b.clicks * 3 + b.views) - (a.clicks * 3 + a.views) ||
    b.clicks - a.clicks || b.views - a.views ||
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  const engaged = byEngagement.filter(item => item.views > 0 || item.clicks > 0);
  const randomFallback = items
    .filter(item => item.views === 0 && item.clicks === 0)
    .sort((a,b) => dailyShuffleKey(a, day) - dailyShuffleKey(b, day));
  // Always fill up to five featured slots when at least five books exist.
  // Books with real activity replace fallback picks immediately.
  const featured = [...engaged.slice(0,5), ...randomFallback.slice(0, Math.max(0, 5 - Math.min(5, engaged.length)))].slice(0,5);
  const featuredKeys = new Set(featured.map(item => item.slug));
  const newest = [...items].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const recent = newest.filter(item => !featuredKeys.has(item.slug)).slice(0,5);
  const selectedKeys = new Set([...featured,...recent].map(item => item.slug));
  return { featured, recent, remaining: newest.filter(item => !selectedKeys.has(item.slug)) };
}

/** Rank published books by the last 30 days of engagement, filling empty featured slots with a daily shuffle. */
export async function getBookShowcaseCollections(): Promise<BookShowcaseCollections> {
  const client = db();
  const empty: BookShowcaseCollections = { ownFeatured:[], ownRecent:[], ownRemaining:[], affiliateFeatured:[], affiliateRecent:[], affiliateRemaining:[] };
  if (!client) return empty;
  try {
    const result = await client.query(
      `WITH books AS (
        SELECT p.id::text AS id,p.slug,'own'::text AS source,
               COALESCE(NULLIF(p.title_en,''),p.title) AS title,
               COALESCE(NULLIF(p.short_description_en,''),p.short_description) AS description,
               p.image_urls->>0 AS image_url,p.created_at
          FROM public.products p JOIN public.brands b ON b.id=p.brand_id
         WHERE p.status='published' AND p.product_type='book' AND b.slug='mohand-osman'
        UNION ALL
        SELECT p.id::text AS id,p.slug,'affiliate'::text AS source,
               COALESCE(NULLIF(p.title_en,''),p.title) AS title,
               COALESCE(NULLIF(p.description_en,''),p.description) AS description,
               p.image_url,p.created_at
          FROM public.affiliate_products p
         WHERE p.status='published' AND p.section='books'
      ), stats AS (
        SELECT source_type,source_slug,
               COUNT(*) FILTER (WHERE event_type='book_view')::int AS views,
               COUNT(*) FILTER (WHERE event_type='amazon_click')::int AS clicks
          FROM public.book_engagement_events
         WHERE created_at >= now() - interval '30 days'
         GROUP BY source_type,source_slug
      )
      SELECT books.*,COALESCE(stats.views,0)::int AS views,COALESCE(stats.clicks,0)::int AS clicks
        FROM books LEFT JOIN stats ON stats.source_type=books.source AND stats.source_slug=books.slug
       ORDER BY books.source,books.created_at DESC`
    );
    const ownGroups = splitCollection(result.rows.filter(item => item.source === "own") as BookShowcaseItem[]);
    const affiliateGroups = splitCollection(result.rows.filter(item => item.source === "affiliate") as BookShowcaseItem[]);
    return {
      ownFeatured:ownGroups.featured, ownRecent:ownGroups.recent, ownRemaining:ownGroups.remaining,
      affiliateFeatured:affiliateGroups.featured, affiliateRecent:affiliateGroups.recent, affiliateRemaining:affiliateGroups.remaining,
    };
  } catch (error) {
    const code = (error as {code?:string}).code;
    if (code === "42P01" || code === "42703") return empty;
    throw error;
  }
}

export type BookHighlightItem = BookShowcaseItem & { featured:boolean; featured_order:number };
export async function listAdminBookHighlights(): Promise<BookHighlightItem[]> {
  const client=db(); if(!client) return [];
  const result=await client.query(
    `SELECT p.id::text AS id,p.slug,'own'::text AS source,
            COALESCE(NULLIF(p.title_en,''),p.title) AS title,
            COALESCE(NULLIF(p.short_description_en,''),p.short_description) AS description,
            p.image_urls->>0 AS image_url,p.featured,p.featured_order,p.created_at,0::int AS views,0::int AS clicks
       FROM public.products p JOIN public.brands b ON b.id=p.brand_id
      WHERE p.product_type='book' AND b.slug='mohand-osman'
      UNION ALL
     SELECT p.id::text AS id,p.slug,'affiliate'::text AS source,
            COALESCE(NULLIF(p.title_en,''),p.title) AS title,
            COALESCE(NULLIF(p.description_en,''),p.description) AS description,
            p.image_url,p.featured,p.featured_order,p.created_at,0::int,0::int
       FROM public.affiliate_products p WHERE p.section='books'
      ORDER BY featured DESC,featured_order ASC,title ASC`
  );
  return result.rows as BookHighlightItem[];
}
