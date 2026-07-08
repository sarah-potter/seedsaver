import { SiteHeader } from "@/components/ui/SiteHeader";
import { SketchButton } from "@/components/ui/SketchButton";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { getCurrentUserProfile } from "@/lib/queries";
import { Sprout, Share2, BookOpen } from "lucide-react";

export default async function HomePage() {
  const profile = await getCurrentUserProfile();

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-20">
        <div className="mx-auto max-w-[1600px]">
          <section className="grid gap-12 md:grid-cols-2 md:items-center">
            <div className="space-y-6">
              <h1 className="font-heading text-5xl font-bold leading-tight text-[var(--color-pencil)] md:text-6xl">
                Your seed packets,{" "}
                <span className="inline-block -rotate-2 text-[var(--color-primary-500)]">sketched</span>{" "}
                &amp; saved
              </h1>
              <p className="font-body text-xl text-[var(--color-pencil)]/80">
                Track every packet in your collection — provenance, grower germination data,
                and a catalog to share with fellow gardeners.
              </p>
              <div className="flex flex-wrap gap-4">
                <SketchButton href={profile ? "/inventory" : "/signup"}>
                  {profile ? "My Packets" : "Start your catalog"}
                </SketchButton>
                <SketchButton href="/growers" variant="secondary">
                  Browse growers
                </SketchButton>
              </div>
            </div>

            <div className="relative hidden md:block">
              <WobblyCard decoration="tape" rotation="-rotate-2" className="rotate-1">
                <div className="space-y-3 font-body text-lg">
                  <p className="font-heading text-2xl font-bold">Cherokee Purple</p>
                  <p className="text-[var(--color-pencil)]/70">Tomato · Baker Creek · 2024</p>
                  <div className="inline-block border-2 border-dashed border-[var(--color-pencil)] bg-[var(--color-postit)] px-3 py-1 text-sm"
                    style={{ borderRadius: "125px 12px 135px 10px / 10px 135px 12px 125px" }}>
                    92% germ · from grower
                  </div>
                </div>
              </WobblyCard>
              <div className="absolute -bottom-4 -right-4 h-16 w-16 animate-bounce rounded-full border-2 border-[var(--color-pencil)] bg-[var(--color-primary-500)]/20"
                style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px", animationDuration: "3s" }}
                aria-hidden
              />
            </div>
          </section>

          <section className="mt-24 grid gap-8 md:grid-cols-3">
            {[
              { icon: BookOpen, title: "Track packets", desc: "Every variety, quantity, and storage note in one sketchbook." },
              { icon: Sprout, title: "Grower catalogs", desc: "Germination metadata straight from the source — no guesswork." },
              { icon: Share2, title: "Share your catalog", desc: "A preview on your profile for swaps and seed exchanges." },
            ].map(({ icon: Icon, title, desc }, i) => (
              <WobblyCard
                key={title}
                decoration={i === 1 ? "tack" : "none"}
                postIt={i === 0}
                rotation={i === 0 ? "-rotate-1" : i === 2 ? "rotate-1" : ""}
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center border-2 border-[var(--color-pencil)]"
                  style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px" }}>
                  <Icon strokeWidth={2.5} className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-xl font-bold">{title}</h2>
                <p className="mt-2 font-body text-[var(--color-pencil)]/80">{desc}</p>
              </WobblyCard>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}
