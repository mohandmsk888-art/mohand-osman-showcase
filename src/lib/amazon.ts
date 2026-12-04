import { verifiedAmazonUrl } from "@/lib/products";

/** Adds the optional marketplace tracking tag after the site owner is approved. */
export function amazonProductUrl(value: string | null): string | null {
  const verified = verifiedAmazonUrl(value);
  if (!verified) return null;
  const tag = process.env.AMAZON_ASSOCIATES_TAG?.trim();
  if (!tag || !/^[A-Za-z0-9-]+$/.test(tag)) return verified;
  const url = new URL(verified);
  url.searchParams.set("tag", tag);
  return url.toString();
}
