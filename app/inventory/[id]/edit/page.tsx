import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SketchButton } from "@/components/ui/SketchButton";
import { FormError } from "@/components/ui/FormError";
import { SeedPacketForm } from "@/components/inventory/SeedPacketForm";
import { DeletePacketButton } from "@/components/inventory/DeletePacketButton";
import { getCurrentUserProfile, getGrowers, getPacketById, getPlantSpecies } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export default async function EditPacketPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const packet = await getPacketById(id);
  if (!packet || packet.user_id !== user.id) notFound();

  const profile = await getCurrentUserProfile();
  const [growers, plants] = await Promise.all([getGrowers(), getPlantSpecies()]);

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 pb-12">
        <div className="sticky top-[74px] z-10 bg-gradient-to-b from-[var(--color-paper)]/80 to-transparent px-6 py-6 md:py-8">
          <div className="mx-auto max-w-[1600px] flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-4xl font-bold">Edit packet</h1>
              <Link
                href="/inventory"
                className="mt-2 inline-block font-body text-lg hover:text-[var(--color-primary-500)] hover:underline hover:decoration-wavy underline-offset-4"
              >
                ← Back to My Packets
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-2 md:mt-0">
              <DeletePacketButton packetId={packet.id} />
              <SketchButton type="submit" form="packet-form" className="h-12 px-6 text-lg">
                Save changes
              </SketchButton>
            </div>
          </div>
          {error && (
            <div className="mx-auto max-w-[1600px] mt-4">
              <FormError message={error} />
            </div>
          )}
        </div>
        <div className="mx-auto max-w-[1600px] px-6 mt-4">
          <SeedPacketForm growers={growers} packet={packet} plants={plants} />
        </div>
      </main>
    </>
  );
}
