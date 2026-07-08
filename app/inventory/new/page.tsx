import { redirect } from "next/navigation";
import Image from "next/image";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { FormError } from "@/components/ui/FormError";
import { SeedPacketForm } from "@/components/inventory/SeedPacketForm";
import { getCurrentUserProfile, getCatalogEntry, getGrowers, getPlantSpecies } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export default async function NewPacketPage({
  searchParams,
}: {
  searchParams: Promise<{ catalog?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getCurrentUserProfile();
  const params = await searchParams;
  const [growers, catalogEntry, plants] = await Promise.all([
    getGrowers(),
    params.catalog ? getCatalogEntry(params.catalog) : Promise.resolve(null),
    getPlantSpecies(),
  ]);

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-heading text-4xl font-bold">Add seed packet</h1>
          {params.error && (
            <div className="mt-4">
              <FormError message={params.error} />
            </div>
          )}
          {catalogEntry && (
            <p className="mt-2 font-body text-lg text-[#2d2d2d]/70">
              From {catalogEntry.growers.name} catalog — {catalogEntry.product_name}
            </p>
          )}
          <div className="mt-8 space-y-8">
            {catalogEntry?.image_url && (
              <div className="relative h-48 w-full max-w-xs overflow-hidden border-2 border-[#2d2d2d]">
                <Image
                  src={catalogEntry.image_url}
                  alt={catalogEntry.product_name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            <SeedPacketForm growers={growers} catalogEntry={catalogEntry} plants={plants} />
          </div>
        </div>
      </main>
    </>
  );
}
