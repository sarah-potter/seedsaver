import { createClient } from "@/lib/supabase/server";
import type {
  Profile,
  Grower,
  CatalogEntry,
  Variety,
  SeedPacket,
  ProvenanceEvent,
  Photo,
  PlantSpecies,
} from "@/types/database";

export async function getCurrentUserProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data as Profile | null;
}

export async function getGrowers(): Promise<Grower[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("growers").select("*").order("name");
  return (data ?? []) as Grower[];
}

export async function getPlantSpecies(): Promise<PlantSpecies[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("plant_species")
    .select("id, common_name, botanical_name, crop_type, aliases")
    .order("common_name");
  return (data ?? []) as PlantSpecies[];
}

export async function getGrowerBySlug(slug: string): Promise<Grower | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("growers")
    .select("*")
    .eq("slug", slug)
    .single();
  return data as Grower | null;
}

export async function getCatalogEntriesForGrower(
  growerId: string
): Promise<(CatalogEntry & { varieties: Variety })[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("catalog_entries")
    .select("*, varieties(*)")
    .eq("grower_id", growerId)
    .order("product_name");
  return (data ?? []) as (CatalogEntry & { varieties: Variety })[];
}

export async function getCatalogEntry(
  id: string
): Promise<(CatalogEntry & { varieties: Variety; growers: Grower }) | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("catalog_entries")
    .select("*, varieties(*), growers(*)")
    .eq("id", id)
    .single();
  return data as (CatalogEntry & { varieties: Variety; growers: Grower }) | null;
}

function normalizeProductUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    return `${parsed.origin}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url.trim().replace(/\/$/, "");
  }
}

export async function getCatalogEntryByProductUrl(
  url: string
): Promise<(CatalogEntry & { varieties: Variety; growers: Grower }) | null> {
  const normalized = normalizeProductUrl(url);
  const supabase = await createClient();
  const { data } = await supabase
    .from("catalog_entries")
    .select("*, varieties(*), growers(*)")
    .eq("product_url", normalized)
    .maybeSingle();

  if (data) {
    return data as CatalogEntry & { varieties: Variety; growers: Grower };
  }

  const { data: suffixMatch } = await supabase
    .from("catalog_entries")
    .select("*, varieties(*), growers(*)")
    .ilike("product_url", `%${normalized.split("/").pop() ?? ""}%`)
    .maybeSingle();

  return suffixMatch as (CatalogEntry & { varieties: Variety; growers: Grower }) | null;
}

export type PacketWithRelations = SeedPacket & {
  varieties: Variety;
  catalog_entries: (CatalogEntry & { growers: Grower }) | null;
  provenance_events: ProvenanceEvent[];
  photos: Photo[];
};

export type PacketDetail = PacketWithRelations & {
};

export type PublicPacket = SeedPacket & {
  varieties: Variety;
  catalog_entries: (CatalogEntry & { growers: Grower }) | null;
  photos: Photo[];
};

export async function getUserPackets(userId: string): Promise<PacketWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("seed_packets")
    .select(
      `*, varieties(*), catalog_entries(*, growers(*)), provenance_events!provenance_events_seed_packet_id_fkey(*), photos(*)`
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
    
  // Sort provenance events by event_order
  if (data) {
    data.forEach(packet => {
      if (packet.provenance_events) {
        packet.provenance_events.sort((a: ProvenanceEvent, b: ProvenanceEvent) => (a.event_order ?? 0) - (b.event_order ?? 0));
      }
    });
  }
  
  return (data ?? []) as PacketWithRelations[];
}

export async function getPacketById(id: string): Promise<PacketDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("seed_packets")
    .select(
      `*, varieties(*), catalog_entries(*, growers(*)), provenance_events!provenance_events_seed_packet_id_fkey(*), photos(*)`
    )
    .eq("id", id)
    .maybeSingle();
  
  if (error) {
    console.error("getPacketById error:", error);
  }
  
  if (data && data.provenance_events) {
    data.provenance_events.sort((a: ProvenanceEvent, b: ProvenanceEvent) => (a.event_order ?? 0) - (b.event_order ?? 0));
  }
  
  // Return null if data isn't found instead of throwing 404 immediately
  if (!data) return null;
  
  return data as PacketDetail | null;
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();
  return data as Profile | null;
}

export async function getPublicPackets(
  userId: string,
  limit?: number
): Promise<PublicPacket[]> {
  const supabase = await createClient();
  let query = supabase
    .from("seed_packets")
    .select(`*, varieties(*), catalog_entries(*, growers(*)), photos(*)`)
    .eq("user_id", userId)
    .eq("visibility", "profile_visible")
    .order("updated_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data } = await query;
  return (data ?? []) as PublicPacket[];
}

export function summarizeProvenance(
  events: { event_type: string; source_name: string | null; event_date: string | null }[]
): string {
  if (!events.length) return "—";
  const last = events[events.length - 1];
  const source = last.source_name ?? last.event_type;
  const year = last.event_date ? new Date(last.event_date).getFullYear() : null;
  return year ? `${source} · ${year}` : source;
}
