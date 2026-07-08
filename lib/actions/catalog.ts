"use server";

import { createClient } from "@/lib/supabase/server";
import type { CatalogEntry, Variety, Grower } from "@/types/database";

export async function getVarietiesByPlantAction(commonName: string): Promise<string[]> {
  if (!commonName.trim()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("varieties")
    .select("variety_name")
    .ilike("common_name", commonName.trim())
    .order("variety_name");
  return Array.from(new Set(data?.map((d) => d.variety_name) ?? []));
}

export async function searchCatalogAction(
  growerId: string,
  query: string,
  commonName?: string
): Promise<(CatalogEntry & { varieties: Variety; growers: Grower })[]> {
  if (!query.trim() || !growerId) return [];

  const supabase = await createClient();
  const q = query.trim();
  let builder = supabase
    .from("catalog_entries")
    .select("*, varieties!inner(*), growers(*)")
    .eq("grower_id", growerId)
    .or(`varieties.variety_name.ilike.%${q}%,product_name.ilike.%${q}%`);

  if (commonName?.trim()) {
    builder = builder.ilike("varieties.common_name", `%${commonName.trim()}%`);
  }

  const { data, error } = await builder.limit(10);
  if (error) {
    console.error("searchCatalogAction error:", error);
    return [];
  }

  return (data ?? []) as (CatalogEntry & { varieties: Variety; growers: Grower })[];
}
