import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { SketchButton } from "@/components/ui/SketchButton";
import { GerminationBadge } from "@/components/ui/GerminationBadge";
import { getGrowerBySlug, getCatalogEntriesForGrower, getCurrentUserProfile } from "@/lib/queries";
import { ExternalLink } from "lucide-react";

export default async function GrowerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const grower = await getGrowerBySlug(slug);
  if (!grower) notFound();

  const catalog = await getCatalogEntriesForGrower(grower.id);
  const profile = await getCurrentUserProfile();

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[1600px]">
          <WobblyCard decoration="tack" className="-rotate-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-body text-sm capitalize text-[var(--color-pencil)]/60">{grower.type}</p>
                <h1 className="font-heading text-4xl font-bold">{grower.name}</h1>
                {grower.location && (
                  <p className="mt-2 font-body text-lg text-[var(--color-pencil)]/70">{grower.location}</p>
                )}
              </div>
              {grower.website && (
                <a
                  href={grower.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 font-body hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
                >
                  Website <ExternalLink className="h-4 w-4" strokeWidth={2.5} />
                </a>
              )}
            </div>
            {grower.bio && <p className="mt-4 font-body text-lg text-[var(--color-pencil)]/80">{grower.bio}</p>}
          </WobblyCard>

          <h2 className="mt-12 font-heading text-2xl font-bold">Catalog</h2>
          <div className="mt-6 space-y-4">
            {catalog.map((entry, i) => {
              const variety = entry.varieties;
              return (
                <WobblyCard
                  key={entry.id}
                  rotation={i % 2 === 0 ? "rotate-1" : "-rotate-1"}
                  className="flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-heading text-xl font-bold">{entry.product_name}</h3>
                    <p className="font-body text-[var(--color-pencil)]/70">
                      {variety.common_name} · {variety.variety_name}
                    </p>
                    {entry.days_to_germination && (
                      <p className="mt-1 font-body text-sm text-[var(--color-pencil)]/60">
                        ~{entry.days_to_germination} days to germinate
                        {entry.planting_depth && ` · sow ${entry.planting_depth} deep`}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <GerminationBadge
                      rate={entry.germination_rate_pct}
                      growerName={grower.name}
                      testDate={entry.germination_test_date}
                    />
                    <SketchButton href={`/inventory/new?catalog=${entry.id}`} className="h-10 px-4 text-base">
                      Add to inventory
                    </SketchButton>
                  </div>
                </WobblyCard>
              );
            })}
          </div>

          {catalog.length === 0 && (
            <WobblyCard className="mt-6" postIt>
              <p className="font-body">No catalog entries yet for this grower.</p>
            </WobblyCard>
          )}

          <div className="mt-8">
            <Link href="/growers" className="font-body hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4">
              ← All growers
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
