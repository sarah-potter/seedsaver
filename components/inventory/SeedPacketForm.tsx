"use client";

import { useState } from "react";
import { SketchInput, SketchTextarea, SketchSelect } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { PlantNameAutocomplete } from "@/components/inventory/PlantNameAutocomplete";
import type { CatalogEntry, Variety, Grower, PlantSpecies } from "@/types/database";
import type { PacketDetail } from "@/lib/queries";
import { saveSeedPacketAction } from "@/lib/actions";
import { Plus, Trash2 } from "lucide-react";

type ProvenanceDraft = {
  event_type: "purchased" | "saved" | "traded" | "gifted";
  source_name: string;
  grower_id: string;
  event_date: string;
  notes: string;
};

interface SeedPacketFormProps {
  growers: Grower[];
  plants: PlantSpecies[];
  catalogEntry?: (CatalogEntry & { varieties: Variety; growers: Grower }) | null;
  packet?: PacketDetail | null;
}

export function SeedPacketForm({ growers, plants, catalogEntry, packet }: SeedPacketFormProps) {
  const variety = packet?.varieties ?? catalogEntry?.varieties;
  const catalog = packet?.catalog_entries ?? catalogEntry;

  const [commonName, setCommonName] = useState(variety?.common_name ?? "");
  const [botanicalName, setBotanicalName] = useState(variety?.botanical_name ?? "");
  const [cropType, setCropType] = useState(variety?.crop_type ?? "");

  const [provenance, setProvenance] = useState<ProvenanceDraft[]>(
    packet?.provenance_events?.map((e) => ({
      event_type: e.event_type,
      source_name: e.source_name ?? "",
      grower_id: e.grower_id ?? "",
      event_date: e.event_date ?? "",
      notes: e.notes ?? "",
    })) ?? [
      {
        event_type: catalog ? "purchased" : "saved",
        source_name: catalog?.growers?.name ?? "",
        grower_id: catalog?.grower_id ?? "",
        event_date: "",
        notes: "",
      },
    ]
  );

  const addProvenance = () => {
    setProvenance([...provenance, { event_type: "saved", source_name: "", grower_id: "", event_date: "", notes: "" }]);
  };

  const removeProvenance = (index: number) => {
    setProvenance(provenance.filter((_, i) => i !== index));
  };

  const updateProvenance = (index: number, field: keyof ProvenanceDraft, value: string) => {
    const updated = [...provenance];
    updated[index] = { ...updated[index], [field]: value };
    setProvenance(updated);
  };

  const handleSubmit = async (formData: FormData) => {
    formData.set("provenance", JSON.stringify(provenance));
    if (packet) {
      await saveSeedPacketAction(formData, packet.id);
    } else {
      await saveSeedPacketAction(formData);
    }
  };

  const handlePlantSelect = (plant: PlantSpecies) => {
    setCommonName(plant.common_name);
    setBotanicalName(plant.botanical_name);
    setCropType(plant.crop_type);
  };

  return (
    <form action={handleSubmit} className="space-y-8">
      <WobblyCard decoration="tape">
        <h2 className="font-heading text-xl font-bold">Identity</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <PlantNameAutocomplete
            plants={plants}
            commonName={commonName}
            onCommonNameChange={setCommonName}
            onPlantSelect={handlePlantSelect}
            required
          />
          <SketchInput
            label="Variety"
            name="variety_name"
            defaultValue={variety?.variety_name ?? ""}
            required
          />
          <SketchInput
            label="Botanical name"
            name="botanical_name"
            value={botanicalName}
            onChange={(e) => setBotanicalName(e.target.value)}
          />
          <SketchSelect
            label="Crop type"
            name="crop_type"
            value={cropType}
            onChange={(e) => setCropType(e.target.value)}
          >
            <option value="">—</option>
            <option value="vegetable">Vegetable</option>
            <option value="herb">Herb</option>
            <option value="flower">Flower</option>
            <option value="fruit">Fruit</option>
            <option value="grain">Grain</option>
            <option value="cover_crop">Cover crop</option>
          </SketchSelect>
        </div>
        <input
          type="hidden"
          name="catalog_entry_id"
          value={catalog?.id ?? catalogEntry?.id ?? ""}
        />
        {catalog && (
          <div className="mt-4">
            <GerminationBadge
              rate={catalog.germination_rate_pct}
              growerName={catalog.growers?.name}
              testDate={catalog.germination_test_date}
            />
            <p className="mt-2 font-body text-sm text-[#2d2d2d]/60">
              Germination data from grower catalog (read-only)
            </p>
          </div>
        )}
      </WobblyCard>

      <WobblyCard>
        <h2 className="font-heading text-xl font-bold">Inventory</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <SketchInput
            label="Quantity"
            name="quantity"
            type="number"
            min="0"
            step="any"
            defaultValue={packet?.quantity?.toString() ?? ""}
          />
          <SketchSelect label="Unit" name="unit" defaultValue={packet?.unit ?? "seeds"}>
            <option value="seeds">seeds</option>
            <option value="packet">packet</option>
            <option value="g">grams</option>
          </SketchSelect>
          <SketchInput
            label="Year acquired"
            name="year_acquired"
            type="number"
            defaultValue={packet?.year_acquired?.toString() ?? new Date().getFullYear().toString()}
          />
        </div>
      </WobblyCard>

      <WobblyCard postIt>
        <h2 className="font-heading text-xl font-bold">Storage</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <SketchInput
            label="Storage location"
            name="storage_location"
            defaultValue={packet?.storage_location ?? ""}
            placeholder="e.g. fridge drawer, seed box #2"
          />
          <SketchInput
            label="Storage conditions"
            name="storage_conditions"
            defaultValue={packet?.storage_conditions ?? ""}
            placeholder="cool & dry, airtight…"
          />
          <SketchInput
            label="Viability date"
            name="viability_date"
            type="date"
            defaultValue={packet?.viability_date ?? ""}
          />
          <SketchInput
            label="USDA zone"
            name="usda_zone"
            defaultValue={packet?.usda_zone ?? ""}
          />
        </div>
      </WobblyCard>

      <WobblyCard decoration="tack">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold">Provenance</h2>
          <button
            type="button"
            onClick={addProvenance}
            className="flex items-center gap-1 font-body text-[#2d5da1] hover:underline"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} /> Add event
          </button>
        </div>
        <div className="mt-4 space-y-4">
          {provenance.map((event, i) => (
            <div
              key={i}
              className="border-2 border-dashed border-[#2d2d2d]/40 p-4"
              style={{ borderRadius: "125px 12px 135px 10px / 10px 135px 12px 125px" }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-heading text-sm font-bold">Event {i + 1}</span>
                {provenance.length > 1 && (
                  <button type="button" onClick={() => removeProvenance(i)} aria-label="Remove event">
                    <Trash2 className="h-4 w-4 text-[#ff4d4d]" strokeWidth={2.5} />
                  </button>
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <SketchSelect
                  label="Type"
                  value={event.event_type}
                  onChange={(e) => updateProvenance(i, "event_type", e.target.value)}
                >
                  <option value="purchased">Purchased</option>
                  <option value="saved">Saved from harvest</option>
                  <option value="traded">Traded</option>
                  <option value="gifted">Gifted</option>
                </SketchSelect>
                <SketchInput
                  label="Source"
                  value={event.source_name}
                  onChange={(e) => updateProvenance(i, "source_name", e.target.value)}
                />
                <SketchSelect
                  label="Grower (optional)"
                  value={event.grower_id}
                  onChange={(e) => updateProvenance(i, "grower_id", e.target.value)}
                >
                  <option value="">—</option>
                  {growers.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </SketchSelect>
                <SketchInput
                  label="Date"
                  type="date"
                  value={event.event_date}
                  onChange={(e) => updateProvenance(i, "event_date", e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </WobblyCard>

      <WobblyCard>
        <h2 className="font-heading text-xl font-bold">Sharing</h2>
        <div className="mt-4 space-y-4">
          <SketchSelect label="Visibility" name="visibility" defaultValue={packet?.visibility ?? "private"}>
            <option value="private">Private</option>
            <option value="profile_visible">Show on public catalog</option>
          </SketchSelect>
          <label className="flex items-center gap-2 font-body">
            <input
              type="checkbox"
              name="available_for_swap"
              defaultChecked={packet?.available_for_swap ?? false}
              className="h-5 w-5 accent-[#ff4d4d]"
            />
            Available for swap
          </label>
          <SketchTextarea
            label="Notes"
            name="notes"
            defaultValue={packet?.notes ?? ""}
            placeholder="Your garden notes…"
          />
        </div>
      </WobblyCard>

      <SketchButton type="submit" className="w-full">
        {packet ? "Save changes" : "Add packet"}
      </SketchButton>
    </form>
  );
}
