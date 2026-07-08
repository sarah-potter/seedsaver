import Link from "next/link";
import { WobblyCardSm } from "@/components/ui/WobblyCard";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { SwapBadge } from "@/components/ui/GerminationBadge";
import { summarizeProvenance } from "@/lib/queries";

export type PacketRow = {
  id: string;
  quantity: number | null;
  unit: string;
  year_acquired: number | null;
  available_for_swap: boolean;
  varieties: { common_name: string; variety_name: string };
  catalog_entries: {
    germination_rate_pct: number | null;
    growers: { name: string } | null;
    image_url: string | null;
  } | null;
  provenance_events?: { event_type: string; source_name: string | null; event_date: string | null }[];
  photos?: { storage_path: string }[];
};

interface PacketListProps {
  packets: PacketRow[];
  showExtended?: boolean;
}

import { wobblySm } from "@/lib/design-tokens";
import { getPhotoUrl } from "@/lib/utils";

export function PacketList({ packets, showExtended = false }: PacketListProps) {
  if (!packets.length) {
    return (
      <WobblyCardSm className="text-center">
        <p className="font-body text-lg">No packets yet. Add your first seed packet!</p>
      </WobblyCardSm>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse font-body text-left">
        <thead>
          <tr className="border-b-2 border-dashed border-[var(--color-pencil)]">
            <th className="py-3 pr-4 font-heading w-12"></th>
            <th className="py-3 pr-4 font-heading">Plant</th>
            <th className="py-3 pr-4 font-heading">Variety</th>
            <th className="py-3 pr-4 font-heading">Qty</th>
            <th className="py-3 pr-4 font-heading">Year</th>
            {showExtended && <th className="py-3 pr-4 font-heading">Germ %</th>}
            <th className="py-3 pr-4 font-heading">Source</th>
            <th className="py-3 font-heading"></th>
          </tr>
        </thead>
        <tbody>
          {packets.map((packet, i) => (
            <tr
              key={packet.id}
              className={`border-b border-dashed border-[var(--color-pencil)]/30 hover:bg-[var(--color-postit)]/30 ${i % 2 === 0 ? "" : ""}`}
            >
              <td className="py-3 pr-4">
                {packet.photos && packet.photos.length > 0 ? (
                  <div className="h-12 w-12 overflow-hidden border border-[var(--color-pencil)]" style={{ borderRadius: wobblySm }}>
                    <img
                      src={getPhotoUrl(packet.photos[0].storage_path)}
                      alt="Thumbnail"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : packet.catalog_entries?.image_url ? (
                  <div className="h-12 w-12 overflow-hidden border border-[var(--color-pencil)]" style={{ borderRadius: wobblySm }}>
                    <img
                      src={packet.catalog_entries.image_url}
                      alt="Thumbnail"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center border border-[var(--color-pencil)] bg-[var(--color-muted)]/50 text-xl" style={{ borderRadius: wobblySm }}>
                    🌱
                  </div>
                )}
              </td>
              <td className="py-3 pr-4">{packet.varieties.common_name}</td>
              <td className="py-3 pr-4">{packet.varieties.variety_name}</td>
              <td className="py-3 pr-4">
                {packet.quantity != null ? `${packet.quantity} ${packet.unit}` : "—"}
              </td>
              <td className="py-3 pr-4">{packet.year_acquired ?? "—"}</td>
              {showExtended && (
                <td className="py-3 pr-4">
                  {packet.catalog_entries?.germination_rate_pct != null
                    ? `${Math.round(packet.catalog_entries.germination_rate_pct)}%`
                    : "—"}
                </td>
              )}
              <td className="py-3 pr-4 text-sm text-[var(--color-pencil)]/70">
                {summarizeProvenance(packet.provenance_events ?? [])}
              </td>
              <td className="py-3">
                <div className="flex items-center gap-4">
                  {packet.available_for_swap && <SwapBadge />}
                  <Link
                    href={`/inventory/${packet.id}`}
                    className="hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
                  >
                    view
                  </Link>
                  <Link
                    href={`/inventory/${packet.id}/edit`}
                    className="hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
                  >
                    edit
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface PacketCardProps {
  packet: PacketRow;
  rotation?: string;
  decoration?: "tape" | "tack" | "none";
}

export function PacketCard({ packet, rotation, decoration = "tape" }: PacketCardProps) {
  return (
    <Link href={`/inventory/${packet.id}`}>
      <WobblyCardSm
        rotation={rotation}
        className="block h-full transition-transform duration-100 hover:rotate-0 hover:shadow-[4px_4px_0px_0px_var(--color-pencil)]"
      >
        {decoration === "tape" && (
          <div className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rotate-1 bg-[var(--color-muted)]/80" aria-hidden />
        )}
        <div className="relative">
          {packet.photos && packet.photos.length > 0 ? (
            <div className="mb-3 h-32 w-full overflow-hidden rounded border-2 border-[var(--color-pencil)]">
              <img
                src={getPhotoUrl(packet.photos[0].storage_path)}
                alt={packet.varieties.variety_name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : packet.catalog_entries?.image_url ? (
             <div className="mb-3 h-32 w-full overflow-hidden rounded border-2 border-[var(--color-pencil)]">
              <img
                src={packet.catalog_entries.image_url}
                alt={packet.varieties.variety_name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}
          <h3 className="font-heading text-lg font-bold">{packet.varieties.variety_name}</h3>
          <p className="font-body text-sm text-[var(--color-pencil)]/70">{packet.varieties.common_name}</p>
          <p className="mt-2 font-body text-sm">
            {packet.quantity != null ? `${packet.quantity} ${packet.unit}` : "qty unknown"}
            {packet.year_acquired && ` · ${packet.year_acquired}`}
          </p>
          {packet.catalog_entries?.germination_rate_pct != null && (
            <div className="mt-2">
              <GerminationBadge
                rate={packet.catalog_entries.germination_rate_pct}
                growerName={packet.catalog_entries.growers?.name}
              />
            </div>
          )}
          {packet.available_for_swap && <div className="mt-2"><SwapBadge /></div>}
        </div>
      </WobblyCardSm>
    </Link>
  );
}
