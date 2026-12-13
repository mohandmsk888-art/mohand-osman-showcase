export function isValidIsbn(value: string): boolean {
  if (/^\d{13}$/.test(value)) {
    const sum = [...value.slice(0, 12)].reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
    return (10 - (sum % 10)) % 10 === Number(value[12]);
  }
  if (/^\d{9}[0-9X]$/i.test(value)) {
    const sum = [...value].reduce((total, digit, index) => total + (digit.toUpperCase() === "X" ? 10 : Number(digit)) * (10 - index), 0);
    return sum % 11 === 0;
  }
  return false;
}

export function extractIsbn(html: string): string {
  const candidates = [
    ...html.matchAll(/(?:ISBN(?:-1[03])?|isbn)\s*(?:[:：]|&nbsp;|\s)*([0-9X-]{10,20})/gi),
    ...html.matchAll(/["']isbn["']\s*:\s*["']([0-9X-]{10,20})["']/gi),
    ...html.matchAll(/itemprop=["']isbn["'][^>]*content=["']([0-9X-]{10,20})["']/gi),
    ...html.matchAll(/\b(97[89][0-9-]{10,17})\b/g),
  ].map(match => (match[1] || "").replace(/-/g, "").toUpperCase());
  return candidates.find(isValidIsbn) || "";
}

export function usableBookTitle(value: unknown): string {
  if (typeof value !== "string") return "";
  let title = value.replace(/\s+/g, " ").trim().slice(0, 300);
  title = title.replace(/^Amazon(?:\.com)?\s*[:|–—-]\s*/i, "").replace(/\s*[:|–—-]\s*Amazon(?:\.com)?$/i, "").trim();
  if (!title || /^(?:amazon(?:\.com)?|online shopping(?: for electronics.*)?)$/i.test(title)) return "";
  // Strip only unmistakable SEO/format suffixes; preserve legitimate colon titles.
  const marketingSuffix = /^(?:coloring|colouring|activity|workbook|work book|journal|planner|notebook|guide book|book for|the ultimate|a complete|super cute|cute and|cute &|for adults|for teens|for kids|for children|with over|featuring|includes)\b/i;
  const colon = title.indexOf(":");
  if (colon > 1 && marketingSuffix.test(title.slice(colon + 1).trim())) title = title.slice(0, colon).trim();
  return title;
}

export type BookClassification = "book" | "not_book" | "unverified";

export function classifyBookEvidence(input: {
  path: string;
  title: string;
  author: string;
  category: string;
  hasIsbn: boolean;
  hasBookSchema: boolean;
  hasBookFormat: boolean;
}): BookClassification {
  const pathLabel = input.path.replace(/[-_]+/g, " ");
  const title = input.title.toLowerCase();
  const category = input.category.toLowerCase();
  const explicitBookTerms = /\\b(book|paperback|hardcover|kindle|ebook|e book|novel|workbook|journal|coloring|colouring|textbook|guide|memoir|biography)\\b/i.test(pathLabel + " " + title);
  const explicitNonBookTerms = /\\b(guitar|strings?|nanoweb|acoustic|electric|instrument|headphones?|laptop|keyboard|mouse|camera|smartphone|phone case|charger|speaker|watch|shoes?|sneakers?|shirt|clothing|toy|game controller)\\b/i.test(pathLabel + " " + title);
  const nonBookCategory = /musical instruments|electronics|computers|cell phones|clothing|shoes|home improvement|sports & outdoors|toys & games|automotive|office products/i.test(category);
  const bookCategory = /books|literature|fiction|nonfiction|non-fiction|textbooks|children.?s books/i.test(category);

  if (nonBookCategory || (explicitNonBookTerms && !explicitBookTerms)) return "not_book";
  if (bookCategory || input.hasIsbn || input.hasBookSchema || explicitBookTerms) return "book";
  if (input.hasBookFormat && Boolean(input.title.trim()) && Boolean(input.author.trim())) return "book";
  return "unverified";
}
