import { redirect } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SketchButton } from "@/components/ui/SketchButton";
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
      <main className="flex-1 pb-12">
        <div className="sticky top-[74px] z-10 bg-[var(--color-paper)]/70 backdrop-blur-md px-6 py-6 md:py-8">
          <div className="mx-auto max-w-[1600px] flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-4xl font-bold">Add seed packet</h1>
              {catalogEntry && (
                <p className="mt-2 font-body text-lg text-[var(--color-pencil)]/70">
                  From {catalogEntry.growers.name} catalog — {catalogEntry.product_name}
                </p>
              )}
            </div>
            <div className="flex items-center gap-6 mt-2 md:mt-0">
              <Link
                href="/inventory"
                className="font-body text-lg hover:text-[var(--color-primary-500)] hover:underline hover:decoration-wavy underline-offset-4"
              >
                ← Back to My Packets
              </Link>
              <SketchButton type="submit" form="packet-form" className="h-12 px-6 text-lg">
                Save changes
              </SketchButton>
            </div>
          </div>
          {params.error && (
            <div className="mx-auto max-w-[1600px] mt-4">
              <FormError message={params.error} />
            </div>
          )}
        </div>
        <div className="mx-auto max-w-[1600px] px-6 mt-4">
          <SeedPacketForm growers={growers} catalogEntry={catalogEntry} plants={plants} />
        </div>
      </main>
    </>
  );
}
