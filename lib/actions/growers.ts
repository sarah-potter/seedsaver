"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Grower } from "@/types/database";
import { getVendorByUrl, normalizeHostname } from "@/lib/scraping/vendors";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function titleCaseFromHostname(hostname: string): string {
  const base = normalizeHostname(hostname).split(".")[0].replace(/[-_]+/g, " ");
  return base.replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Resolve the grower a product URL belongs to, creating a 'pending' grower
 * record when we don't have one yet. Used by the paste-URL import flow so any
 * vendor can be attached without manual setup.
 */
export async function findOrCreateGrowerForUrl(
  url: string,
  fallbackName?: string
): Promise<Grower | null> {
  let hostname: string;
  let origin: string;
  try {
    const parsed = new URL(url);
    hostname = normalizeHostname(parsed.hostname);
    origin = parsed.origin;
  } catch {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const vendor = getVendorByUrl(url);

  // Try to match an existing grower by website hostname or known name aliases.
  const { data: existingGrowers } = await supabase
    .from("growers")
    .select("*")
    .returns<Grower[]>();

  const match = (existingGrowers ?? []).find((g) => {
    if (g.website) {
      try {
        if (normalizeHostname(new URL(g.website).hostname) === hostname) return true;
      } catch {
        // ignore malformed stored URLs
      }
    }
    const gname = g.name.toLowerCase();
    if (vendor) {
      if (gname === vendor.name.toLowerCase()) return true;
      if (vendor.nameAliases.some((alias) => gname.includes(alias))) return true;
    }
    return false;
  });

  if (match) return match;

  const name = vendor?.name || fallbackName?.trim() || titleCaseFromHostname(hostname);
  const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;

  const { data: created, error } = await supabase
    .from("growers")
    .insert({
      name,
      slug,
      type: "company",
      website: origin,
      status: "pending",
    })
    .select("*")
    .single();

  if (error || !created) {
    console.error("findOrCreateGrowerForUrl insert failed:", error);
    return null;
  }

  revalidatePath("/inventory/new");
  return created as Grower;
}

export async function suggestGrowerAction(formData: FormData) {
  const name = formData.get("name") as string;
  const website = formData.get("website") as string;
  const location = formData.get("location") as string;

  if (!name) throw new Error("Grower name is required");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Create a simple slug
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const { data, error } = await supabase
    .from("growers")
    .insert({
      name,
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      type: "company",
      website: website || null,
      location: location || null,
      status: "pending",
    })
    .select("id, name, type")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to suggest grower");
  }

  revalidatePath("/inventory/new");
  return data;
}
