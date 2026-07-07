import Link from "next/link";
import { WobblyCardSm } from "@/components/ui/WobblyCard";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { SwapBadge } from "@/components/ui/GerminationBadge";
import { summarizeProvenance } from "@/lib/queries";

type PacketRow = {
  id: string;
  quantity: number | null;
  unit: string;
  year_acquired: number | null;
  available_for_swap: boolean;
  varieties: { common_name: string; variety_name: string };
  catalog_entries: {
    germination_rate_pct: number | null;
    growers: { name: string } | null;
  } | null;
  provenance_events?: { event_type: string; source_name: string | null; event_date: string | null }[];
};

interface PacketListProps {
  packets: PacketRow[];
  showExtended?: boolean;
}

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
          <tr className="border-b-2 border-dashed border-[#2d2d2d]">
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
              className={`border-b border-dashed border-[#2d2d2d]/30 hover:bg-[#fff9c4]/30 ${i % 2 === 0 ? "" : ""}`}
            >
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
              <td className="py-3 pr-4 text-sm text-[#2d2d2d]/70">
                {summarizeProvenance(packet.provenance_events ?? [])}
              </td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  {packet.available_for_swap && <SwapBadge />}
                  <Link
                    href={`/inventory/${packet.id}`}
                    className="text-[#2d5da1] underline decoration-wavy underline-offset-2"
                  >
                    view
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
        className="block h-full transition-transform duration-100 hover:rotate-0 hover:shadow-[4px_4px_0px_0px_#2d2d2d]"
      >
        {decoration === "tape" && (
          <div className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rotate-1 bg-[#e5e0d8]/80" aria-hidden />
        )}
        <div className="relative">
          <h3 className="font-heading text-lg font-bold">{packet.varieties.variety_name}</h3>
          <p className="font-body text-sm text-[#2d2d2d]/70">{packet.varieties.common_name}</p>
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
