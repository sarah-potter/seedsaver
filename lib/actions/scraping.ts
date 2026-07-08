"use server";

import { searchBakerCreek, scrapeBakerCreekProduct } from "@/lib/scraping/bakercreek";
import { searchShopify, scrapeShopifyProduct } from "@/lib/scraping/shopify";
import { scrapeGenericProduct } from "@/lib/scraping/generic";
import { getVendorByName, getVendorByUrl } from "@/lib/scraping/vendors";
import type { ScrapedProductDetails, ScrapedProductSummary } from "@/lib/scraping/types";

/**
 * Search a vendor's live catalog by name. Only vendors with a configured
 * adapter (Shopify stores or Baker Creek) return results; everyone else
 * returns [] and relies on paste-URL import instead.
 */
export async function searchVendorProductAction(
  vendorName: string,
  query: string
): Promise<ScrapedProductSummary[]> {
  if (!vendorName || !query) return [];

  const vendor = getVendorByName(vendorName);
  if (!vendor) return [];

  try {
    if (vendor.adapter === "bakercreek") {
      return await searchBakerCreek(query);
    }
    if (vendor.adapter === "shopify") {
      return await searchShopify(vendor.hostname, query);
    }
  } catch (err) {
    console.error(`Vendor search failed for ${vendor.name}:`, err);
  }
  return [];
}

const IMPORTANT_FIELDS: (keyof ScrapedProductDetails)[] = [
  "image_url",
  "botanical_name",
  "days_to_maturity",
  "days_to_germination",
  "life_cycle",
  "product_name",
];

/**
 * Scrape a single product page. Routes by hostname to a per-vendor adapter
 * (Baker Creek / Shopify), then fills any missing fields with the generic
 * structured-data extractor. Unknown hosts use the generic extractor directly.
 */
export async function scrapeProductByUrl(url: string): Promise<ScrapedProductDetails> {
  const vendor = getVendorByUrl(url);
  const adapter = vendor?.adapter ?? "generic";

  let details: ScrapedProductDetails;
  try {
    if (adapter === "bakercreek") {
      details = await scrapeBakerCreekProduct(url);
    } else if (adapter === "shopify") {
      details = await scrapeShopifyProduct(url);
    } else {
      details = await scrapeGenericProduct(url);
    }
  } catch (err) {
    console.error(`Primary scrape (${adapter}) failed for ${url}:`, err);
    details = { product_url: url };
  }

  if (!details.product_url) details.product_url = url;
  if (vendor?.name && !details.vendor_name) details.vendor_name = vendor.name;

  // Fill gaps with the generic extractor for non-generic adapters.
  if (adapter !== "generic" && IMPORTANT_FIELDS.some((f) => details[f] == null)) {
    try {
      const generic = await scrapeGenericProduct(url);
      for (const key of Object.keys(generic) as (keyof ScrapedProductDetails)[]) {
        if (details[key] == null && generic[key] != null) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (details as any)[key] = generic[key];
        }
      }
    } catch (err) {
      console.error(`Generic fallback failed for ${url}:`, err);
    }
  }

  return details;
}

export async function scrapeVendorProductAction(
  _vendorName: string,
  productUrl: string
): Promise<ScrapedProductDetails> {
  if (!productUrl) throw new Error("Missing product URL");
  return scrapeProductByUrl(productUrl);
}
