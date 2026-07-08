import * as cheerio from "cheerio";
import { BROWSER_HEADERS, type ScrapedProductDetails } from "./types";

export async function fetchPage(url: string): Promise<string> {
  const res = await fetch(url, { headers: BROWSER_HEADERS, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  return res.text();
}

/**
 * Normalize free-text life-cycle wording into the values the form expects.
 */
export function normalizeLifeCycle(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const t = raw.toLowerCase();
  if (t.includes("tender") && t.includes("perennial")) return "Tender Perennial";
  if (t.includes("biennial")) return "Biennial";
  if (t.includes("perennial")) return "Perennial";
  if (t.includes("annual")) return "Annual";
  return undefined;
}

function averageRange(a: string, b?: string): number {
  const lo = parseInt(a, 10);
  if (!b) return lo;
  const hi = parseInt(b, 10);
  return Math.round((lo + hi) / 2);
}

/**
 * Pull garden-specific fields out of a blob of free text using conservative
 * regexes. Used both for arbitrary sites and for Shopify product descriptions.
 */
export function parseGardenHeuristics(text: string): Partial<ScrapedProductDetails> {
  const details: Partial<ScrapedProductDetails> = {};
  const clean = text.replace(/\s+/g, " ");

  const maturity =
    clean.match(/(\d+)(?:\s*[-–]\s*(\d+))?\s*days?\s+to\s+maturity/i) ||
    clean.match(/days?\s+to\s+maturity[:\s]*?(\d+)(?:\s*[-–]\s*(\d+))?/i) ||
    clean.match(/maturity[:\s]*?(\d+)(?:\s*[-–]\s*(\d+))?\s*days/i);
  if (maturity) details.days_to_maturity = averageRange(maturity[1], maturity[2]);

  const germ =
    clean.match(/(?:sprouts?|germinat\w*)\s*(?:in)?\s*(\d+)(?:\s*[-–]\s*(\d+))?\s*days/i) ||
    clean.match(/days?\s+to\s+germinat\w*[:\s]*?(\d+)(?:\s*[-–]\s*(\d+))?/i) ||
    clean.match(/germination[:\s]*?(\d+)(?:\s*[-–]\s*(\d+))?\s*days/i);
  if (germ) details.days_to_germination = averageRange(germ[1], germ[2]);

  const lifeCycle = clean.match(/\b(tender perennial|half-hardy annual|hardy annual|annual|perennial|biennial)\b/i);
  if (lifeCycle) {
    const normalized = normalizeLifeCycle(lifeCycle[1]);
    if (normalized) details.life_cycle = normalized;
  }

  const depth = clean.match(/(?:seed|sow(?:ing)?|planting)\s*depth[:\s]*?([^.;,\n]+)/i);
  if (depth) details.planting_depth = depth[1].trim().slice(0, 80);

  const spacing =
    clean.match(/(?:plant\s*)?spacing[:\s]*?([^.;,\n]+)/i) ||
    clean.match(/space\s+(?:plants?\s+)?([0-9][^.;,\n]*?apart)/i);
  if (spacing) details.spacing_notes = spacing[1].trim().slice(0, 80);

  return details;
}

/**
 * Extract a botanical (Latin) name from an HTML fragment. Vendors commonly
 * italicize it, e.g. <em>Solanum lycopersicum</em> or (<i>Zinnia elegans</i>).
 */
export function extractBotanicalName(html: string): string | undefined {
  const $ = cheerio.load(html);
  const candidate = $("em, i").first().text().trim();
  // Botanical names are usually two Latin words, optionally with a cultivar.
  if (candidate && /^[A-Z][a-z]+ [a-z][a-z-]+/.test(candidate)) {
    return candidate.replace(/^[\s(]+|[\s)]+$/g, "");
  }
  return undefined;
}

function firstImageFrom(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return firstImageFrom(value[0]);
  if (typeof value === "object" && value !== null && "url" in value) {
    return firstImageFrom((value as { url: unknown }).url);
  }
  return undefined;
}

/**
 * Walk a JSON-LD payload (which may be an array or use @graph) and return the
 * first node that looks like a Product.
 */
function findProductNode(node: unknown): Record<string, unknown> | null {
  if (!node) return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findProductNode(item);
      if (found) return found;
    }
    return null;
  }
  if (typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (obj["@graph"]) {
      const found = findProductNode(obj["@graph"]);
      if (found) return found;
    }
    const type = obj["@type"];
    const isProduct = Array.isArray(type)
      ? type.some((t) => String(t).toLowerCase() === "product")
      : String(type).toLowerCase() === "product";
    if (isProduct) return obj;
  }
  return null;
}

/**
 * Generic product extractor: reads JSON-LD Product, Open Graph, and meta tags
 * (which most seed e-commerce sites expose), then augments with regex
 * heuristics over the page text for garden-specific fields.
 */
export async function scrapeGenericProduct(url: string): Promise<ScrapedProductDetails> {
  const html = await fetchPage(url);
  const $ = cheerio.load(html);
  const details: ScrapedProductDetails = { product_url: url };

  // 1. JSON-LD structured data
  $('script[type="application/ld+json"]').each((_, el) => {
    if (details.product_name && details.image_url) return;
    const raw = $(el).contents().text() || $(el).text();
    if (!raw.trim()) return;
    try {
      const product = findProductNode(JSON.parse(raw));
      if (!product) return;
      if (!details.product_name && typeof product.name === "string") {
        details.product_name = product.name.trim();
      }
      if (!details.image_url) {
        const img = firstImageFrom(product.image);
        if (img) details.image_url = img;
      }
      if (!details.description && typeof product.description === "string") {
        details.description = product.description.trim();
      }
      const brand = product.brand;
      if (!details.vendor_name && brand) {
        if (typeof brand === "string") details.vendor_name = brand;
        else if (typeof brand === "object" && brand !== null && "name" in brand) {
          details.vendor_name = String((brand as { name: unknown }).name);
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks.
    }
  });

  // 2. Open Graph fallbacks
  const og = (prop: string) => $(`meta[property="${prop}"]`).first().attr("content")?.trim();
  if (!details.image_url) details.image_url = og("og:image");
  if (!details.product_name) details.product_name = og("og:title");
  if (!details.description) details.description = og("og:description");
  if (!details.vendor_name) details.vendor_name = og("og:site_name");

  // 3. Meta description fallback
  if (!details.description) {
    details.description = $('meta[name="description"]').first().attr("content")?.trim();
  }

  // 4. Garden-specific heuristics over the visible text + any description.
  const textBlob = `${details.description ?? ""} ${$("body").text()}`;
  const heuristics = parseGardenHeuristics(textBlob);
  Object.assign(details, heuristics, {
    // keep already-set structured fields if heuristics didn't find better
    days_to_maturity: heuristics.days_to_maturity ?? details.days_to_maturity,
    days_to_germination: heuristics.days_to_germination ?? details.days_to_germination,
    life_cycle: heuristics.life_cycle ?? details.life_cycle,
  });

  if (!details.botanical_name) {
    details.botanical_name = extractBotanicalName(html);
  }

  return details;
}
