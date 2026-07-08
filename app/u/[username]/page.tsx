import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { CatalogPreviewGrid } from "@/components/profile/CatalogPreviewGrid";
import { getProfileByUsername, getPublicPackets } from "@/lib/queries";
import { getCurrentUserProfile } from "@/lib/queries";
import { Sprout } from "lucide-react";
import { SketchButton } from "@/components/ui/SketchButton";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();

  const allPublic = await getPublicPackets(profile.id);
  const preview = allPublic.slice(0, 9);
  const currentUser = await getCurrentUserProfile();

  return (
    <>
      <SiteHeader user={currentUser} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[1600px]">
          <WobblyCard decoration="tape" className="-rotate-1">
            <div className="flex flex-wrap items-start gap-6 justify-between">
              <div className="flex items-start gap-6">
                <div
                  className="flex h-20 w-20 items-center justify-center border-2 border-[var(--color-pencil)] bg-[var(--color-postit)] rotate-2"
                  style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px" }}
                >
                  <Sprout className="h-10 w-10" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h1 className="font-heading text-4xl font-bold">{profile.display_name}</h1>
                  <p className="font-body text-lg text-[var(--color-pencil)]/70">@{profile.username}</p>
                  {(profile.location || profile.usda_zone) && (
                    <p className="mt-1 font-body text-[var(--color-pencil)]/60">
                      {[profile.location, profile.usda_zone && `Zone ${profile.usda_zone}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {profile.bio && (
                    <p className="mt-4 font-body text-lg text-[var(--color-pencil)]/80">{profile.bio}</p>
                  )}
                </div>
              </div>
              {currentUser?.id === profile.id && (
                <SketchButton href="/profile" variant="secondary" className="h-10 px-4 text-base">
                  Edit Profile
                </SketchButton>
              )}
            </div>
          </WobblyCard>

          <div className="mt-12">
            <CatalogPreviewGrid
              packets={preview}
              username={profile.username}
              totalCount={allPublic.length}
            />
          </div>
        </div>
      </main>
    </>
  );
}
