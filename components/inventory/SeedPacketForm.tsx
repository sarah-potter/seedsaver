"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { SketchInput, SketchTextarea, SketchSelect } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { PlantNameAutocomplete } from "@/components/inventory/PlantNameAutocomplete";
import { VarietyNameAutocomplete } from "@/components/inventory/VarietyNameAutocomplete";
import { SourceAutocomplete } from "@/components/inventory/SourceAutocomplete";
import { CatalogVarietySearch, type CatalogEntryWithRelations } from "@/components/inventory/CatalogVarietySearch";
import { CatalogUrlImportLink } from "@/components/inventory/CatalogUrlImportLink";
import { wobblySm } from "@/lib/design-tokens";
import type { CatalogEntry, Variety, Grower, PlantSpecies } from "@/types/database";
import type { PacketDetail } from "@/lib/queries";
import { getPhotoUrl } from "@/lib/utils";
import { saveSeedPacketAction } from "@/lib/actions";
import { searchVendorProductAction, scrapeVendorProductAction } from "@/lib/actions/scraping";
import { Plus, Trash2, Loader2, CheckCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ScrapedProductSummary, ScrapedProductDetails } from "@/lib/scraping/bakercreek";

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

  // Auto-fill state
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<ScrapedProductSummary[]>([]);
  const [isScraping, setIsScraping] = useState(false);
  const [scrapedData, setScrapedData] = useState<ScrapedProductDetails | null>(null);

  const [selectedCatalogEntry, setSelectedCatalogEntry] = useState(catalog);
  const [scrapedVendorUrl, setScrapedVendorUrl] = useState("");
  const [vendorImageBroken, setVendorImageBroken] = useState(false);

  // Photos state
  const vendorImageUrl =
    !vendorImageBroken && (scrapedData?.image_url || selectedCatalogEntry?.image_url || "")
      ? scrapedData?.image_url || selectedCatalogEntry?.image_url || ""
      : "";
  const [removedVendorImage, setRemovedVendorImage] = useState(false);
  const [photos, setPhotos] = useState<{ url: string; file?: File }[]>(
    packet?.photos?.map(p => ({ url: getPhotoUrl(p.storage_path) })) || []
  );

  // Derive the images list (vendor image if present/unremoved, plus user photos)
  const allImages = useMemo(() => {
    const list = [...photos];
    if (vendorImageUrl && !removedVendorImage) {
      list.unshift({ url: vendorImageUrl });
    }
    return list;
  }, [photos, vendorImageUrl, removedVendorImage]);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = () => setCurrentImageIndex(i => (i + 1) % allImages.length);
  const prevImage = () => setCurrentImageIndex(i => (i - 1 + allImages.length) % allImages.length);

  // Handle photo upload
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      // Create a temporary object URL for immediate preview
      const objectUrl = URL.createObjectURL(file);
      setPhotos(prev => [...prev, { url: objectUrl, file }]);
      // The image list length will increase by 1, so the new index is the current length
      setCurrentImageIndex(allImages.length); 
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const [lifeCycle, setLifeCycle] = useState(variety?.life_cycle ?? catalogEntry?.life_cycle ?? "");
  const [daysToMaturity, setDaysToMaturity] = useState<string | number>(variety?.days_to_maturity ?? catalogEntry?.days_to_maturity ?? "");
  const [daysToGermination, setDaysToGermination] = useState<string | number>(variety?.days_to_germination ?? catalogEntry?.days_to_germination ?? "");

  const [provenance, setProvenance] = useState<ProvenanceDraft[]>(
    packet?.provenance_events && packet.provenance_events.length > 0
      ? packet.provenance_events.map((e) => ({
          event_type: e.event_type as any,
          source_name: e.source_name ?? "",
          grower_id: e.grower_id ?? "",
          event_date: e.event_date ?? "",
          notes: e.notes ?? "",
        }))
      : [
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

  const [isPublic, setIsPublic] = useState(packet ? packet.visibility === "profile_visible" : true);
  const [notes, setNotes] = useState(packet?.notes ?? "");


  const addProvenance = () => {
    setProvenance([...provenance, { event_type: "saved", source_name: "", grower_id: "", event_date: "", notes: "" }]);
  };

  const removeProvenance = (index: number) => {
    setProvenance(provenance.filter((_, i) => i !== index));
  };

  const updateProvenance = (index: number, field: keyof ProvenanceDraft, value: string) => {
    setProvenance((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      
      // Auto-adjust acquisition type based on source name / grower id
      if (index === 0) {
        if (field === "grower_id" && value) {
           updated[0].event_type = "purchased";
        } else if (field === "source_name" && (value === "Personal Harvest" || value === "Foraged")) {
           updated[0].event_type = "saved";
        }
      }
      
      return updated;
    });
  };

  const handleSubmit = async (formData: FormData) => {
    formData.set("provenance", JSON.stringify(provenance));
    // Append user uploaded photos to form data
    photos.forEach((photo, idx) => {
      if (photo.file) {
        formData.append(`new_photo_${idx}`, photo.file);
      }
    });
    if (packet) {
      await saveSeedPacketAction(formData, packet.id);
    } else {
      await saveSeedPacketAction(formData);
    }
  };

  // UI Layout Grouping
  const isCompany = !!provenance[0]?.grower_id;
  const isPersonal = provenance[0]?.source_name === "Personal Harvest" || provenance[0]?.source_name === "Foraged";

  const handlePlantSelect = (plant: PlantSpecies) => {
    setCommonName(plant.common_name);
    setBotanicalName(plant.botanical_name);
    setCropType(plant.crop_type);
    setVarietyName("");
    setSelectedCatalogEntry(null);
    setScrapedData(null);
    setSearchResults([]);
  };

  const handleCatalogSelect = (entry: CatalogEntryWithRelations) => {
    const variety = entry.varieties;
    const grower = entry.growers;
    if (!variety?.variety_name || !grower?.name) return;

    setCommonName(variety.common_name ?? "");
    setVarietyName(variety.variety_name);
    setBotanicalName(variety.botanical_name ?? "");
    setCropType(variety.crop_type ?? "");
    setLifeCycle(entry.life_cycle ?? variety.life_cycle ?? "");
    setDaysToMaturity(
      entry.days_to_maturity ?? variety.days_to_maturity ?? ""
    );
    setDaysToGermination(
      entry.days_to_germination ?? variety.days_to_germination ?? ""
    );
    setSelectedCatalogEntry(entry);
    setScrapedData(null);
    setScrapedVendorUrl("");
    setRemovedVendorImage(false);
    setVendorImageBroken(false);
    setCurrentImageIndex(0);
    setSearchResults([]);

    setProvenance((prev) => {
      const updated = [...prev];
      updated[0] = {
        ...updated[0],
        grower_id: entry.grower_id,
        source_name: grower.name,
        event_type: "purchased",
      };
      return updated;
    });
  };

  useEffect(() => {
    const currentGrowerId = provenance[0]?.grower_id;
    if (!currentGrowerId || !varietyName) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchResults([]);
      return;
    }

    if (selectedCatalogEntry && selectedCatalogEntry.grower_id === currentGrowerId) {
      return;
    }
    const grower = growers.find((g) => g.id === currentGrowerId);
    if (!grower) return;

    const lower = grower.name.toLowerCase();
    if (lower.includes("baker creek") || lower.includes("rare seeds") || lower.includes("rareseeds")) {
      const query = `${commonName} ${varietyName}`.trim();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsSearching(true);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchResults([]);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScrapedData(null);
      searchVendorProductAction(grower.name, query)
        .then((results) => {
          setSearchResults(results);
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setIsSearching(false);
        });
    }
  }, [provenance[0]?.grower_id, varietyName, commonName, growers]);

  const handleScrapeSelect = async (result: ScrapedProductSummary) => {
    const growerId = provenance[0].grower_id;
    const grower = growers.find(g => g.id === growerId);
    if (!grower) return;

    // Remove things like "Tomato Seeds" or common name from the Baker creek title
    // E.g. "Tomato Seeds Cherokee Purple" -> "Cherokee Purple"
    let newVarietyName = result.title;
    if (newVarietyName.toLowerCase().includes("seeds")) {
      newVarietyName = newVarietyName.replace(/seeds?,?/i, "").trim();
    }
    if (commonName) {
      newVarietyName = newVarietyName.replace(new RegExp(commonName, "i"), "").trim();
    }
    // Set the form input's variety name to the cleaned up result title
    setVarietyName(newVarietyName || result.title);

    setIsScraping(true);
    try {
      const data = await scrapeVendorProductAction(grower.name, result.url);
      setScrapedData(data);
      setScrapedVendorUrl(result.url);
      setSelectedCatalogEntry(null);
      setRemovedVendorImage(false);
      setVendorImageBroken(false);
      setCurrentImageIndex(0);
      if (data.botanical_name) setBotanicalName(data.botanical_name);
      if (data.life_cycle && !lifeCycle) setLifeCycle(data.life_cycle);
      if (data.days_to_maturity && !daysToMaturity) setDaysToMaturity(data.days_to_maturity);
      if (data.days_to_germination && !daysToGermination) setDaysToGermination(data.days_to_germination);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScraping(false);
    }
  };

  const selectedGrower = growers.find((g) => g.id === provenance[0]?.grower_id);
  const canPickVariety = !!commonName.trim() && !!provenance[0]?.source_name.trim();

  return (
    <form id="packet-form" action={handleSubmit} className="grid items-start gap-12 xl:grid-cols-[3fr_2fr]">
      <div className="space-y-8">
        {/* Card 1: Identity & Acquisition */}
        <WobblyCard decoration="tape" interactive={false}>
          <h2 className="font-heading text-xl font-bold">Identity & Source</h2>

          <div className="mt-4 space-y-4">
            <PlantNameAutocomplete
              plants={plants}
              commonName={commonName}
              onCommonNameChange={(val) => {
                setCommonName(val);
                setVarietyName("");
                setSelectedCatalogEntry(null);
                setScrapedData(null);
              }}
              onPlantSelect={handlePlantSelect}
              required
            />

            <SourceAutocomplete
              growers={growers}
              value={provenance[0].source_name}
              onChange={(val) => {
                updateProvenance(0, "source_name", val);
                setVarietyName("");
                setSelectedCatalogEntry(null);
                setScrapedData(null);
                setSearchResults([]);
              }}
              onGrowerSelect={(g) => {
                updateProvenance(0, "grower_id", g?.id ?? "");
                setVarietyName("");
                setSelectedCatalogEntry(null);
                setScrapedData(null);
                setSearchResults([]);
              }}
            />

            {isCompany && selectedGrower ? (
              <CatalogVarietySearch
                commonName={commonName}
                growerId={provenance[0].grower_id}
                growerName={selectedGrower.name}
                varietyName={varietyName}
                onVarietyNameChange={setVarietyName}
                onSelectEntry={handleCatalogSelect}
                disabled={!canPickVariety}
              />
            ) : (
              <VarietyNameAutocomplete
                commonName={commonName}
                varietyName={varietyName}
                onVarietyNameChange={setVarietyName}
              />
            )}

            {isSearching && (
              <div className="flex items-center gap-2 font-body text-sm text-[var(--color-pencil)]/60">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching {selectedGrower?.name} catalog…
              </div>
            )}

            {!isSearching && searchResults.length > 0 && !scrapedData && (
              <div className="w-full rounded-md border-2 border-dashed border-[var(--color-pencil)]/40 p-3">
                <p className="mb-3 font-heading text-sm font-bold text-[var(--color-pencil)]">
                  Found on {selectedGrower?.name}
                </p>
                <div className="flex flex-col gap-2">
                  {searchResults.map((res) => (
                    <button
                      key={res.url}
                      type="button"
                      onClick={() => handleScrapeSelect(res)}
                      disabled={isScraping}
                      className="flex w-full items-center gap-3 rounded border-2 border-[var(--color-pencil)] bg-white p-2 text-left font-body text-sm hover:bg-[var(--color-gray-100)] hover:shadow-[2px_2px_0px_var(--color-pencil)] disabled:opacity-50 transition-all"
                    >
                      {isScraping ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Plus className="h-4 w-4 shrink-0" />}
                      <span className="line-clamp-2 leading-tight flex-1">{res.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <SketchSelect
              label="Acquisition type"
              value={provenance[0].event_type}
              onChange={(e) => updateProvenance(0, "event_type", e.target.value)}
            >
              {isCompany ? (
                <>
                  <option value="purchased">Purchased</option>
                  <option value="traded">Traded</option>
                  <option value="gifted">Gifted</option>
                </>
              ) : isPersonal ? (
                <option value="saved">Saved from harvest / Foraged</option>
              ) : (
                <>
                  <option value="purchased">Purchased</option>
                  <option value="saved">Saved from harvest</option>
                  <option value="traded">Traded</option>
                  <option value="gifted">Gifted</option>
                </>
              )}
            </SketchSelect>
            <SketchInput
              label="Date acquired"
              type="date"
              value={provenance[0].event_date}
              onChange={(e) => updateProvenance(0, "event_date", e.target.value)}
            />
          </div>

          {!packet && <CatalogUrlImportLink />}
        </WobblyCard>

        {/* Card 2: Growing, Inventory & Storage */}
        <WobblyCard decoration="tape" interactive={false}>
          <h2 className="font-heading text-xl font-bold">Growing & Storage</h2>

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

          <div className="mt-6 grid gap-4 md:grid-cols-3">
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
          </div>

          <div className="mt-8 border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <SketchSelect
                label="Life cycle"
                name="life_cycle"
                value={lifeCycle}
                onChange={(e) => setLifeCycle(e.target.value)}
              >
                <option value="">—</option>
                <option value="Annual">Annual</option>
                <option value="Perennial">Perennial</option>
                <option value="Biennial">Biennial</option>
                <option value="Tender Perennial">Tender Perennial</option>
              </SketchSelect>
              <SketchInput
                label="Days to maturity"
                name="days_to_maturity"
                type="number"
                value={daysToMaturity}
                onChange={(e) => setDaysToMaturity(e.target.value)}
                placeholder="e.g. 65"
              />
              <SketchInput
                label="Days to germinate"
                name="days_to_germination"
                type="number"
                value={daysToGermination}
                onChange={(e) => setDaysToGermination(e.target.value)}
                placeholder="e.g. 10"
              />
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label className="font-body text-base text-[var(--color-pencil)]/70">Latin name</label>
                <div className="flex min-h-12 w-full items-center font-body text-lg italic text-[var(--color-pencil)]">
                  {botanicalName || "—"}
                </div>
                <input type="hidden" name="botanical_name" value={botanicalName} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-body text-base text-[var(--color-pencil)]/70">Crop type</label>
                <div className="flex min-h-12 w-full items-center font-body text-lg capitalize text-[var(--color-pencil)]">
                  {cropType || "—"}
                </div>
                <input type="hidden" name="crop_type" value={cropType} />
              </div>
            </div>
          </div>

          <div className="mt-8 border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-6">
            <h3 className="font-heading text-lg font-bold">Sharing</h3>
            <div className="mt-4 space-y-4">
              <label className="flex items-center gap-2 font-body">
                <input
                  type="checkbox"
                  name="visibility"
                  value="profile_visible"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="h-5 w-5 accent-[var(--color-primary-500)]"
                />
                Public
              </label>
              <label className="flex items-center gap-2 font-body">
                <input
                  type="checkbox"
                  name="available_for_swap"
                  defaultChecked={packet?.available_for_swap ?? false}
                  className="h-5 w-5 accent-[var(--color-primary-500)]"
                />
                Open to sell to or trade
              </label>
              {isPublic ? (
                <SketchTextarea
                  label="Public Notes"
                  name="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes visible if shared publicly..."
                />
              ) : (
                <input type="hidden" name="notes" value={notes} />
              )}
            </div>
          </div>
        </WobblyCard>

        {/* Card 3: Events */}
        <WobblyCard decoration="tape" interactive={false}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold">Events</h2>
            <button
              type="button"
              onClick={addProvenance}
              className="flex items-center gap-1 font-body hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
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
                  className="border-2 border-dashed border-[var(--color-pencil)]/40 p-4"
                  style={{ borderRadius: wobblySm }}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-heading text-sm font-bold">Previous Generation</span>
                    <button
                      type="button"
                      onClick={() => removeProvenance(actualIndex)}
                      aria-label="Remove event"
                    >
                      <Trash2 className="h-4 w-4 text-[var(--color-danger-500)]" strokeWidth={2.5} />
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
              <p className="font-body text-sm text-[var(--color-pencil)]/60">
                Track previous generations or seed history here.
              </p>
            )}
          </div>
        </WobblyCard>

        {/* Card: Notes */}
        <WobblyCard decoration="tape" interactive={false}>
          <h2 className="font-heading text-xl font-bold">Notes</h2>
          <div className="mt-4">
            <SketchTextarea
              label="Notes"
              value={provenance[0].notes}
              onChange={(e) => updateProvenance(0, "notes", e.target.value)}
              placeholder="e.g. from the spring seed swap"
            />
          </div>
        </WobblyCard>
      </div>

      {/* Right Column: Seed Packet UI & Submit */}
      <div className="sticky top-[230px] space-y-6">
        <WobblyCard className="overflow-hidden p-0" interactive={false}>
            {/* 4:3 Image Container */}
            <div className="relative aspect-4/3 w-full border-b-2 border-[var(--color-pencil)] bg-[var(--color-muted)]/30 group">
            {allImages.length > 0 ? (
              <>
                <img 
                  src={allImages[currentImageIndex].url} 
                  alt={varietyName || "Seed packet"} 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setVendorImageBroken(true)}
                />
                {allImages.length > 1 && (
                  <>
                    <button 
                      type="button" 
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white z-10"
                    >
                      <ChevronLeft className="h-6 w-6 text-[var(--color-pencil)]" />
                    </button>
                    <button 
                      type="button" 
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white z-10"
                    >
                      <ChevronRight className="h-6 w-6 text-[var(--color-pencil)]" />
                    </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                      {allImages.map((_, i) => (
                        <div 
                          key={i} 
                          className={`h-2 w-2 rounded-full border border-[var(--color-pencil)] ${i === currentImageIndex ? 'bg-white' : 'bg-white/40'}`} 
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center font-heading text-xl font-bold text-[var(--color-pencil)]/30">
                <span className="text-4xl opacity-50">🌱</span>
                <span className="mt-2 tracking-wide">Seed Packet</span>
              </div>
            )}
          </div>

          <div className="p-5">
            <div className="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--color-support-500)]">
              <span>{cropType || "Crop Type"}</span>
              {lifeCycle && (
                <span className="text-[var(--color-pencil)]/60">{lifeCycle}</span>
              )}
            </div>
            <h3 className="font-heading text-2xl font-bold leading-tight text-[var(--color-pencil)]">
              {varietyName || "Variety Name"}
            </h3>
            <p className="mt-1 font-body text-sm italic text-[var(--color-pencil)]/70">
              {botanicalName || commonName || "Plant Name"}
            </p>

            <div className="mt-4 space-y-2 border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-4 font-body text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--color-pencil)]/60 shrink-0">Source</span>
                <span className="font-bold text-right line-clamp-1 truncate">
                  {growers.find(g => g.id === provenance[0]?.grower_id)?.name || provenance[0]?.source_name || "—"}
                </span>
              </div>

              {daysToMaturity && (
                <div className="flex justify-between">
                  <span className="text-[var(--color-pencil)]/60">Maturity</span>
                  <span className="font-bold">{daysToMaturity} days</span>
                </div>
              )}
              {daysToGermination && (
                <div className="flex justify-between">
                  <span className="text-[var(--color-pencil)]/60">Germination</span>
                  <span className="font-bold">{daysToGermination} days</span>
                </div>
              )}
              {lifeCycle && (
                <div className="flex justify-between">
                  <span className="text-[var(--color-pencil)]/60">Life Cycle</span>
                  <span className="font-bold capitalize">{lifeCycle}</span>
                </div>
              )}
            </div>

            {(scrapedData || selectedCatalogEntry) && (
              <div className="mt-4 flex w-full items-center justify-center gap-1.5 rounded bg-[var(--color-support-100)]/30 py-1.5 font-body text-xs font-bold text-[var(--color-support-700)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Auto-filled from {growers.find(g => g.id === provenance[0]?.grower_id)?.name || provenance[0]?.source_name || "catalog"}
              </div>
            )}
          </div>
        </WobblyCard>

        {/* Card 4: Additional Photos */}
        <WobblyCard decoration="tack" interactive={false}>
          <h2 className="font-heading text-xl font-bold">Photos</h2>
          <p className="mt-2 font-body text-sm text-[var(--color-pencil)]/60">
            Upload photos of your plants, harvest, or the physical packet. (Coming Soon)
          </p>
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handlePhotoUpload}
            />
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded border-2 border-dashed border-[var(--color-pencil)]/40 bg-[var(--color-muted)]/20 font-body text-xs text-[var(--color-pencil)]/60 hover:bg-[var(--color-muted)]/40 hover:text-[var(--color-pencil)] cursor-pointer disabled:opacity-50"
            >
              {uploadingPhoto ? (
                 <Loader2 className="h-6 w-6 mb-1 animate-spin" />
              ) : (
                 <Plus className="h-6 w-6 mb-1" />
              )}
              Upload
            </button>
            {vendorImageUrl && !removedVendorImage && (
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded border-2 border-[var(--color-pencil)]">
                <img src={vendorImageUrl} alt="Vendor photo" className="h-full w-full object-cover" referrerPolicy="no-referrer" onError={() => setVendorImageBroken(true)} />
                <button 
                  type="button" 
                  onClick={() => {
                    setRemovedVendorImage(true);
                    if (currentImageIndex === 0) setCurrentImageIndex(0); 
                  }}
                  className="absolute top-1 right-1 rounded-full bg-white/80 p-1 hover:bg-[var(--color-danger-500)] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {photos.map((photo, i) => {
               // The visual index is i + (vendorImage present ? 1 : 0)
               return (
                <div key={i} className="relative h-24 w-24 shrink-0 overflow-hidden rounded border-2 border-[var(--color-pencil)]">
                  <img src={photo.url} alt="User photo" className="h-full w-full object-cover" />
                  <button 
                    type="button" 
                    onClick={() => {
                      setPhotos(p => p.filter((_, idx) => idx !== i));
                      setCurrentImageIndex(0); // reset just in case
                    }}
                    className="absolute top-1 right-1 rounded-full bg-white/80 p-1 hover:bg-[var(--color-danger-500)] hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </WobblyCard>

        {/* Hidden inputs to capture scraped data in the form submission */}
        {scrapedData?.planting_depth && <input type="hidden" name="scraped_planting_depth" value={scrapedData.planting_depth} />}
        {scrapedData?.spacing_notes && <input type="hidden" name="scraped_spacing_notes" value={scrapedData.spacing_notes} />}
        {scrapedVendorUrl && <input type="hidden" name="scraped_vendor_url" value={scrapedVendorUrl} />}
        {vendorImageUrl && !removedVendorImage && (
          <input type="hidden" name="scraped_image_url" value={vendorImageUrl} />
        )}
        
        <input type="hidden" name="catalog_entry_id" value={selectedCatalogEntry?.id ?? ""} />
      </div>
    </form>
  );
}
