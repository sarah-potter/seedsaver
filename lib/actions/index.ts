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
    catalog_entry_id: formData.get("catalog_entry_id") || "",
    quantity: formData.get("quantity") || "",
    unit: formData.get("unit"),
    year_acquired: formData.get("year_acquired") || "",
    storage_location: formData.get("storage_location") || undefined,
    storage_conditions: formData.get("storage_conditions") || undefined,
    viability_date: formData.get("viability_date") || undefined,
    usda_zone: formData.get("usda_zone") || undefined,
    notes: formData.get("notes") || undefined,
    visibility: formData.get("visibility"),
    available_for_swap: formData.get("available_for_swap") === "on",
    provenance,
  });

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
    .maybeSingle();

  if (existingVariety) {
    varietyId = existingVariety.id;
  } else {
    const { data: newVariety, error: varietyError } = await supabase
      .from("varieties")
      .insert({
        common_name: d.common_name,
        variety_name: varietyName,
        botanical_name: d.botanical_name || null,
        crop_type: d.crop_type || null,
      })
      .select("id")
      .single();

    if (varietyError || !newVariety) {
      const dest = packetId ? `/inventory/${packetId}/edit` : "/inventory/new";
      redirect(`${dest}?error=${encodeURIComponent(varietyError?.message ?? "Failed to create variety")}`);
    }
    varietyId = newVariety.id;
  }

  const packetData = {
    user_id: user.id,
    variety_id: varietyId,
    catalog_entry_id: d.catalog_entry_id || null,
    quantity: d.quantity === "" ? null : d.quantity,
    unit: d.unit,
    year_acquired: d.year_acquired === "" ? null : d.year_acquired,
    storage_location: d.storage_location || null,
    storage_conditions: d.storage_conditions || null,
    viability_date: d.viability_date || null,
    usda_zone: d.usda_zone || null,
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
  redirect(`/inventory/${savedPacketId}`);
}

export async function lookupCatalogUrlAction(formData: FormData) {
  const url = (formData.get("url") as string)?.trim();
  if (!url) {
    redirect("/inventory/new?error=" + encodeURIComponent("Paste a product URL to look up"));
  }

  const { getCatalogEntryByProductUrl } = await import("@/lib/queries");
  const entry = await getCatalogEntryByProductUrl(url);
  if (!entry) {
    redirect(
      "/inventory/new?error=" +
        encodeURIComponent("Product not found in catalog yet — try browsing Growers or enter details manually")
    );
  }

  redirect(`/inventory/new?catalog=${entry.id}`);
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
