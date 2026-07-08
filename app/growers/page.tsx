import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { getGrowers, getCurrentUserProfile } from "@/lib/queries";
import { Building2, Sprout, Users } from "lucide-react";

const typeIcons = {
  company: Building2,
  grower: Sprout,
  exchange: Users,
};

export default async function GrowersPage() {
  const growers = await getGrowers();
  const profile = await getCurrentUserProfile();

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[1600px]">
          <h1 className="font-heading text-4xl font-bold md:text-5xl">Growers &amp; Companies</h1>
          <p className="mt-3 font-body text-xl text-[var(--color-pencil)]/70">
            Browse seed catalogs with germination data from the source.
          </p>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {growers.map((grower, i) => {
              const Icon = typeIcons[grower.type];
              const rotations = ["-rotate-1", "rotate-1", "-rotate-2", "rotate-2"];
              return (
                <Link key={grower.id} href={`/growers/${grower.slug}`}>
                  <WobblyCard
                    decoration={i % 2 === 0 ? "tape" : "none"}
                    rotation={rotations[i % rotations.length]}
                    className="h-full hover:shadow-[4px_4px_0px_0px_var(--color-pencil)] transition-shadow duration-100"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[var(--color-pencil)] bg-[var(--color-postit)]"
                        style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px" }}>
                        <Icon strokeWidth={2.5} className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="font-heading text-xl font-bold">{grower.name}</h2>
                        <p className="font-body text-sm capitalize text-[var(--color-pencil)]/60">{grower.type}</p>
                        {grower.location && (
                          <p className="mt-1 font-body text-sm text-[var(--color-pencil)]/70">{grower.location}</p>
                        )}
                      </div>
                    </div>
                    {grower.bio && (
                      <p className="mt-4 line-clamp-2 font-body text-[var(--color-pencil)]/80">{grower.bio}</p>
                    )}
                  </WobblyCard>
                </Link>
              );
            })}
          </div>

          {growers.length === 0 && (
            <WobblyCard className="mt-12 text-center" postIt>
              <p className="font-body text-lg">No growers yet. Run the Supabase migrations to seed demo data.</p>
            </WobblyCard>
          )}
        </div>
      </main>
    </>
  );
}
