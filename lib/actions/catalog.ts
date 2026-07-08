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
  query: string
): Promise<(CatalogEntry & { varieties: Variety; growers: Grower })[]> {
  if (!query.trim() || !growerId) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("catalog_entries")
    .select("*, varieties!inner(*), growers(*)")
    .eq("grower_id", growerId)
    .ilike("varieties.variety_name", `%${query.trim()}%`)
    .limit(10);

  return (data ?? []) as (CatalogEntry & { varieties: Variety; growers: Grower })[];
}
