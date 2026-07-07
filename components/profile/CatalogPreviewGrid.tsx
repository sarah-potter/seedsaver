import Link from "next/link";
import { PacketCard } from "@/components/inventory/PacketList";
import { SketchButton } from "@/components/ui/SketchButton";
import { WobblyCard } from "@/components/ui/WobblyCard";

type PreviewPacket = Parameters<typeof PacketCard>[0]["packet"];

interface CatalogPreviewGridProps {
  packets: PreviewPacket[];
  username: string;
  totalCount: number;
}

const rotations = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1", "rotate-1", "-rotate-2", "rotate-2", "-rotate-1"];

export function CatalogPreviewGrid({ packets, username, totalCount }: CatalogPreviewGridProps) {
  if (!packets.length) {
    return (
      <WobblyCard postIt className="text-center">
        <p className="font-body text-lg">No seeds in the public catalog yet.</p>
      </WobblyCard>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">Seed catalog preview</h2>
          <p className="font-body text-[#2d2d2d]/70">
            {totalCount} packet{totalCount !== 1 ? "s" : ""} available
            {packets.filter((p) => p.available_for_swap).length > 0 &&
              ` · ${packets.filter((p) => p.available_for_swap).length} for swap`}
          </p>
        </div>
        {totalCount > packets.length && (
          <SketchButton href={`/u/${username}/catalog`} variant="secondary">
            View full catalog →
          </SketchButton>
        )}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {packets.map((packet, i) => (
          <PacketCard
            key={packet.id}
            packet={packet}
            rotation={rotations[i % rotations.length]}
            decoration={i % 3 === 0 ? "tack" : "tape"}
          />
        ))}
      </div>

      {totalCount > packets.length && (
        <div className="mt-8 text-center">
          <Link
            href={`/u/${username}/catalog`}
            className="font-body text-xl text-[#2d5da1] underline decoration-wavy decoration-[#ff4d4d] underline-offset-4"
          >
            View all {totalCount} packets →
          </Link>
        </div>
      )}
    </section>
  );
}
