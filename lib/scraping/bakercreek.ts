import * as cheerio from "cheerio";
import type { ScrapedProductSummary, ScrapedProductDetails } from "./types";

export type { ScrapedProductSummary, ScrapedProductDetails } from "./types";

/**
 * Searches Baker Creek for a given query (like "Cherokee Purple Tomato")
 * Returns top matching products.
 */
export async function searchBakerCreek(query: string): Promise<ScrapedProductSummary[]> {
  const url = `https://www.rareseeds.com/catalogsearch/result/?q=${encodeURIComponent(query)}`;
  
  // NOTE: Next.js fetch may need special headers if blocked by vendor firewall
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.5",
    },
    // Prevent caching for search results
    cache: "no-store", 
  });
  
  if (!res.ok) {
    console.error(`Failed to fetch Baker Creek search results: ${res.status} ${res.statusText}`);
    return [];
  }
  
  const html = await res.text();
  const $ = cheerio.load(html);
  
  const results: ScrapedProductSummary[] = [];
  
  // They use .text-center.font-sans.font-bold > a.product-item-link
  // We should pick the first few unique links
  const seenUrls = new Set<string>();
  
  $(".text-center.font-sans.font-bold > a.product-item-link").each((i, el) => {
    const a = $(el);
    const href = a.attr("href");
    
    // Title is usually inside spans, let's just grab the text
    const title = a.text().replace(/\s+/g, ' ').trim() || a.attr("title")?.trim();
    
    if (href && href.startsWith("https://www.rareseeds.com") && title && !seenUrls.has(href)) {
      // It's possible the image is nearby, let's see if there's a picture element
      // But summary doesn't strictly need image, let's just grab title and URL for now
      seenUrls.add(href);
      results.push({ title, url: href });
    }
  });
  
  // Fallback: sometimes products are rendered via Alpine.js x-data, so they might not be in DOM fully,
  // but looking at our cURL, there were plain a.product-item-link tags with the URLs!
  
  return results.slice(0, 3);
}

/**
 * Scrapes details from a specific Baker Creek product page.
 */
export async function scrapeBakerCreekProduct(url: string): Promise<ScrapedProductDetails> {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.5",
    },
    cache: "no-store",
  });
  
  if (!res.ok) {
    throw new Error(`Failed to fetch product page: ${res.status}`);
  }
  
  const html = await res.text();
  const $ = cheerio.load(html);
  
  const details: ScrapedProductDetails = {};
  
  // 1. Image
  details.image_url = $('meta[property="og:image"]').first().attr("content");
  
  // 2. Botanical name (often in <em> in the first paragraph)
  // E.g., <p>(<em>Solanum lycopersicum</em>)...</p>
  const firstEm = $("p em").first().text().trim();
  if (firstEm) {
    details.botanical_name = firstEm;
  }
  
  // 3. Stats from bulleted lists
  // <li>Sprouts in 7-14 days</li>
  // <li>Seed Depth: 1/8"</li>
  // <li>Plant Spacing: 24"</li>
  $("ul.list-disc li").each((i, el) => {
    const text = $(el).text().trim();
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes("sprouts in") && lowerText.includes("days")) {
      // "Sprouts in 7-14 days"
      const match = text.match(/(\d+)-(\d+)\s+days/i) || text.match(/(\d+)\s+days/i);
      if (match) {
        // Average them or just take the max
        if (match[2]) {
          details.days_to_germination = Math.round((parseInt(match[1]) + parseInt(match[2])) / 2);
        } else {
          details.days_to_germination = parseInt(match[1]);
        }
      }
    }
    
    if (lowerText.includes("days to maturity")) {
      const match = text.match(/(\d+)\s+days/i);
      if (match) {
        details.days_to_maturity = parseInt(match[1]);
      }
    }

    if (lowerText.includes("annual") || lowerText.includes("perennial") || lowerText.includes("biennial")) {
      // Baker creek usually just writes "Annual" or "Tender Perennial"
      details.life_cycle = text;
    }
    
    if (lowerText.startsWith("seed depth:")) {
      details.planting_depth = text.split(":")[1]?.trim();
    }
    
    if (lowerText.startsWith("plant spacing:")) {
      details.spacing_notes = text.split(":")[1]?.trim();
    }
  });
  
  return details;
}
