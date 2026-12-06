import { Pool } from "pg";
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";

export type AdminStats = {
  storageUsed: number | null;
  storageLimit: number;
  onlineVisitors: number | null;
  totalVisitors: number | null;
  pageViews: number | null;
};

const STORAGE_LIMIT = 5_000_000_000;
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}

async function getStorageBytes(): Promise<number | null> {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION;
  if (!endpoint || !accessKeyId || !secretAccessKey || !region) return null;
  const client = new S3Client({ region, endpoint, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey } });
  try {
    let bytes = 0;
    let token: string | undefined;
    do {
      const result = await client.send(new ListObjectsV2Command({
        Bucket: "showcase-images",
        ContinuationToken: token,
      }));
      bytes += (result.Contents || []).reduce((sum, object) => sum + (object.Size || 0), 0);
      token = result.IsTruncated ? result.NextContinuationToken : undefined;
    } while (token);
    return bytes;
  } catch (error) {
    console.error("Admin storage usage check failed", error instanceof Error ? error.message : "unknown error");
    return null;
  } finally {
    client.destroy();
  }
}

export async function getAdminStats(): Promise<AdminStats> {
  const [storageUsed, visitorResult] = await Promise.all([
    getStorageBytes(),
    (async () => {
      const db = getPool();
      if (!db) return null;
      try {
        const result = await db.query(`SELECT
          COUNT(*)::int AS total_visitors,
          COALESCE(SUM(page_views), 0)::bigint AS page_views,
          COUNT(*) FILTER (WHERE last_seen > now() - interval '2 minutes')::int AS online_visitors
          FROM public.site_visitor_stats`);
        return result.rows[0] || null;
      } catch (error) {
        console.error("Admin visitor stats query failed", error instanceof Error ? error.message : "unknown error");
        return null;
      }
    })(),
  ]);
  return {
    storageUsed,
    storageLimit: STORAGE_LIMIT,
    onlineVisitors: visitorResult ? Number(visitorResult.online_visitors) : null,
    totalVisitors: visitorResult ? Number(visitorResult.total_visitors) : null,
    pageViews: visitorResult ? Number(visitorResult.page_views) : null,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i++) {
    value /= 1024;
    unit = units[i];
  }
  return value.toFixed(2) + " " + unit;
}
