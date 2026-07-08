import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SketchButton } from "@/components/ui/SketchButton";
import { PacketList } from "@/components/inventory/PacketList";
import { getCurrentUserProfile, getUserPackets } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ extended?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getCurrentUserProfile();
  const packets = await getUserPackets(user.id);
  const params = await searchParams;
  const showExtended = params.extended === "1";

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[1600px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-4xl font-bold">My Packets</h1>
              <p className="mt-2 font-body text-lg text-[var(--color-pencil)]/70">
                {packets.length} packet{packets.length !== 1 ? "s" : ""} in your collection
              </p>
            </div>
            <SketchButton href="/inventory/new">+ Add packet</SketchButton>
          </div>

          <div className="mt-4">
            <Link
              href={showExtended ? "/inventory" : "/inventory?extended=1"}
              className="font-body hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
            >
              {showExtended ? "Show basic view" : "Show more columns"}
            </Link>
          </div>

          <div className="mt-8">
            <PacketList packets={packets} showExtended={showExtended} />
          </div>
        </div>
      </main>
    </>
  );
}
