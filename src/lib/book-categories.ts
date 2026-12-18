import { Pool } from "pg";

export type BookCategory = {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string | null;
  description_en: string | null;
  parent_id: string | null;
  parent_slug: string | null;
  parent_name_en: string | null;
  sort_order: number;
  is_active: boolean;
};

let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: { rejectUnauthorized: false } });
  return pool;
}

export async function listBookCategories(activeOnly = true): Promise<BookCategory[]> {
  const db = getPool();
  if (!db) return [];
  try {
    const result = await db.query(
      `SELECT c.id, c.slug, c.name_en, c.name_ar, c.description_en, c.parent_id,
              p.slug AS parent_slug, p.name_en AS parent_name_en, c.sort_order, c.is_active
         FROM public.book_categories c
         LEFT JOIN public.book_categories p ON p.id = c.parent_id
        ${activeOnly ? "WHERE c.is_active = true AND c.parent_id IS NULL" : ""}
        ORDER BY COALESCE(p.sort_order, c.sort_order), p.name_en NULLS FIRST, c.sort_order, c.name_en`
    );
    return result.rows as BookCategory[];
  } catch (error) {
    // The category migration is intentionally separate from deployment.
    // Keep pre-migration builds and existing pages available until it is applied.
    if ((error as { code?: string }).code === "42P01") return [];
    throw error;
  }
}

export async function listProductBookCategoryIds(productId: string): Promise<string[]> {
  const db = getPool();
  if (!db) return [];
  try {
    const result = await db.query(
      `SELECT DISTINCT COALESCE(parent.id, category.id) AS category_id FROM public.book_product_categories link JOIN public.book_categories category ON category.id = link.category_id LEFT JOIN public.book_categories parent ON parent.id = category.parent_id WHERE link.product_id = $1 ORDER BY category_id`,
      [productId]
    );
    return result.rows.map(row => String(row.category_id));
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") return [];
    throw error;
  }
}

export async function listAffiliateBookCategoryIds(affiliateProductId: string): Promise<string[]> {
  const db = getPool();
  if (!db) return [];
  try {
    const result = await db.query(
      `SELECT DISTINCT COALESCE(parent.id, category.id) AS category_id FROM public.affiliate_book_categories link JOIN public.book_categories category ON category.id = link.category_id LEFT JOIN public.book_categories parent ON parent.id = category.parent_id WHERE link.affiliate_product_id = $1 ORDER BY category_id`,
      [affiliateProductId]
    );
    return result.rows.map(row => String(row.category_id));
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") return [];
    throw error;
  }
}

export async function replaceProductBookCategories(productId: string, categoryIds: string[]): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL is not configured");
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM public.book_product_categories WHERE product_id = $1", [productId]);
    // A deliberate manual category save takes ownership of the complete selection.
    await client.query("DELETE FROM public.book_category_assignment_sources WHERE source_type = 'own' AND source_id = $1", [productId]);
    if (categoryIds.length) {
      await client.query(
        `INSERT INTO public.book_product_categories (product_id, category_id)
         SELECT $1, selected.id
           FROM public.book_categories selected
           JOIN public.products product ON product.id = $1 AND product.product_type = 'book'
          WHERE selected.id = ANY($2::uuid[]) AND selected.is_active = true AND selected.parent_id IS NULL
         ON CONFLICT DO NOTHING`,
        [productId, [...new Set(categoryIds)]]
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function replaceAffiliateBookCategories(affiliateProductId: string, categoryIds: string[]): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL is not configured");
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM public.affiliate_book_categories WHERE affiliate_product_id = $1", [affiliateProductId]);
    // A deliberate manual category save takes ownership of the complete selection.
    await client.query("DELETE FROM public.book_category_assignment_sources WHERE source_type = 'affiliate' AND source_id = $1", [affiliateProductId]);
    if (categoryIds.length) {
      await client.query(
        `INSERT INTO public.affiliate_book_categories (affiliate_product_id, category_id)
         SELECT product.id, selected.id
           FROM public.affiliate_products product
           JOIN public.book_categories selected ON selected.id = ANY($2::uuid[]) AND selected.is_active = true AND selected.parent_id IS NULL
          WHERE product.id = $1 AND product.section = 'books'
         ON CONFLICT DO NOTHING`,
        [affiliateProductId, [...new Set(categoryIds)]]
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export type BookCategoryListingItem = {
  slug: string;
  title: string;
  description: string;
  image_url: string | null;
  source: "own" | "affiliate";
  affiliate_url?: string | null;
};

export async function getBookCategoryBySlug(slug: string): Promise<BookCategory | null> {
  const db = getPool();
  if (!db) return null;
  try {
    const result = await db.query(
      `SELECT root.id, root.slug, root.name_en, root.name_ar, root.description_en, root.parent_id,
              NULL::text AS parent_slug, NULL::text AS parent_name_en, root.sort_order, root.is_active
         FROM public.book_categories requested
         JOIN public.book_categories root ON root.id = COALESCE(requested.parent_id, requested.id)
        WHERE requested.slug = $1 AND requested.is_active = true AND root.is_active = true
        LIMIT 1`,
      [slug]
    );
    return (result.rows[0] as BookCategory | undefined) ?? null;
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") return null;
    throw error;
  }
}

export async function listBooksForCategory(categoryId: string): Promise<BookCategoryListingItem[]> {
  const db = getPool();
  if (!db) return [];
  try {
    const [own, affiliate] = await Promise.all([
      db.query(
      `SELECT DISTINCT p.slug, COALESCE(NULLIF(p.title_en, ''), p.title) AS title,
              COALESCE(NULLIF(p.short_description_en, ''), p.short_description) AS description,
              p.image_urls->>0 AS image_url, p.featured, p.created_at
         FROM public.book_product_categories link
         JOIN public.book_categories assigned_category ON assigned_category.id = link.category_id
         JOIN public.products p ON p.id = link.product_id
         JOIN public.brands b ON b.id = p.brand_id
        WHERE (link.category_id = $1 OR assigned_category.parent_id = $1)
          AND p.status = 'published' AND p.product_type = 'book' AND b.slug = 'mohand-osman'
        ORDER BY p.featured DESC, p.created_at DESC`,
      [categoryId]
      ),
      db.query(
      `SELECT DISTINCT p.slug, COALESCE(NULLIF(p.title_en, ''), p.title) AS title,
              COALESCE(NULLIF(p.description_en, ''), p.description) AS description,
              p.image_url, p.affiliate_url, p.featured, p.created_at
         FROM public.affiliate_book_categories link
         JOIN public.book_categories assigned_category ON assigned_category.id = link.category_id
         JOIN public.affiliate_products p ON p.id = link.affiliate_product_id
        WHERE (link.category_id = $1 OR assigned_category.parent_id = $1)
          AND p.status = 'published' AND p.section = 'books'
        ORDER BY p.featured DESC, p.created_at DESC`,
      [categoryId]
      ),
    ]);
    return [
      ...own.rows.map(row => ({ ...row, source: "own" as const })),
      ...affiliate.rows.map(row => ({ ...row, source: "affiliate" as const })),
    ];
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") return [];
    throw error;
  }
}
export type AdminBookCategoryTarget = {
  id: string;
  slug: string;
  title: string;
  source: "own" | "affiliate";
};

export async function listAdminBookCategoryTargets(): Promise<AdminBookCategoryTarget[]> {
  const db = getPool();
  if (!db) return [];
  const own = await db.query(
    `SELECT p.id::text AS id, p.slug, COALESCE(NULLIF(p.title_en, ''), p.title) AS title
       FROM public.products p JOIN public.brands b ON b.id = p.brand_id
      WHERE p.product_type = 'book' AND b.slug = 'mohand-osman'
      ORDER BY p.created_at DESC`
  );
  const affiliate = await db.query(
    `SELECT id::text AS id, slug, COALESCE(NULLIF(title_en, ''), title) AS title
       FROM public.affiliate_products WHERE section = 'books'
      ORDER BY created_at DESC`
  );
  return [
    ...own.rows.map(row => ({ ...row, source: "own" as const })),
    ...affiliate.rows.map(row => ({ ...row, source: "affiliate" as const })),
  ];
}


export type AdminBookCategoryAssignment = {
  source: "own" | "affiliate";
  slug: string;
  name_en: string;
  parent_name_en: string | null;
};

/** Category assignments for the admin catalogue, including automatic and manual links. */
export async function listAdminBookCategoryAssignments(): Promise<AdminBookCategoryAssignment[]> {
  const db = getPool();
  if (!db) return [];
  const own = await db.query(
    `SELECT DISTINCT 'own'::text AS source, p.slug, COALESCE(parent.name_en, c.name_en) AS name_en, NULL::text AS parent_name_en
       FROM public.book_product_categories link
       JOIN public.book_categories c ON c.id = link.category_id
       LEFT JOIN public.book_categories parent ON parent.id = c.parent_id
       JOIN public.products p ON p.id = link.product_id
       JOIN public.brands b ON b.id = p.brand_id
      WHERE p.product_type = 'book' AND b.slug = 'mohand-osman'
      ORDER BY p.slug, name_en`
  );
  const affiliate = await db.query(
    `SELECT DISTINCT 'affiliate'::text AS source, p.slug, COALESCE(parent.name_en, c.name_en) AS name_en, NULL::text AS parent_name_en
       FROM public.affiliate_book_categories link
       JOIN public.book_categories c ON c.id = link.category_id
       LEFT JOIN public.book_categories parent ON parent.id = c.parent_id
       JOIN public.affiliate_products p ON p.id = link.affiliate_product_id
      WHERE p.section = 'books'
      ORDER BY p.slug, name_en`
  );
  return [...own.rows, ...affiliate.rows] as AdminBookCategoryAssignment[];
}
