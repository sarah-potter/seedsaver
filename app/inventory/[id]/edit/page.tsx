import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SeedPacketForm } from "@/components/inventory/SeedPacketForm";
import { getCurrentUserProfile, getGrowers, getPacketById, getPlantSpecies } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export default async function EditPacketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-heading text-4xl font-bold">Edit packet</h1>
          <p className="mt-2 font-body text-lg text-[#2d2d2d]/70">
            {packet.varieties.common_name} · {packet.varieties.variety_name}
          </p>
          <div className="mt-8">
            <SeedPacketForm growers={growers} packet={packet} plants={plants} />
          </div>
        </div>
      </main>
    </>
  );
}
