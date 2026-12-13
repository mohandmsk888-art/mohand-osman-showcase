import {notFound} from "next/navigation";
import {AmazonRedirect} from "@/components/amazon-redirect";

const AMAZON_HOST=/^(?:(?:www\\.)?amazon\\.(?:com|com\\.eg|co\\.uk|de|fr|it|es|ca|com\\.au|co\\.jp|in|ae|sa|nl|se|pl|com\\.mx|com\\.br)|(?:www\\.)?amzn\\.to|(?:www\\.)?link\\.amazon)$/i;

export default async function AmazonRedirectPage({searchParams}:{searchParams:Promise<{url?:string}>}) {
  const {url}=await searchParams;
  let destination="";
  try {
    const parsed=new URL(url||"");
    if(parsed.protocol!=="https:"||!AMAZON_HOST.test(parsed.hostname)) notFound();
    const shortLink=/^(?:www\\.)?(?:amzn\\.to|link\\.amazon)$/i.test(parsed.hostname);
    const tag=process.env.AMAZON_ASSOCIATES_TAG?.trim();
    if(!shortLink && tag && /^[A-Za-z0-9-]+$/.test(tag) && !parsed.searchParams.has("tag")) parsed.searchParams.set("tag",tag);
    destination=parsed.toString();
  } catch {
    notFound();
  }
  return <AmazonRedirect destination={destination}/>;
}
