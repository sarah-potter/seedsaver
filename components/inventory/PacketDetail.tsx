import Link from "next/link";
import type { PacketDetail as PacketDetailData } from "@/lib/queries";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { SwapBadge } from "@/components/ui/GerminationBadge";
import { getPhotoUrl } from "@/lib/utils";
import Image from "next/image";

interface ProvenanceTimelineProps {
  events: PacketDetailData["provenance_events"];
}

export function ProvenanceTimeline({ events }: ProvenanceTimelineProps) {
  const sorted = [...events].sort((a, b) => a.event_order - b.event_order);

  if (!sorted.length) {
    return <p className="font-body text-[var(--color-pencil)]/60">No provenance recorded.</p>;
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-dashed border-[var(--color-pencil)] pl-6">
      {sorted.map((event) => (
        <li key={event.id} className="relative">
          <div
            className="absolute -left-[31px] top-1 h-4 w-4 border-2 border-[var(--color-pencil)] bg-[var(--color-postit)]"
            style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px" }}
          />
          <p className="font-heading font-bold capitalize">{event.event_type}</p>
          {event.source_name && <p className="font-body">{event.source_name}</p>}
          {event.event_date && (
            <p className="font-body text-sm text-[var(--color-pencil)]/60">
              {new Date(event.event_date).toLocaleDateString()}
            </p>
          )}
          {event.notes && <p className="mt-1 font-body text-sm italic">{event.notes}</p>}
        </li>
      ))}
    </ol>
  );
}

interface PacketDetailViewProps {
  packet: PacketDetailData;
  isOwner: boolean;
}

export function PacketDetail({ packet, isOwner }: PacketDetailViewProps) {
  const catalog = packet.catalog_entries;
  const variety = packet.varieties;
  const heroImage = packet.photos?.[0]?.storage_path 
    ? getPhotoUrl(packet.photos[0].storage_path) 
    : catalog?.image_url;

  const displayLifeCycle = variety.life_cycle || catalog?.life_cycle;

  return (
    <div className="space-y-8">
      <WobblyCard className="overflow-hidden p-0" interactive={false}>
        {/* Hero Section */}
        <div className="relative aspect-video w-full border-b-2 border-[var(--color-pencil)] bg-[var(--color-muted)]/30">
          {heroImage ? (
            <img src={heroImage} alt="Packet" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center font-heading text-xl font-bold text-[var(--color-pencil)]/30">
              <span className="text-6xl opacity-50">🌱</span>
            </div>
          )}
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent/0 pointer-events-none" />
          
          {/* Text Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
            <div className="flex justify-between items-end gap-4">
              <div>
                <p className="font-body text-lg text-white/80 capitalize">
                  {displayLifeCycle && <span className="mr-1">{displayLifeCycle}</span>}
                  {variety.common_name}
                </p>
                <h1 className="font-heading text-4xl font-bold">{variety.variety_name}</h1>
                {variety.botanical_name && (
                  <p className="mt-1 font-body italic text-white/70">{variety.botanical_name}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-6 md:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {packet.available_for_swap && <SwapBadge />}
              {variety.tags?.map((tag) => (
                <span
                  key={tag}
                  className="border-2 border-[var(--color-pencil)] bg-[var(--color-muted)] px-2 py-0.5 text-sm capitalize"
                  style={{ borderRadius: "125px 12px 135px 10px / 10px 135px 12px 125px" }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            <DetailField label="Crop type" value={variety.crop_type || "—"} className="capitalize" />
            <DetailField label="Life cycle" value={displayLifeCycle || "—"} className="capitalize" />
            <DetailField label="Maturity" value={catalog?.days_to_maturity?.toString() || variety.days_to_maturity?.toString() ? `${catalog?.days_to_maturity || variety.days_to_maturity} days` : "—"} />
            <DetailField label="Germination" value={catalog?.days_to_germination?.toString() || variety.days_to_germination?.toString() ? `${catalog?.days_to_germination || variety.days_to_germination} days` : "—"} />
            <DetailField label="Planting depth" value={catalog?.planting_depth || "—"} />
            <DetailField label="Spacing" value={catalog?.spacing_notes || "—"} />
            <DetailField label="Quantity" value={packet.quantity != null ? `${packet.quantity} ${packet.unit}` : "—"} />
            <DetailField label="Year acquired" value={packet.year_acquired?.toString() ?? "—"} />
            <DetailField label="Storage" value={packet.storage_location ?? "—"} />
          </div>

          {/* Notes & Storage section if present */}
          {(packet.storage_conditions || packet.viability_date || packet.notes) && (
            <div className="border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-6">
              <h2 className="font-heading text-xl font-bold">Notes &amp; storage</h2>
              <div className="mt-4 space-y-2 font-body">
                {packet.storage_conditions && <p>Conditions: {packet.storage_conditions}</p>}
                {packet.viability_date && (
                  <p>Viable until: {new Date(packet.viability_date).toLocaleDateString()}</p>
                )}
                {packet.notes && <p className="italic">{packet.notes}</p>}
              </div>
            </div>
          )}

          {/* Catalog data if present */}
          {catalog && (
            <div className="border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-6">
              <h2 className="font-heading text-xl font-bold">Grower catalog data</h2>
              <p className="mt-1 font-body text-sm text-[var(--color-pencil)]/60">
                From{" "}
                <Link href={`/growers/${catalog.growers.slug}`} className="hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4">
                  {catalog.growers.name}
                </Link>
              </p>
              {(catalog.germination_rate_pct != null || catalog.germination_test_date) && (
                <div className="mt-4 flex flex-wrap gap-4">
                  <GerminationBadge
                    rate={catalog.germination_rate_pct}
                    growerName={catalog.growers.name}
                    testDate={catalog.germination_test_date}
                  />
                </div>
              )}
              <div className="mt-4 grid gap-2 sm:grid-cols-2 font-body text-sm">
                {catalog.germination_method && <p><span className="text-[var(--color-pencil)]/60">Method:</span> {catalog.germination_method}</p>}
                {catalog.germination_notes && <p className="col-span-full italic mt-2">{catalog.germination_notes}</p>}
              </div>
            </div>
          )}

          {/* Provenance / Events */}
          <div className="border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-6">
            <h2 className="font-heading text-xl font-bold">Events</h2>
            <div className="mt-4">
              <ProvenanceTimeline events={packet.provenance_events} />
            </div>
          </div>
          
          {/* Extra Photos */}
          {packet.photos && packet.photos.length > 1 && (
            <div className="border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-6">
              <h2 className="font-heading text-xl font-bold">More photos</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {packet.photos.slice(1).map((photo, i) => (
                  <div
                    key={photo.id}
                    className={`overflow-hidden border-2 border-[var(--color-pencil)] ${i % 2 === 0 ? "rotate-1" : "-rotate-1"}`}
                    style={{ borderRadius: "185px 20px 195px 18px / 18px 195px 20px 185px" }}
                  >
                    <Image
                      src={getPhotoUrl(photo.storage_path)}
                      alt={photo.caption ?? "Seed packet photo"}
                      width={300}
                      height={300}
                      className="h-48 w-full object-cover"
                    />
                    {photo.caption && (
                      <p className="p-2 font-body text-sm">{photo.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
        </div>
      </WobblyCard>
    </div>
  );
}

function DetailField({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <p className="font-body text-sm text-[var(--color-pencil)]/60">{label}</p>
      <p className={`font-heading text-lg font-bold ${className || ""}`}>{value}</p>
    </div>
  );
}
