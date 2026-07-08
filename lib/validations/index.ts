import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  displayName: z.string().min(2, "Display name is required"),
});

export const profileSchema = z.object({
  username: z
    .string()
    .min(3, "At least 3 characters")
    .max(30)
    .regex(/^[a-z0-9_-]+$/, "Lowercase letters, numbers, hyphens, underscores only"),
  display_name: z.string().min(2, "Display name is required"),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  usda_zone: z.string().max(10).optional(),
});

export const provenanceEventSchema = z.object({
  event_type: z.enum(["purchased", "saved", "traded", "gifted"]),
  source_name: z.string().optional(),
  grower_id: z.string().uuid().optional().or(z.literal("")),
  event_date: z.string().optional(),
  notes: z.string().optional(),
});

export const seedPacketSchema = z.object({
  common_name: z.string().min(1, "Plant name is required"),
  variety_name: z.string().optional().or(z.literal("")),
  botanical_name: z.string().optional(),
  crop_type: z.string().optional(),
  life_cycle: z.string().optional(),
  days_to_maturity: z.coerce.number().optional().or(z.literal("")),
  days_to_germination: z.coerce.number().optional().or(z.literal("")),
  catalog_entry_id: z.string().uuid().optional().or(z.literal("")),
  quantity: z.coerce.number().nonnegative().optional().or(z.literal("")),
  unit: z.enum(["seeds", "packet", "g"]),
  year_acquired: z.coerce.number().int().min(1900).max(2100).optional().or(z.literal("")),
  storage_location: z.string().optional(),
  storage_conditions: z.string().optional(),
  viability_date: z.string().optional(),
  notes: z.string().optional(),
  visibility: z.enum(["private", "profile_visible"]),
  available_for_swap: z.boolean(),
  scraped_image_url: z.string().url().optional(),
  scraped_days_to_germination: z.coerce.number().optional().or(z.literal("")),
  scraped_days_to_maturity: z.coerce.number().optional().or(z.literal("")),
  scraped_planting_depth: z.string().optional(),
  scraped_spacing_notes: z.string().optional(),
  scraped_life_cycle: z.string().optional(),
  scraped_vendor_url: z.string().optional(),
  provenance: z.array(provenanceEventSchema).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type SeedPacketInput = z.infer<typeof seedPacketSchema>;
