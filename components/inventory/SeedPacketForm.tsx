"use client";

import { useState } from "react";
import { SketchInput, SketchTextarea, SketchSelect } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { PlantNameAutocomplete } from "@/components/inventory/PlantNameAutocomplete";
import { VarietyNameAutocomplete } from "@/components/inventory/VarietyNameAutocomplete";
import { SourceAutocomplete } from "@/components/inventory/SourceAutocomplete";
import { wobblySm } from "@/lib/design-tokens";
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

export function SeedPacketForm({ growers, plants = [], catalogEntry, packet }: SeedPacketFormProps) {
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

  const [varietyName, setVarietyName] = useState(variety?.variety_name ?? "");
  const [selectedCatalogEntry, setSelectedCatalogEntry] = useState(catalog);

  const handleCatalogSelect = (entry: CatalogEntry & { varieties: Variety; growers: Grower }) => {
    setSelectedCatalogEntry(entry);
    setCommonName(entry.varieties.common_name);
    setBotanicalName(entry.varieties.botanical_name ?? "");
    setCropType(entry.varieties.crop_type ?? "");
    setVarietyName(entry.varieties.variety_name);
    
    // Auto-update provenance if it's currently empty or just the default
    if (provenance.length === 1 && !provenance[0].source_name) {
      setProvenance([{
        event_type: "purchased",
        source_name: entry.growers.name,
        grower_id: entry.growers.id,
        event_date: "",
        notes: "",
      }]);
    }
  };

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

  const [isIdentitySaved, setIsIdentitySaved] = useState(!!packet || !!catalogEntry);

  const handlePlantSelect = (plant: PlantSpecies) => {
    setCommonName(plant.common_name);
    setBotanicalName(plant.botanical_name);
    setCropType(plant.crop_type);
  };

  return (
    <form action={handleSubmit} className="space-y-8">
      <WobblyCard decoration="tape">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold">Identity</h2>
          {isIdentitySaved && (
            <button
              type="button"
              onClick={() => setIsIdentitySaved(false)}
              className="font-body text-sm text-[#2d5da1] underline"
            >
              Edit
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <PlantNameAutocomplete
            plants={plants}
            commonName={commonName}
            onCommonNameChange={setCommonName}
            onPlantSelect={handlePlantSelect}
            required
            disabled={isIdentitySaved}
          />
          <VarietyNameAutocomplete
            commonName={commonName}
            varietyName={varietyName}
            onVarietyNameChange={setVarietyName}
            required
            disabled={isIdentitySaved}
          />
          <div className="flex flex-col gap-1">
            <label className="font-body text-base text-[#2d2d2d]">Latin name</label>
            <div
              className={`flex h-12 w-full items-center border-2 border-[#2d2d2d] px-4 font-body italic ${
                isIdentitySaved ? "bg-white text-[#2d2d2d]" : "bg-[#e5e0d8]/30 text-[#2d2d2d]/70"
              }`}
              style={{ borderRadius: wobblySm }}
            >
              {botanicalName || "—"}
            </div>
            <input type="hidden" name="botanical_name" value={botanicalName} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-body text-base text-[#2d2d2d]">Crop type</label>
            <div
              className={`flex h-12 w-full items-center border-2 border-[#2d2d2d] px-4 font-body capitalize ${
                isIdentitySaved ? "bg-white text-[#2d2d2d]" : "bg-[#e5e0d8]/30 text-[#2d2d2d]/70"
              }`}
              style={{ borderRadius: wobblySm }}
            >
              {cropType || "—"}
            </div>
            <input type="hidden" name="crop_type" value={cropType} />
          </div>
        </div>
        {!isIdentitySaved && (
          <div className="mt-6 flex justify-end">
            <SketchButton
              type="button"
              onClick={() => setIsIdentitySaved(true)}
              disabled={!commonName.trim() || !varietyName.trim()}
            >
              Next: Add Source & Details
            </SketchButton>
          </div>
        )}
      </WobblyCard>

      {isIdentitySaved && (
        <>
          <WobblyCard>
            <h2 className="font-heading text-xl font-bold">Source</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <SourceAutocomplete
                growers={growers}
                value={provenance[0].source_name}
                onChange={(val) => updateProvenance(0, "source_name", val)}
                onGrowerSelect={(g) => updateProvenance(0, "grower_id", g?.id ?? "")}
              />
              <SketchSelect
                label="Acquisition type"
                value={provenance[0].event_type}
                onChange={(e) => updateProvenance(0, "event_type", e.target.value)}
              >
                <option value="purchased">Purchased</option>
                <option value="saved">Saved from harvest</option>
                <option value="traded">Traded</option>
                <option value="gifted">Gifted</option>
              </SketchSelect>
              <SketchInput
                label="Date acquired"
                type="date"
                value={provenance[0].event_date}
                onChange={(e) => updateProvenance(0, "event_date", e.target.value)}
              />
              <SketchInput
                label="Notes"
                value={provenance[0].notes}
                onChange={(e) => updateProvenance(0, "notes", e.target.value)}
                placeholder="e.g. from the spring seed swap"
              />
            </div>
            
            <input
              type="hidden"
              name="catalog_entry_id"
              value={selectedCatalogEntry?.id ?? ""}
            />
            {selectedCatalogEntry ? (
              <div className="mt-6">
                <GerminationBadge
                  rate={selectedCatalogEntry.germination_rate_pct}
                  growerName={selectedCatalogEntry.growers?.name}
                  testDate={selectedCatalogEntry.germination_test_date}
                />
                <p className="mt-2 font-body text-sm text-[#2d2d2d]/60">
                  Germination data linked from {selectedCatalogEntry.growers?.name} catalog
                </p>
              </div>
            ) : provenance[0].grower_id ? (
              <div
                className="mt-6 border-2 border-dashed border-[#2d2d2d]/40 p-4"
                style={{ borderRadius: wobblySm }}
              >
                <p className="font-body text-sm text-[#2d2d2d]/70">
                  We don't have {varietyName} in our {growers.find((g) => g.id === provenance[0].grower_id)?.name} catalog yet.
                </p>
                <button type="button" className="mt-2 font-body text-sm text-[#2d5da1] underline">
                  Search grower website (Coming soon)
                </button>
              </div>
            ) : null}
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
              <h2 className="font-heading text-xl font-bold">Additional Provenance</h2>
              <button
                type="button"
                onClick={addProvenance}
                className="flex items-center gap-1 font-body text-[#2d5da1] hover:underline"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} /> Add event
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {provenance.slice(1).map((event, i) => {
                const actualIndex = i + 1;
                return (
                  <div
                    key={actualIndex}
                    className="border-2 border-dashed border-[#2d2d2d]/40 p-4"
                    style={{ borderRadius: wobblySm }}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-heading text-sm font-bold">Previous Generation</span>
                      <button
                        type="button"
                        onClick={() => removeProvenance(actualIndex)}
                        aria-label="Remove event"
                      >
                        <Trash2 className="h-4 w-4 text-[#ff4d4d]" strokeWidth={2.5} />
                      </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <SketchSelect
                        label="Type"
                        value={event.event_type}
                        onChange={(e) => updateProvenance(actualIndex, "event_type", e.target.value)}
                      >
                        <option value="purchased">Purchased</option>
                        <option value="saved">Saved from harvest</option>
                        <option value="traded">Traded</option>
                        <option value="gifted">Gifted</option>
                      </SketchSelect>
                      <SketchInput
                        label="Source"
                        value={event.source_name}
                        onChange={(e) => updateProvenance(actualIndex, "source_name", e.target.value)}
                      />
                      <SketchSelect
                        label="Grower (optional)"
                        value={event.grower_id}
                        onChange={(e) => updateProvenance(actualIndex, "grower_id", e.target.value)}
                      >
                        <option value="">—</option>
                        {growers.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </SketchSelect>
                      <SketchInput
                        label="Date"
                        type="date"
                        value={event.event_date}
                        onChange={(e) => updateProvenance(actualIndex, "event_date", e.target.value)}
                      />
                    </div>
                  </div>
                );
              })}
              {provenance.length === 1 && (
                <p className="font-body text-sm text-[#2d2d2d]/60">
                  Track previous generations or seed history here.
                </p>
              )}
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
        </>
      )}
    </form>
  );
}
