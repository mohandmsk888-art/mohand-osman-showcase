import type { Metadata } from "next";
import {notFound} from "next/navigation";
import {AmazonRedirect} from "@/components/amazon-redirect";

export const metadata: Metadata = {
  title: "Opening Amazon",
  robots: { index: false, follow: true },
};

const AMAZON_HOST=/^(?:(?:www\\.)?amazon\\.(?:com|com\\.eg|co\\.uk|de|fr|it|es|ca|com\\.au|co\\.jp|in|ae|sa|nl|se|pl|com\\.mx|com\\.br)|(?:www\\.)?amzn\\.to|(?:www\\.)?link\\.amazon)$/i;

export default async function AmazonRedirectPage({searchParams}:{searchParams:Promise<{url?:string;bookSlug?:string;bookSource?:string}>}) {
  const {url,bookSlug,bookSource}=await searchParams;
  let destination="";
  try {
    const parsed=new URL(url||"");
    if(parsed.protocol!=="https:"||!AMAZON_HOST.test(parsed.hostname)) notFound();
    const shortLink=/^(?:www\\.)?(?:amzn\\.to|link\\.amazon)$/i.test(parsed.hostname);
    const tag=process.env.AMAZON_ASSOCIATES_TAG?.trim();
    if(!shortLink && tag && /^[A-Za-z0-9-]+$/.test(tag) && !parsed.searchParams.has("tag")) parsed.searchParams.set("tag",tag);
    destination=parsed.toString();
  } catch { notFound(); }
  const validSlug=typeof bookSlug==="string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(bookSlug) ? bookSlug : undefined;
  const validSource=bookSource==="own" || bookSource==="affiliate" ? bookSource : undefined;
  return <AmazonRedirect destination={destination} bookSlug={validSlug} bookSource={validSource}/>;
}