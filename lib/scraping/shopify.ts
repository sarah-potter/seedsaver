import { BROWSER_HEADERS, type ScrapedProductDetails, type ScrapedProductSummary } from "./types";
import { extractBotanicalName, parseGardenHeuristics } from "./generic";

interface ShopifySuggestProduct {
  title?: string;
  url?: string;
  image?: string;
  featured_image?: { url?: string } | string;
}

interface ShopifyProduct {
  title?: string;
  handle?: string;
  body_html?: string;
  vendor?: string;
  images?: { src?: string }[];
  image?: { src?: string };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Search a Shopify storefront by name using the undocumented (but widely
 * available) predictive-search endpoint, falling back to products.json.
 */
export async function searchShopify(host: string, query: string): Promise<ScrapedProductSummary[]> {
  const origin = `https://${host}`;
  try {
    const suggestUrl =
      `${origin}/search/suggest.json?q=${encodeURIComponent(query)}` +
      `&resources[type]=product&resources[limit]=6&resources[options][unavailable_products]=last`;
    const res = await fetch(suggestUrl, { headers: BROWSER_HEADERS, cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const products: ShopifySuggestProduct[] = json?.resources?.results?.products ?? [];
      const mapped = products
        .filter((p) => p.title && p.url)
        .map((p) => ({
          title: (p.title as string).trim(),
          url: (p.url as string).startsWith("http") ? (p.url as string) : `${origin}${p.url}`,
          imageUrl:
            typeof p.featured_image === "string"
              ? p.featured_image
              : p.featured_image?.url ?? p.image,
        }));
      if (mapped.length > 0) return mapped.slice(0, 6);
    }
  } catch {
    // fall through to products.json
  }

  try {
    const res = await fetch(`${origin}/products.json?limit=250`, {
      headers: BROWSER_HEADERS,
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json();
    const products: ShopifyProduct[] = json?.products ?? [];
    const q = query.toLowerCase();
    return products
      .filter((p) => p.title && p.title.toLowerCase().includes(q) && p.handle)
      .slice(0, 6)
      .map((p) => ({
        title: (p.title as string).trim(),
        url: `${origin}/products/${p.handle}`,
        imageUrl: p.images?.[0]?.src ?? p.image?.src,
      }));
  } catch {
    return [];
  }
}

/**
 * Extract product details from a Shopify product page via its JSON endpoint,
 * augmented with garden-specific heuristics over the description HTML.
 */
export async function scrapeShopifyProduct(url: string): Promise<ScrapedProductDetails> {
  const parsed = new URL(url);
  const origin = parsed.origin;
  const handleMatch = parsed.pathname.match(/\/products\/([^/?#]+)/);
  if (!handleMatch) {
    throw new Error("Not a recognizable Shopify product URL");
  }
  const handle = handleMatch[1];

  const res = await fetch(`${origin}/products/${handle}.json`, {
    headers: BROWSER_HEADERS,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Shopify product: ${res.status}`);
  }
  const json = await res.json();
  const product: ShopifyProduct = json?.product ?? {};

  const details: ScrapedProductDetails = {
    product_url: `${origin}${parsed.pathname}`.replace(/\/$/, ""),
    product_name: product.title?.trim(),
    vendor_name: product.vendor?.trim(),
    image_url: product.images?.[0]?.src ?? product.image?.src,
  };

  const bodyHtml = product.body_html ?? "";
  if (bodyHtml) {
    details.description = stripHtml(bodyHtml).slice(0, 1000);
    details.botanical_name = extractBotanicalName(bodyHtml);
    Object.assign(details, parseGardenHeuristics(stripHtml(bodyHtml)));
  }

  return details;
}
