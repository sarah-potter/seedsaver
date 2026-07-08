export interface ScrapedProductSummary {
  title: string;
  url: string;
  imageUrl?: string;
}

export interface ScrapedProductDetails {
  product_name?: string;
  common_name?: string;
  vendor_name?: string;
  botanical_name?: string;
  days_to_germination?: number;
  days_to_maturity?: number;
  life_cycle?: string;
  planting_depth?: string;
  spacing_notes?: string;
  image_url?: string;
  description?: string;
  product_url?: string;
}

export const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.5",
};
