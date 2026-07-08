"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCatalogEntry } from "@/lib/queries";
import { loginSchema, signupSchema, profileSchema, seedPacketSchema } from "@/lib/validations";

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(`/login?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);

  const redirectTo = formData.get("redirect")?.toString() || "/inventory";
  redirect(redirectTo);
}

export async function signupAction(formData: FormData) {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    redirect(`/signup?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
    },
  });

  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);

  if (data.user) {
    await supabase
      .from("profiles")
      .update({ display_name: parsed.data.displayName })
      .eq("id", data.user.id);
  }

  redirect("/profile?onboarding=1");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const parsed = profileSchema.safeParse({
    username: formData.get("username"),
    display_name: formData.get("display_name"),
    bio: formData.get("bio") || undefined,
    location: formData.get("location") || undefined,
    usda_zone: formData.get("usda_zone") || undefined,
  });

  if (!parsed.success) {
    redirect(`/profile?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", user.id);

  if (error) {
    const msg = error.code === "23505" ? "Username already taken" : error.message;
    redirect(`/profile?error=${encodeURIComponent(msg)}`);
  }

  revalidatePath("/profile");
  revalidatePath(`/u/${parsed.data.username}`);
  redirect("/inventory");
}

export async function saveSeedPacketAction(formData: FormData, packetId?: string) {
  const provenanceRaw = formData.get("provenance");
  let provenance = [];
  try {
    provenance = provenanceRaw ? JSON.parse(provenanceRaw as string) : [];
  } catch {
    redirect("/inventory/new?error=Invalid+provenance+data");
  }

  const parsed = seedPacketSchema.safeParse({
    common_name: formData.get("common_name"),
    variety_name: formData.get("variety_name"),
    botanical_name: formData.get("botanical_name") || undefined,
    crop_type: formData.get("crop_type") || undefined,
    life_cycle: formData.get("life_cycle") || undefined,
    days_to_maturity: formData.get("days_to_maturity") || "",
    days_to_germination: formData.get("days_to_germination") || "",
    catalog_entry_id: formData.get("catalog_entry_id") || "",
    quantity: formData.get("quantity") || "",
    unit: formData.get("unit"),
    year_acquired: formData.get("year_acquired") || "",
    storage_location: formData.get("storage_location") || undefined,
    storage_conditions: formData.get("storage_conditions") || undefined,
    viability_date: formData.get("viability_date") || undefined,
    notes: formData.get("notes") || undefined,
    visibility: formData.get("visibility") === "profile_visible" ? "profile_visible" : "private",
    available_for_swap: formData.get("available_for_swap") === "on",
    scraped_image_url: formData.get("scraped_image_url") || undefined,
    scraped_days_to_germination: formData.get("scraped_days_to_germination") || "",
    scraped_days_to_maturity: formData.get("scraped_days_to_maturity") || "",
    scraped_planting_depth: formData.get("scraped_planting_depth") || undefined,
    scraped_spacing_notes: formData.get("scraped_spacing_notes") || undefined,
    scraped_life_cycle: formData.get("scraped_life_cycle") || undefined,
    scraped_vendor_url: formData.get("scraped_vendor_url") || undefined,
    provenance,
  });

  // Extract any new photos
  const newPhotos: File[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("new_photo_") && value instanceof File) {
      newPhotos.push(value);
    }
  }

  if (!parsed.success) {
    const dest = packetId ? `/inventory/${packetId}/edit` : "/inventory/new";
    redirect(`${dest}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const d = parsed.data;
  const varietyName = d.variety_name || "Unknown";

  // Find or create variety
  let varietyId: string;
  const { data: existingVariety } = await supabase
    .from("varieties")
    .select("id")
    .eq("common_name", d.common_name)
    .eq("variety_name", varietyName)
    .limit(1)
    .maybeSingle();

  if (existingVariety) {
    varietyId = existingVariety.id;
    const updates: Record<string, any> = {};
    updates.life_cycle = d.life_cycle || null;
    updates.days_to_maturity = d.days_to_maturity !== "" ? d.days_to_maturity : null;
    updates.days_to_germination = d.days_to_germination !== "" ? d.days_to_germination : null;
    
    if (Object.keys(updates).length > 0) {
      const { error } = await supabase.from("varieties").update(updates).eq("id", varietyId);
      if (error) console.error("Error updating variety:", error);
    }
  } else {
    const { data: newVariety, error: varietyError } = await supabase
      .from("varieties")
      .insert({
        common_name: d.common_name,
        variety_name: varietyName,
        botanical_name: d.botanical_name || null,
        crop_type: d.crop_type || null,
        life_cycle: d.life_cycle || null,
        days_to_maturity: d.days_to_maturity !== "" ? d.days_to_maturity : null,
        days_to_germination: d.days_to_germination !== "" ? d.days_to_germination : null,
      })
      .select("id")
      .single();

    if (varietyError || !newVariety) {
      const dest = packetId ? `/inventory/${packetId}/edit` : "/inventory/new";
      redirect(`${dest}?error=${encodeURIComponent(varietyError?.message ?? "Failed to create variety")}`);
    }
    varietyId = newVariety.id;
  }

  let finalCatalogEntryId = d.catalog_entry_id || null;

  // Create a catalog entry if we scraped one but haven't saved it to the DB yet
  const growerId = d.provenance?.[0]?.grower_id;

  if (growerId && (d.scraped_vendor_url || finalCatalogEntryId)) {
    const catalogData = {
      grower_id: growerId,
      variety_id: varietyId,
      product_name: d.variety_name || d.common_name,
      days_to_germination: d.days_to_germination !== "" ? d.days_to_germination : null,
      days_to_maturity: d.days_to_maturity !== "" ? d.days_to_maturity : null,
      life_cycle: d.life_cycle || null,
      ...(d.scraped_vendor_url ? { product_url: d.scraped_vendor_url } : {}),
      ...(d.scraped_image_url ? { image_url: d.scraped_image_url } : {}),
      ...(d.scraped_planting_depth ? { planting_depth: d.scraped_planting_depth } : {}),
      ...(d.scraped_spacing_notes ? { spacing_notes: d.scraped_spacing_notes } : {}),
    };

    if (finalCatalogEntryId) {
      const { error } = await supabase.from("catalog_entries").update(catalogData).eq("id", finalCatalogEntryId);
      if (error) console.error("Error updating existing final catalog_entries:", error);
    } else if (d.scraped_vendor_url) {
      const { data: existingCatalogEntry } = await supabase
        .from("catalog_entries")
        .select("id")
        .eq("grower_id", growerId)
        .eq("product_url", d.scraped_vendor_url)
        .limit(1)
        .maybeSingle();

      if (existingCatalogEntry) {
        finalCatalogEntryId = existingCatalogEntry.id;
        const { error } = await supabase.from("catalog_entries").update(catalogData).eq("id", finalCatalogEntryId);
        if (error) console.error("Error updating catalog_entries:", error);
      } else {
        const { data: newCatalogEntry } = await supabase
          .from("catalog_entries")
          .insert(catalogData)
          .select("id")
          .single();
          
        if (newCatalogEntry) {
          finalCatalogEntryId = newCatalogEntry.id;
        }
      }
    }
  }

  const packetData = {
    user_id: user.id,
    variety_id: varietyId,
    catalog_entry_id: finalCatalogEntryId,
    quantity: d.quantity === "" ? null : d.quantity,
    unit: d.unit,
    year_acquired: d.year_acquired === "" ? null : d.year_acquired,
    storage_location: d.storage_location || null,
    storage_conditions: d.storage_conditions || null,
    viability_date: d.viability_date || null,
    notes: d.notes || null,
    visibility: d.visibility,
    available_for_swap: d.available_for_swap,
  };

  let savedPacketId = packetId;

  if (packetId) {
    const { error } = await supabase
      .from("seed_packets")
      .update(packetData)
      .eq("id", packetId)
      .eq("user_id", user.id);
    if (error) {
      redirect(`/inventory/${packetId}/edit?error=${encodeURIComponent(error.message)}`);
    }
  } else {
    const { data: newPacket, error } = await supabase
      .from("seed_packets")
      .insert(packetData)
      .select("id")
      .single();
    if (error || !newPacket) {
      redirect(`/inventory/new?error=${encodeURIComponent(error?.message ?? "Failed to save packet")}`);
    }
    savedPacketId = newPacket.id;
  }

  if (!savedPacketId) redirect("/inventory/new?error=Failed+to+save+packet");

  // Import catalog product image as featured photo for new packets
  if (!packetId && d.catalog_entry_id) {
    const catalogEntry = await getCatalogEntry(d.catalog_entry_id);
    if (catalogEntry?.image_url) {
      await importCatalogImage(supabase, user.id, savedPacketId, catalogEntry.image_url);
    }
  } else if (!packetId && d.scraped_image_url) {
    await importCatalogImage(supabase, user.id, savedPacketId, d.scraped_image_url);
  }

  // Upload any user-provided photos
  for (let i = 0; i < newPhotos.length; i++) {
    const file = newPhotos[i];
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${user.id}/${savedPacketId}/${Date.now()}_${i}.${ext}`;
    
    const { error: uploadError } = await supabase.storage
      .from("packet-photos")
      .upload(path, file);
      
    if (!uploadError) {
      await supabase.from("photos").insert({
        seed_packet_id: savedPacketId,
        storage_path: path,
        caption: null,
      });
    }
  }

  // Replace provenance events
  await supabase.from("provenance_events").delete().eq("seed_packet_id", savedPacketId);

  if (d.provenance && d.provenance.length > 0) {
    const events = d.provenance.map((ev, i) => ({
      seed_packet_id: savedPacketId!,
      event_order: i,
      event_type: ev.event_type,
      source_name: ev.source_name || null,
      grower_id: ev.grower_id || null,
      event_date: ev.event_date || null,
      notes: ev.notes || null,
    }));

    const { error: provError } = await supabase.from("provenance_events").insert(events);
    if (provError) {
      redirect(`/inventory/${savedPacketId}/edit?error=${encodeURIComponent(provError.message)}`);
    }
  }

  revalidatePath("/inventory");
  revalidatePath(`/inventory/${savedPacketId}`);
  
  if (packetId) {
    redirect(`/inventory/${savedPacketId}/edit`);
  } else {
    redirect(`/inventory/${savedPacketId}/edit`);
  }
}

export async function lookupCatalogUrlAction(formData: FormData) {
  const rawUrl = (formData.get("url") as string)?.trim();
  if (!rawUrl) {
    redirect("/inventory/new?error=" + encodeURIComponent("Paste a product URL to look up"));
  }

  let normalizedUrl: string;
  try {
    const parsed = new URL(rawUrl);
    normalizedUrl = `${parsed.origin}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    redirect("/inventory/new?error=" + encodeURIComponent("That doesn't look like a valid URL"));
  }

  // 1. Already in the shared catalog? Reuse it.
  const { getCatalogEntryByProductUrl } = await import("@/lib/queries");
  const existing = await getCatalogEntryByProductUrl(rawUrl);
  if (existing) {
    redirect(`/inventory/new?catalog=${existing.id}`);
  }

  // 2. Scrape the product page (vendor adapter with generic fallback).
  const { scrapeProductByUrl } = await import("@/lib/actions/scraping");
  let details;
  try {
    details = await scrapeProductByUrl(rawUrl);
  } catch {
    redirect(
      "/inventory/new?error=" +
        encodeURIComponent("Couldn't read that page — enter the details manually instead")
    );
  }

  if (!details.product_name && !details.image_url) {
    redirect(
      "/inventory/new?error=" +
        encodeURIComponent("Couldn't find product info on that page — enter the details manually instead")
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 3. Attach to the right grower (creating a pending one if needed).
  const { findOrCreateGrowerForUrl } = await import("@/lib/actions/growers");
  const grower = await findOrCreateGrowerForUrl(rawUrl, details.vendor_name);
  if (!grower) {
    redirect(
      "/inventory/new?error=" +
        encodeURIComponent("Couldn't identify the vendor — enter the details manually instead")
    );
  }

  // 4. Find or create the variety.
  const commonName = details.common_name?.trim() || details.product_name?.trim() || "Unknown";
  const varietyName = details.product_name?.trim() || commonName;

  let varietyId: string;
  const { data: existingVariety } = await supabase
    .from("varieties")
    .select("id")
    .eq("common_name", commonName)
    .eq("variety_name", varietyName)
    .limit(1)
    .maybeSingle();

  if (existingVariety) {
    varietyId = existingVariety.id;
  } else {
    const { data: newVariety, error: varietyError } = await supabase
      .from("varieties")
      .insert({
        common_name: commonName,
        variety_name: varietyName,
        botanical_name: details.botanical_name || null,
        life_cycle: details.life_cycle || null,
        days_to_maturity: details.days_to_maturity ?? null,
        days_to_germination: details.days_to_germination ?? null,
      })
      .select("id")
      .single();
    if (varietyError || !newVariety) {
      redirect(
        "/inventory/new?error=" +
          encodeURIComponent(varietyError?.message ?? "Failed to save imported variety")
      );
    }
    varietyId = newVariety.id;
  }

  // 5. Create the shared catalog entry.
  const { data: newCatalogEntry, error: catalogError } = await supabase
    .from("catalog_entries")
    .insert({
      grower_id: grower.id,
      variety_id: varietyId,
      product_name: details.product_name || varietyName,
      product_url: normalizedUrl,
      image_url: details.image_url || null,
      days_to_germination: details.days_to_germination ?? null,
      days_to_maturity: details.days_to_maturity ?? null,
      life_cycle: details.life_cycle || null,
      planting_depth: details.planting_depth || null,
      spacing_notes: details.spacing_notes || null,
    })
    .select("id")
    .single();

  if (catalogError || !newCatalogEntry) {
    // Possibly a race on the unique product_url — try to reuse the existing row.
    const retry = await getCatalogEntryByProductUrl(rawUrl);
    if (retry) redirect(`/inventory/new?catalog=${retry.id}`);
    redirect(
      "/inventory/new?error=" +
        encodeURIComponent(catalogError?.message ?? "Failed to save imported product")
    );
  }

  redirect(`/inventory/new?catalog=${newCatalogEntry.id}`);
}

async function importCatalogImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  packetId: string,
  imageUrl: string
) {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return;

    const contentType = res.headers.get("content-type") ?? "image/jpeg";
    const ext = contentType.includes("png") ? "png" : "jpg";
    const path = `${userId}/${packetId}/catalog.${ext}`;
    const buffer = await res.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("packet-photos")
      .upload(path, buffer, { contentType, upsert: true });

    if (uploadError) return;

    await supabase.from("photos").insert({
      seed_packet_id: packetId,
      storage_path: path,
      caption: "From grower catalog",
      display_order: 0,
    });
  } catch {
    // Non-fatal: packet saves even if image import fails
  }
}

export async function deleteSeedPacketAction(formData: FormData) {
  const packetId = formData.get("packetId") as string;
  if (!packetId) redirect("/inventory");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("seed_packets")
    .delete()
    .eq("id", packetId)
    .eq("user_id", user.id);

  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function uploadPhotoAction(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const file = formData.get("file") as File;
  const packetId = formData.get("packetId") as string;
  if (!file || !packetId) redirect(`/inventory/${packetId}`);

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${user.id}/${packetId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("packet-photos")
    .upload(path, file);

  if (uploadError) redirect(`/inventory/${packetId}`);

  await supabase.from("photos").insert({
    seed_packet_id: packetId,
    storage_path: path,
    caption: (formData.get("caption") as string) || null,
  });

  revalidatePath(`/inventory/${packetId}`);
  redirect(`/inventory/${packetId}`);
}
