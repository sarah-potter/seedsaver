import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SeedPacketForm } from "@/components/inventory/SeedPacketForm";
import { getCurrentUserProfile, getCatalogEntry, getGrowers } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export default async function NewPacketPage({
  searchParams,
}: {
  searchParams: Promise<{ catalog?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getCurrentUserProfile();
  const params = await searchParams;
  const growers = await getGrowers();
  const catalogEntry = params.catalog ? await getCatalogEntry(params.catalog) : null;

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-heading text-4xl font-bold">Add seed packet</h1>
          {catalogEntry && (
            <p className="mt-2 font-body text-lg text-[#2d2d2d]/70">
              From {catalogEntry.growers.name} catalog
            </p>
          )}
          <div className="mt-8">
            <SeedPacketForm growers={growers} catalogEntry={catalogEntry} />
          </div>
        </div>
      </main>
    </>
  );
}
