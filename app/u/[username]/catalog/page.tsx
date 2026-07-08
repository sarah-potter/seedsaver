import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { PacketCard } from "@/components/inventory/PacketList";
import { getProfileByUsername, getPublicPackets, getCurrentUserProfile } from "@/lib/queries";

const rotations = ["-rotate-1", "rotate-1", "-rotate-2", "rotate-2"];

export default async function PublicCatalogPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();

  const packets = await getPublicPackets(profile.id);
  const currentUser = await getCurrentUserProfile();

  return (
    <>
      <SiteHeader user={currentUser} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[1600px]">
          <Link
            href={`/u/${username}`}
            className="font-body hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
          >
            ← {profile.display_name}&apos;s profile
          </Link>
          <h1 className="mt-6 font-heading text-4xl font-bold">Seed catalog</h1>
          <p className="mt-2 font-body text-lg text-[var(--color-pencil)]/70">
            {packets.length} packet{packets.length !== 1 ? "s" : ""} from @{username}
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packets.map((packet, i) => (
              <PacketCard
                key={packet.id}
                packet={packet}
                rotation={rotations[i % rotations.length]}
              />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
