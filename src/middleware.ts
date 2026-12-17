import { NextRequest, NextResponse } from "next/server";

const PUBLIC_LOCALES = ["ar", "en"] as const;

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const firstSegment = pathname.split("/")[1];

  if (PUBLIC_LOCALES.includes(firstSegment as (typeof PUBLIC_LOCALES)[number])) {
    const locale = firstSegment;
    const internalUrl = request.nextUrl.clone();
    internalUrl.pathname = pathname.slice(locale.length + 1) || "/";
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-site-locale", locale);
    return NextResponse.rewrite(internalUrl, { request: { headers: requestHeaders } });
  }

  const locale = request.cookies.get("site_locale")?.value === "ar" ? "ar" : "en";
  const localizedUrl = request.nextUrl.clone();
  localizedUrl.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  localizedUrl.search = search;
  return NextResponse.redirect(localizedUrl, 308);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|4678924726954b2f8fe235f8971438bb\\.txt|go/amazon|admin(?:/|$)).*)"],
};
