export type GrowerType = "company" | "grower" | "exchange";
export type PacketVisibility = "private" | "profile_visible";
export type PacketUnit = "seeds" | "packet" | "g";
export type ProvenanceEventType = "purchased" | "saved" | "traded" | "gifted";
export type CropType = "vegetable" | "herb" | "flower" | "fruit" | "grain" | "cover_crop";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          bio: string | null;
          location: string | null;
          usda_zone: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          bio?: string | null;
          location?: string | null;
          usda_zone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      growers: {
        Row: {
          id: string;
          name: string;
          slug: string;
          type: GrowerType;
          website: string | null;
          bio: string | null;
          logo_url: string | null;
          location: string | null;
          status: "pending" | "approved" | "rejected";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          type: GrowerType;
          website?: string | null;
          bio?: string | null;
          logo_url?: string | null;
          location?: string | null;
          status?: "pending" | "approved" | "rejected";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["growers"]["Insert"]>;
      };
      varieties: {
        Row: {
          id: string;
          common_name: string;
          variety_name: string;
          botanical_name: string | null;
          crop_type: string | null;
          life_cycle: string | null;
          days_to_maturity: number | null;
          days_to_germination: number | null;
          tags: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          common_name: string;
          variety_name: string;
          botanical_name?: string | null;
          crop_type?: string | null;
          life_cycle?: string | null;
          days_to_maturity?: number | null;
          days_to_germination?: number | null;
          tags?: string[];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["varieties"]["Insert"]>;
      };
      catalog_entries: {
        Row: {
          id: string;
          grower_id: string;
          variety_id: string;
          product_name: string;
          sku: string | null;
          year_listed: number | null;
          germination_rate_pct: number | null;
          germination_test_date: string | null;
          germination_method: string | null;
          germination_notes: string | null;
          days_to_germination: number | null;
          days_to_maturity: number | null;
          life_cycle: string | null;
          planting_depth: string | null;
          spacing_notes: string | null;
          product_url: string | null;
          image_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          grower_id: string;
          variety_id: string;
          product_name: string;
          sku?: string | null;
          year_listed?: number | null;
          germination_rate_pct?: number | null;
          germination_test_date?: string | null;
          germination_method?: string | null;
          germination_notes?: string | null;
          days_to_germination?: number | null;
          days_to_maturity?: number | null;
          life_cycle?: string | null;
          planting_depth?: string | null;
          spacing_notes?: string | null;
          product_url?: string | null;
          image_url?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["catalog_entries"]["Insert"]>;
      };
      seed_packets: {
        Row: {
          id: string;
          user_id: string;
          variety_id: string;
          catalog_entry_id: string | null;
          quantity: number | null;
          unit: PacketUnit;
          year_acquired: number | null;
          storage_location: string | null;
          storage_conditions: string | null;
          viability_date: string | null;
          usda_zone: string | null;
          notes: string | null;
          visibility: PacketVisibility;
          available_for_swap: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          variety_id: string;
          catalog_entry_id?: string | null;
          quantity?: number | null;
          unit?: PacketUnit;
          year_acquired?: number | null;
          storage_location?: string | null;
          storage_conditions?: string | null;
          viability_date?: string | null;
          usda_zone?: string | null;
          notes?: string | null;
          visibility?: PacketVisibility;
          available_for_swap?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["seed_packets"]["Insert"]>;
      };
      provenance_events: {
        Row: {
          id: string;
          seed_packet_id: string;
          event_order: number;
          event_type: ProvenanceEventType;
          source_name: string | null;
          grower_id: string | null;
          parent_packet_id: string | null;
          event_date: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          seed_packet_id: string;
          event_order: number;
          event_type: ProvenanceEventType;
          source_name?: string | null;
          grower_id?: string | null;
          parent_packet_id?: string | null;
          event_date?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["provenance_events"]["Insert"]>;
      };
      photos: {
        Row: {
          id: string;
          seed_packet_id: string;
          storage_path: string;
          caption: string | null;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          seed_packet_id: string;
          storage_path: string;
          caption?: string | null;
          display_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["photos"]["Insert"]>;
      };
      plant_species: {
        Row: {
          id: string;
          common_name: string;
          botanical_name: string;
          crop_type: CropType;
          aliases: string[];
        };
        Insert: {
          id?: string;
          common_name: string;
          botanical_name: string;
          crop_type: CropType;
          aliases?: string[];
        };
        Update: Partial<Database["public"]["Tables"]["plant_species"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Grower = Database["public"]["Tables"]["growers"]["Row"];
export type Variety = Database["public"]["Tables"]["varieties"]["Row"];
export type CatalogEntry = Database["public"]["Tables"]["catalog_entries"]["Row"];
export type SeedPacket = Database["public"]["Tables"]["seed_packets"]["Row"];
export type ProvenanceEvent = Database["public"]["Tables"]["provenance_events"]["Row"];
export type Photo = Database["public"]["Tables"]["photos"]["Row"];
export type PlantSpecies = Database["public"]["Tables"]["plant_species"]["Row"];

export type CatalogEntryWithRelations = CatalogEntry & {
  growers: Grower;
  varieties: Variety;
};

export type SeedPacketWithRelations = SeedPacket & {
  varieties: Variety;
  catalog_entries: (CatalogEntry & { growers: Grower }) | null;
  provenance_events: ProvenanceEvent[];
  photos: Photo[];
};
