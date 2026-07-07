import Link from "next/link";
import type { PacketDetail as PacketDetailData } from "@/lib/queries";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { SwapBadge } from "@/components/ui/GerminationBadge";
import { SketchButton } from "@/components/ui/SketchButton";
import { getPhotoUrl } from "@/lib/queries";
import Image from "next/image";

interface ProvenanceTimelineProps {
  events: PacketDetailData["provenance_events"];
}

export function ProvenanceTimeline({ events }: ProvenanceTimelineProps) {
  const sorted = [...events].sort((a, b) => a.event_order - b.event_order);

  if (!sorted.length) {
    return <p className="font-body text-[#2d2d2d]/60">No provenance recorded.</p>;
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-dashed border-[#2d2d2d] pl-6">
      {sorted.map((event) => (
        <li key={event.id} className="relative">
          <div
            className="absolute -left-[31px] top-1 h-4 w-4 border-2 border-[#2d2d2d] bg-[#fff9c4]"
            style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px" }}
          />
          <p className="font-heading font-bold capitalize">{event.event_type}</p>
          {event.source_name && <p className="font-body">{event.source_name}</p>}
          {event.event_date && (
            <p className="font-body text-sm text-[#2d2d2d]/60">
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

  return (
    <div className="space-y-8">
      <WobblyCard decoration="tack" className="-rotate-1">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-body text-lg text-[#2d2d2d]/70">{variety.common_name}</p>
            <h1 className="font-heading text-4xl font-bold">{variety.variety_name}</h1>
            {variety.botanical_name && (
              <p className="mt-1 font-body italic text-[#2d2d2d]/60">{variety.botanical_name}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {packet.available_for_swap && <SwapBadge />}
            {variety.tags?.map((tag) => (
              <span
                key={tag}
                className="border-2 border-[#2d2d2d] bg-[#e5e0d8] px-2 py-0.5 text-sm capitalize"
                style={{ borderRadius: "125px 12px 135px 10px / 10px 135px 12px 125px" }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <DetailField label="Quantity" value={packet.quantity != null ? `${packet.quantity} ${packet.unit}` : "—"} />
          <DetailField label="Year acquired" value={packet.year_acquired?.toString() ?? "—"} />
          <DetailField label="Storage" value={packet.storage_location ?? "—"} />
          <DetailField label="Zone" value={packet.usda_zone ?? "—"} />
        </div>

        {isOwner && (
          <div className="mt-6 flex gap-3">
            <SketchButton href={`/inventory/${packet.id}/edit`}>Edit</SketchButton>
          </div>
        )}
      </WobblyCard>

      {catalog && (
        <WobblyCard postIt>
          <h2 className="font-heading text-xl font-bold">Grower germination data</h2>
          <p className="mt-1 font-body text-sm text-[#2d2d2d]/60">
            From{" "}
            <Link href={`/growers/${catalog.growers.slug}`} className="text-[#2d5da1] underline decoration-wavy">
              {catalog.growers.name}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <GerminationBadge
              rate={catalog.germination_rate_pct}
              growerName={catalog.growers.name}
              testDate={catalog.germination_test_date}
            />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 font-body text-sm">
            {catalog.germination_method && <p>Method: {catalog.germination_method}</p>}
            {catalog.days_to_germination && <p>Days to germinate: {catalog.days_to_germination}</p>}
            {catalog.planting_depth && <p>Planting depth: {catalog.planting_depth}</p>}
            {catalog.germination_notes && <p className="col-span-full italic">{catalog.germination_notes}</p>}
          </div>
        </WobblyCard>
      )}

      <WobblyCard>
        <h2 className="font-heading text-xl font-bold">Provenance</h2>
        <div className="mt-4">
          <ProvenanceTimeline events={packet.provenance_events} />
        </div>
      </WobblyCard>

      {(packet.storage_conditions || packet.viability_date || packet.notes) && (
        <WobblyCard>
          <h2 className="font-heading text-xl font-bold">Notes &amp; storage</h2>
          <div className="mt-4 space-y-2 font-body">
            {packet.storage_conditions && <p>Conditions: {packet.storage_conditions}</p>}
            {packet.viability_date && (
              <p>Viable until: {new Date(packet.viability_date).toLocaleDateString()}</p>
            )}
            {packet.notes && <p className="italic">{packet.notes}</p>}
          </div>
        </WobblyCard>
      )}

      {packet.photos && packet.photos.length > 0 && (
        <WobblyCard decoration="tape">
          <h2 className="font-heading text-xl font-bold">Photos</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {packet.photos.map((photo, i) => (
              <div
                key={photo.id}
                className={`overflow-hidden border-2 border-[#2d2d2d] ${i % 2 === 0 ? "rotate-1" : "-rotate-1"}`}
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
        </WobblyCard>
      )}
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-body text-sm text-[#2d2d2d]/60">{label}</p>
      <p className="font-heading text-lg font-bold">{value}</p>
    </div>
  );
}
